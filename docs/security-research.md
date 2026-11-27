# Pesquisa de segurança — Thiago.dev Projects

> Autor: Sentinel (security-auditor) · Data: 2026-11-27 · Status: **pesquisa** (não é a revisão final; essa fica em `docs/security-review.md`).
> Escopo: headers HTTP/CSP para site estático Astro (Vercel principal, Netlify alternativo) com Google AdSense + CMP do Google após consentimento, cadeia de suprimentos e configuração do repositório GitHub.

---

## 0. Resumo executivo (decisões propostas)

| Tema | Decisão | Motivo curto |
|---|---|---|
| CSP | **Política única por rota, baseada em hash + `'strict-dynamic'`**, sem nonce, sem `unsafe-inline`/`unsafe-eval` em `script-src` | Site estático não tem nonce por request (web.dev recomenda hash). AdSense só suporta CSP *strict* (não allowlist de domínios). `strict-dynamic` torna a política idêntica com e sem anúncios. |
| Scripts inline | Exatamente **1** inline (bootstrap de tema **+ carregador** dos scripts first-party), hash SHA-256 na CSP | Com `strict-dynamic`, `'self'` é ignorado: scripts externos first-party precisam ser carregados por um script confiável (hash). **Precisa de aprovação do Architect** (ver §9, dúvida D1). |
| Entrega da CSP | **Header HTTP** (vercel.json / netlify.toml / `public/_headers`), não `<meta>` | `frame-ancestors`, `report-uri`/`report-to` e `sandbox` são ignorados em `<meta>` (MDN). A CSP experimental/estável do Astro gera `<meta>`. |
| HSTS | `max-age=63072000; includeSubDomains` (sem `preload` até confirmar domínio próprio) | OWASP HTTP Headers Cheat Sheet / hstspreload.org. |
| COOP | `same-origin-allow-popups` | Isola contra openers maliciosos (XS-Leaks) sem quebrar janelas abertas por anúncios/PayPal. |
| CORP | `same-origin` | Recursos do site não precisam ser embutidos por terceiros. |
| COEP | **Não usar** | `require-corp`/`credentialless` quebram iframes/scripts do AdSense e não precisamos de cross-origin isolation. |
| Permissions-Policy | Desligar sensores/dispositivos; **não** listar `browsing-topics`, `attribution-reporting`, `interest-cohort` | FLoC morto; Topics/ARA em aposentadoria pelo Google; diretivas desconhecidas geram warnings. |
| Supply chain | `npm ci`, versões exatas (`save-exact`), `npm audit --omit=dev --audit-level=high` + `npm audit signatures`, Dependabot (npm + actions, com `cooldown`), actions fixadas por SHA, gitleaks no CI | OWASP NPM Security Cheat Sheet, GitHub Docs. |
| GitHub | 2FA, ruleset em `main`, secret scanning + push protection, Dependabot alerts, private vulnerability reporting, CodeQL default setup, `GITHUB_TOKEN` read-only | GitHub Docs. |

---

## 1. Fontes de referência e o que cada uma diz

### 1.1 OWASP
- **OWASP Secure Headers Project** — https://owasp.org/www-project-secure-headers/ — lista de headers recomendados e "headers a remover" (ex.: `X-Powered-By`, `Server`). Recomenda CSP, HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy`, `Permissions-Policy`, COOP/COEP/CORP, e **não** usar `X-XSS-Protection` (ou `0`).
- **OWASP HTTP Headers Cheat Sheet** — https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html — valores: `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-site`/`same-origin`, `X-XSS-Protection: 0`, `X-Frame-Options: DENY` (preferir `frame-ancestors`).
- **OWASP Content Security Policy Cheat Sheet** — https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html — recomenda *strict CSP* (nonce ou hash + `strict-dynamic`), `object-src 'none'`, `base-uri 'none'`, `frame-ancestors`, entrega por header; allowlists de host são frequentemente contornáveis.
- **OWASP NPM Security Cheat Sheet** — https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html — lockfile, `npm ci`, `npm audit`, cuidado com scripts de instalação, 2FA no npm.

### 1.2 MDN
- **CSP (guia)** — https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP
- **Guia prático de implementação CSP** — https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/CSP
- **`<meta http-equiv>` limitações** — https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy — `frame-ancestors`, `report-uri` e `sandbox` não são suportados via `<meta>`.
- **`strict-dynamic`** — https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src#strict-dynamic — quando presente, allowlists de host e `'self'` são ignorados em `script-src`; scripts criados por um script confiável herdam a confiança.
- **COOP** — https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy
- **Permissions-Policy** — https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy

### 1.3 web.dev / Google
- **Strict CSP** — https://web.dev/articles/strict-csp — "use hash-based CSP para HTML servido estaticamente ou cacheado"; formato recomendado:
  `script-src 'sha256-{HASHED_INLINE_SCRIPT}' 'strict-dynamic'; object-src 'none'; base-uri 'none';`
  Fallbacks opcionais (`https:` e `'unsafe-inline'`) são ignorados por navegadores que suportam `strict-dynamic`/hash.
- **CSP e XSS** — https://web.dev/articles/csp-xss
- **CSP FAQ do Google** — https://csp.withgoogle.com/docs/faq.html
- **CSP Evaluator** — https://csp-evaluator.withgoogle.com/ (usar no QA).

### 1.4 Astro
- **Astro 5 — `experimental.csp`** (snapshot v5) — https://v5.docs.astro.build/en/reference/experimental-flags/csp/
  - Adicionado em `astro@5.9.0`. Opções: `algorithm` (`SHA-256` padrão), `directives`, `scriptDirective.{resources,hashes,strictDynamic}`, `styleDirective.{resources,hashes}`.
  - Em páginas estáticas, gera **`<meta http-equiv="content-security-policy">`** com hashes dos scripts/estilos que o próprio Astro processa.
  - Limitações: não funciona em `dev` (testar com `build` + `preview`); `<ClientRouter />` (view transitions) não suportado; scripts inline não processados exigem hash manual.
- **Astro 5.11** — https://astro.build/blog/astro-5110/ — opção de adapter `experimentalStaticHeaders` (Vercel/Netlify) para emitir a CSP como **header** em páginas pré-renderizadas.
- **Astro 6+ — `security.csp` (estável)** — https://docs.astro.build/en/reference/configuration-reference/#securitycsp — flag saiu de experimental no Astro 6 (`security: { csp: true }`), mesmas chaves; `scriptDirective.strictDynamic` emite import map com `integrity` (Chrome 127+, Firefox 138+, Safari 18+); `'unsafe-inline'` numa diretiva faz o Astro não emitir hashes nela; Shiki não suportado.
- **Astro — segurança/`set:html`** — https://docs.astro.build/en/reference/directives-reference/#sethtml — `set:html` não escapa; nunca usar com dado não confiável.

> **Recomendação Astro:** confirmar a versão instalada no `package.json` antes de escolher a chave (`experimental.csp` no 5.x vs `security.csp` no 6+). Duas opções viáveis:
> - **Opção A (recomendada, mais simples e auditável):** *não* ativar a CSP do Astro. Manter 1 script inline fixo, calcular seu hash num script de build (`scripts/csp-hash.mjs`) que **varre `dist/**/*.html`, falha se encontrar qualquer `<script>` inline cujo hash não esteja na allowlist**, e verifica/gera a CSP nos três arquivos de header. Uma única fonte de verdade, nenhum `<meta>` competindo com o header.
> - **Opção B:** ativar a CSP do Astro com `strictDynamic: true` + `experimentalStaticHeaders` no adapter. Ressalva: o adapter só cobre a plataforma dele (Vercel **ou** Netlify), e se o `<meta>` do Astro coexistir com o header, o navegador aplica **as duas políticas** (interseção) — fácil quebrar AdSense.
>
> Se meta e header coexistirem, toda política tem de permitir o recurso (MDN: múltiplas políticas são cumulativas).

### 1.5 Google AdSense e CMP
- **AdSense — Content Security Policy** — https://support.google.com/adsense/answer/16283098?hl=en
  - Política oficial recomendada (nonce):
    `object-src 'none'; script-src 'nonce-{random}' 'unsafe-inline' 'unsafe-eval' 'strict-dynamic' https: http:; base-uri 'none'; report-uri https://your-report-collector.example.com/`
  - "Because the domains that the AdSense ad code uses change over time, we only support strict CSP." → **allowlist de domínios não é suportada**.
  - Exige o atributo nonce em toda tag `<script>`, inclusive a do AdSense. Recomenda testar primeiro com `Content-Security-Policy-Report-Only`. "More restrictive policies may break without notice."
  - **Não menciona hashes**, `img-src`, `frame-src`, `connect-src` nem o CMP.
- **GPT (Ad Manager) — Integrate with CSP** — https://developers.google.com/publisher-tag/guides/content-security-policy — mesma abordagem strict (nonce + `strict-dynamic`).
- **Report URI — guia AdSense** — https://docs.report-uri.com/platforms/google-adsense/ — confirma: nonce/hash em toda tag; montar allowlist de domínios é o que o Google desaconselha.
- **CMP "Privacidade e mensagens"** (ex-Funding Choices) — https://support.google.com/adsense/answer/10075997 (Privacy & messaging) e FAQ de mensagens europeias — https://support.google.com/admanager/answer/11546682?hl=en — **não há página oficial de CSP para o CMP**. O script vem de `fundingchoicesmessages.google.com` (confirmado por scans públicos, ex. https://www.feroot.com/trackers-database/funding-choices). Com `strict-dynamic`, isso não importa para `script-src` se o CMP for carregado por um script confiável.

**Consequência para um site estático:** não há nonce por request. A forma *strict* equivalente para conteúdo estático é **hash + `strict-dynamic`** (web.dev). A AdSense não documenta hashes, mas o mecanismo do navegador é o mesmo: o que importa é que o script que injeta `adsbygoogle.js` seja confiável (hash) e `strict-dynamic` propague a confiança. **Risco residual:** política "não oficialmente suportada" pelo Google → validar com Report-Only em produção antes de enforcing (ver §3.5).

---

## 2. Modelo de carregamento de scripts proposto

Com `'strict-dynamic'`, navegadores modernos **ignoram `'self'` e hosts** em `script-src`. Portanto todo `<script src>` first-party colocado pelo parser seria bloqueado, a menos que (a) tenha hash via `integrity` (suporte desigual entre navegadores), ou (b) seja inserido por um script confiável. Proposta (b):

```html
<!-- ÚNICO script inline do site; hash SHA-256 na CSP. Texto fixo, idêntico em todas as páginas. -->
<script>
  /* 1. tema (evita flash) */
  /* 2. carregador */
  (function(){var s=document.createElement('script');s.src='/scripts/main.js';s.type='module';document.head.appendChild(s);})();
</script>
```

- `/scripts/main.js` (first-party, confiável por propagação) carrega os demais módulos de `src/scripts/` e, **somente após consentimento**, injeta `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXX` (e o CMP, se for snippet separado).
- O `(adsbygoogle = window.adsbygoogle || []).push({})` de cada `<AdSlot>` **não** pode ser inline (seria outro hash por slot); deve rodar dentro de `main.js` para cada `ins.adsbygoogle` presente.
- O snippet inline do CMP (`signalGooglefcPresent`) também **não** pode ser inline: mover para `main.js`.
- Alternativa sem mudar a regra "único inline = tema": manter o tema inline e **também** hashear um segundo inline mínimo (carregador). Aceitável, mas são 2 hashes a manter.
- **Proibido:** atributos `on*=` (event handlers inline) e `javascript:` URLs — são bloqueados (sem `unsafe-hashes`), o que é desejado.

---

## 3. CSP concreta

### 3.1 Por que uma política única
Header é por rota e o site é estático: a mesma página é servida antes e depois do consentimento (o consentimento só muda o que o JS carrega). Logo a política **precisa** permitir o estado "com anúncios". Com `strict-dynamic`, o `script-src` é **idêntico** nos dois estados; as diferenças ficam em `frame-src`/`img-src`/`connect-src`, que precisam permitir Google. Não há ganho real em restringir esses no estado sem anúncios porque nenhum script não confiável consegue rodar para usá-los.

### 3.2 Estado "sem anúncios" (referência — usar só se o site for publicado sem AdSense)
```
default-src 'self';
script-src 'sha256-<BOOTSTRAP>' 'strict-dynamic';
style-src 'self';
img-src 'self' data:;
font-src 'self';
connect-src 'self';
frame-src 'none';
object-src 'none';
base-uri 'none';
form-action 'none';
frame-ancestors 'none';
manifest-src 'self';
worker-src 'none';
upgrade-insecure-requests
```

### 3.3 Política única de produção (anúncios após consentimento) — **RECOMENDADA**
```
default-src 'self';
script-src 'sha256-<BOOTSTRAP>' 'strict-dynamic' https:;
style-src 'self' 'unsafe-inline';
img-src 'self' data: https:;
font-src 'self';
connect-src 'self' https:;
frame-src https:;
object-src 'none';
base-uri 'none';
form-action 'none';
frame-ancestors 'none';
manifest-src 'self';
worker-src 'self';
upgrade-insecure-requests;
report-to csp
```
(em uma linha no arquivo de header, separada por `; `.)

Justificativas:
- `script-src`: hash + `strict-dynamic` (web.dev, OWASP). `https:` é **fallback CSP2** — ignorado por navegadores CSP3. **Sem** `'unsafe-inline'` (regra do projeto; o fallback de `'unsafe-inline'` só serviria a navegadores CSP1, irrelevantes) e **sem** `'unsafe-eval'` (regra do projeto). ⚠️ O Google inclui `'unsafe-eval'` na política recomendada — **validar em Report-Only** se `adsbygoogle.js` dispara violações `eval`; se disparar, é decisão do Maestro/usuário (ver D2), não do auditor.
- `style-src 'unsafe-inline'`: o AdSense injeta `style=""` e `<style>` nos `<ins>`/containers; bloquear quebra layout e reserva de altura. Risco baixo (injeção de CSS, não execução). Se o AdSense não estiver ativo, usar 3.2.
- `img-src https:`/`connect-src https:`/`frame-src https:`: AdSense, CMP, `googlesyndication.com`, `doubleclick.net`, `google.com`, `gstatic.com`, `adtrafficquality.google`, `googleadservices.com` e domínios de anunciantes **mudam com o tempo** (Google). Allowlist exata quebraria sem aviso. Restringir a `https:` garante TLS. Alternativa mais restrita (não recomendada; quebra quando o Google muda): `frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://*.googlesyndication.com https://www.google.com https://fundingchoicesmessages.google.com https://*.adtrafficquality.google`.
- `form-action 'none'`: não há formulários (regra do projeto).
- `frame-ancestors 'none'` (+ `X-Frame-Options: DENY` legado): anti-clickjacking. Só funciona por header.
- `require-trusted-types-for 'script'`: **não aplicar** — `adsbygoogle.js` não é compatível com Trusted Types garantidamente. Reavaliar sem anúncios.
- `report-to csp` + header `Reporting-Endpoints: csp="https://<coletor>"` (opcional; ex. report-uri.com). Sem coletor, omitir; o Astro também não emite `report-*` em `<meta>`.

### 3.4 Hash do bootstrap
- Algoritmo: SHA-256 do conteúdo **exato** entre `<script>` e `</script>` (inclui espaços/quebras). Gerar no build:
  ```js
  // scripts/csp-hash.mjs (sugestão para o Architect/Frontend)
  import { createHash } from 'node:crypto';
  const hash = 'sha256-' + createHash('sha256').update(inlineText, 'utf8').digest('base64');
  ```
- O build deve **falhar** se: (a) existir em `dist/` qualquer `<script>` inline com hash fora da allowlist; (b) o hash não estiver idêntico em `vercel.json`, `netlify.toml` e `public/_headers`; (c) existir `on\w+=` ou `javascript:` no HTML.
- Atenção: minificadores (Astro/Vite com `compressHTML`) podem alterar o texto inline → calcular o hash **sobre o `dist/` final**, não sobre o fonte.

### 3.5 Rollout
1. Deploy com `Content-Security-Policy-Report-Only` (mesma política) + coletor, navegando com e sem consentimento, PT e EN, mobile/desktop.
2. Zero violações relevantes por alguns dias → trocar para `Content-Security-Policy`.
3. QA (Playwright) verifica: header presente nas 3 configs, hash bate com `dist/`, nenhuma violação no console.

---

## 4. Demais headers (valores concretos)

```
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Cross-Origin-Opener-Policy: same-origin-allow-popups
Cross-Origin-Resource-Policy: same-origin
Permissions-Policy: accelerometer=(), ambient-light-sensor=(), bluetooth=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), hid=(), idle-detection=(), magnetometer=(), microphone=(), midi=(), payment=(), publickey-credentials-get=(), screen-wake-lock=(), serial=(), usb=(), xr-spatial-tracking=()
X-XSS-Protection: 0   (opcional; OWASP: não usar o filtro legado)
```

- **HSTS** — 2 anos, `includeSubDomains`. Adicionar `preload` **somente** se o site estiver num domínio próprio (apex) cujos subdomínios todos servem HTTPS, e depois submeter em https://hstspreload.org/ (remoção da lista é lenta). Em `*.vercel.app`/`*.netlify.app` não se aplica (a Vercel já envia HSTS: https://vercel.com/docs/headers/security-headers). Fontes: OWASP cheat sheet; MDN https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security.
- **Referrer-Policy** — `strict-origin-when-cross-origin` (padrão moderno dos navegadores, OWASP). `no-referrer` prejudicaria a atribuição de origem do AdSense (o ad request depende de saber o site/página) — não usar.
- **COOP** — OWASP sugere `same-origin`. Escolho `same-origin-allow-popups` porque: (a) a proteção principal (página nossa aberta por um opener malicioso perde a referência `window.opener`) é a mesma; (b) mantém a referência para popups **que nós** abrimos — fluxo que o PayPal recomenda para o SDK (https://developer.paypal.com/sdk/js/best-practices) e que cliques de anúncio podem usar. Hoje o PayPal é só link (`<a target="_blank" rel="noopener noreferrer">`), então `same-origin` também funcionaria; se o QA confirmar que cliques de anúncio abrem normalmente com `same-origin`, pode-se endurecer. Fonte: MDN COOP.
- **CORP** — `same-origin`: ninguém precisa embutir nossos assets. Imagens de OpenGraph são buscadas por servidores (não sujeitas a CORP). Se algum dia precisar de imagens embutidas em outro site, trocar por `same-site`/`cross-origin` só nessa rota.
- **COEP** — **não usar**. `require-corp` exige CORP/CORS de todo subrecurso cross-origin; scripts, pixels e iframes do AdSense não garantem isso, e `credentialless` remove cookies de requisições no-cors (quebra frequency capping/consentimento). Não usamos `SharedArrayBuffer`/timers de alta precisão, então cross-origin isolation não traz benefício. Fonte: MDN https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy.
- **Permissions-Policy** — desliga o que o site e os iframes de anúncio não precisam. Notas:
  - **`interest-cohort`**: FLoC foi abandonado em 2022; Chrome loga "Unrecognized feature" → **não incluir**.
  - **`browsing-topics`** e **`attribution-reporting`**: o Google anunciou em 2025-10-17 a aposentadoria de Attribution Reporting e Topics (https://privacysandbox.google.com/blog/update-on-plans-for-privacy-sandbox-technologies); o intent-to-remove do Chromium remove também a diretiva `attribution-reporting` (https://groups.google.com/a/chromium.org/g/blink-dev/c/4K2RRt6VYCQ). Setar `=()` é inócuo ou gera warning; não setar não muda nada para o AdSense. **Decisão: não listar** (pendente de confirmação do Ledger, D3).
  - **Não** desligar `autoplay`, `encrypted-media`, `fullscreen`, `picture-in-picture`, `join-ad-interest-group`/`run-ad-auction` (anúncios de vídeo/Protected Audience); `payment=()` está ok porque o PayPal abre em outra aba (sem Payment Request API).
- **Remover/omitir**: `X-Powered-By`, `Server` detalhado (OWASP "headers to remove"; Vercel/Netlify não expõem stack).
- **Sincronia**: valores idênticos em `vercel.json` (`headers[].source: "/(.*)"`), `netlify.toml` (`[[headers]] for = "/*"`) e `public/_headers` (`/*`). Docs: https://vercel.com/docs/project-configuration#headers · https://docs.netlify.com/routing/headers/. O teste de QA deve comparar os três.

---

## 5. Cadeia de suprimentos

- **Instalação**: `npm ci` em CI e deploy (falha se `package-lock.json` diverge). Lockfile versionado. https://docs.npmjs.com/cli/commands/npm-ci
- **Versões exatas**: `.npmrc` com `save-exact=true`; sem `^`/`~` no `package.json`. Revisão de cada dep nova (regra do projeto).
- **Auditoria**:
  - `npm audit --omit=dev --audit-level=high` no CI (falha em high/critical de runtime); `npm audit` completo como informativo.
  - `npm audit signatures` — verifica assinaturas do registry e atestações de proveniência. https://docs.npmjs.com/cli/commands/npm-audit
- **Scripts de instalação**: avaliar `npm ci --ignore-scripts`; atenção: `esbuild`/`sharp` usam postinstall — se quebrar, manter scripts mas restringir deps.
- **Dependabot** (`.github/dependabot.yml`): ecossistemas `npm` e `github-actions`, `schedule: weekly`, `groups` para reduzir ruído, e `cooldown` (ex. `default-days: 7`) para não adotar versão recém-publicada (mitiga pacotes comprometidos que são retirados em horas). https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference
- **GitHub Actions**:
  - Fixar actions por **SHA completo** (com comentário da tag); Dependabot atualiza. https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions
  - `permissions: contents: read` no topo do workflow; nunca `pull_request_target` com checkout do PR.
- **gitleaks no CI**:
  - Opção 1: `gitleaks/gitleaks-action@v2` — **sem license key para repositório de conta pessoal**; organização exige chave (gratuita para 1 repo). Licença comercial desde v2. https://github.com/gitleaks/gitleaks-action
  - Opção 2 (recomendada, sem dependência de licença): baixar o **binário** de uma release fixa de https://github.com/gitleaks/gitleaks/releases, **verificar o checksum** (`gitleaks_<ver>_checksums.txt`) e rodar `gitleaks git -v --redact` (histórico, `fetch-depth: 0`) e `gitleaks dir dist --redact` (artefato).
  - Local: `gitleaks git -v` antes de cada commit (já é regra), opcionalmente via hook pre-commit.
- **SRI**: obrigatório (`integrity` + `crossorigin="anonymous"`) para qualquer script/CSS externo **que não seja Google** — preferência é **não ter nenhum** (fontes e libs self-hosted). `adsbygoogle.js` e CMP **não** suportam SRI (conteúdo muda continuamente) — exceção documentada. Assets do próprio build não precisam (mesma origem). https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity
- **Proveniência do deploy**: deploy só de `main` protegida; segredos de deploy (tokens Vercel/Netlify) apenas nas plataformas, nunca no repo.

---

## 6. Repositório GitHub

- **2FA** obrigatório na conta do dono (GitHub exige 2FA para quem contribui código desde 2023) — preferir passkey/chave de segurança ou TOTP; códigos de recuperação guardados offline. https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/about-mandatory-two-factor-authentication
- **Ruleset em `main`** (preferir rulesets a branch protection clássica): bloquear force push e deleção, exigir PR, exigir status checks (build, typecheck, lint, e2e, gitleaks, audit), histórico linear opcional, commits assinados opcional. https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
- **Secret scanning + push protection**: grátis e ativos por padrão em repositórios públicos; confirmar em *Settings → Code security*. https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection · https://github.blog/news-insights/product-news/push-protection-is-generally-available-and-free-for-all-public-repositories/
- **Dependabot alerts + security updates** ativados. https://docs.github.com/en/code-security/dependabot
- **Private vulnerability reporting** ativado (casa com `SECURITY.md`). https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/configuring-private-vulnerability-reporting-for-a-repository
- **CodeQL default setup** (grátis em repo público) para JS/TS e para Actions. https://docs.github.com/en/code-security/code-scanning/enabling-code-scanning/configuring-default-setup-for-code-scanning
- **Actions settings**: `GITHUB_TOKEN` padrão *read-only*; exigir aprovação para workflows de forks; permitir só actions verificadas/fixadas.
- Visão geral: https://docs.github.com/en/code-security/getting-started/github-security-features

---

## 7. Itens que viram checklist da revisão (`docs/security-review.md`)

- [ ] CSP 3.3 idêntica nos 3 arquivos; hash bate com `dist/`; nenhum inline extra; nenhum `on*=`/`javascript:`.
- [ ] Sem `unsafe-eval`; `unsafe-inline` só em `style-src`.
- [ ] Headers §4 idênticos nos 3 arquivos.
- [ ] `gitleaks git` e `gitleaks dir dist` limpos.
- [ ] Markdown via `rehype-sanitize`; nenhum `set:html` com conteúdo de projeto.
- [ ] Links externos com `rel="noopener noreferrer"` e validados em `src/lib/url.ts`; build falha fora da allowlist.
- [ ] `npm ci`, lockfile, versões exatas, `npm audit`, Dependabot, actions por SHA.
- [ ] Sem formulários/endpoints (`form-action 'none'` reforça).

---

## 8. Riscos residuais

1. **AdSense não documenta hash-based CSP** — apenas nonce. O mecanismo do navegador é equivalente, mas o Google não garante. Mitigação: Report-Only primeiro; monitorar violações.
2. **`'unsafe-eval'` ausente** — o Google o lista na política recomendada; pode haver impacto em algum formato de anúncio. Mitigação: Report-Only; decisão explícita se aparecer.
3. **`https:` em `frame-src`/`img-src`/`connect-src`** — amplo, mas sem execução de script não confiável não há como abusar (exfiltração exigiria XSS, que a `script-src` bloqueia).
4. **`style-src 'unsafe-inline'`** — permite injeção de CSS se houver injeção de HTML; mitigado por `rehype-sanitize` e ausência de `set:html`.

### 8.1 Lista empírica de domínios Google (Ledger — **não oficial**)
Usar **só** como fallback documentado ou para interpretar relatórios Report-Only; o Google não publica lista e avisa que muda.
- script (já coberto por `strict-dynamic`): `pagead2.googlesyndication.com`, `tpc.googlesyndication.com`, `partner.googleadservices.com`, `www.googletagservices.com`, `adservice.google.com`, `fundingchoicesmessages.google.com`, `ep1.adtrafficquality.google`, `ep2.adtrafficquality.google`, `www.google.com`
- frame: `googleads.g.doubleclick.net`, `tpc.googlesyndication.com`, `pagead2.googlesyndication.com`, `www.google.com`, `fundingchoicesmessages.google.com`, `ep2.adtrafficquality.google`, `*.safeframe.googlesyndication.com`
- connect: `pagead2.googlesyndication.com`, `*.adtrafficquality.google`, `fundingchoicesmessages.google.com`, `googleads.g.doubleclick.net`, `www.google.com`, `csi.gstatic.com`
- img: `pagead2.googlesyndication.com`, `tpc.googlesyndication.com`, `googleads.g.doubleclick.net`, `www.google.com`, `www.gstatic.com`, `*.adtrafficquality.google`, `data:`

Nota: `www.google.com` em `script-src` de allowlist é contornável (endpoints JSONP/AngularJS conhecidos — https://csp.withgoogle.com/docs/faq.html); mais um motivo para hash + `strict-dynamic` em vez de allowlist.

---

## 9. Dúvidas em aberto

- **D1 (Architect/Maestro):** aceitar que o único inline seja *bootstrap de tema + carregador de `/scripts/main.js`* (exigido por `strict-dynamic`), ou manter 2 inlines hasheados? E: CSP do Astro (`<meta>`) desligada e hash gerado/verificado por script de build (Opção A) — de acordo?
- **D2 (Maestro/usuário):** se o Report-Only mostrar que `adsbygoogle.js` precisa de `'unsafe-eval'`, aceitar exceção ou abrir mão de algum formato de anúncio? (regra atual proíbe.)
- **D3 (Ledger) — RESOLVIDA** (detalhes em `docs/adsense-research.md` §1.4-1.5, §5):
  - CMP do Google é carregado **pelo próprio `adsbygoogle.js`** (https://developers.google.com/funding-choices). Sem snippet `fundingchoicesmessages…?ers=1` e sem inline `signalGooglefcPresent` → zero inline novo.
  - `adsbygoogle.js` só é injetado **após "Aceitar"** no banner próprio (todos os países); recusar = script nunca injetado. No EEA/UK/CH o `adsbygoogle.js` exibe então a mensagem TCF. Sem Consent Mode.
  - Injeção feita por `src/scripts/consent.(ts|js)` via `createElement('script')` → `consent.js` **tem de ser carregado pelo bootstrap hasheado** (ou por `main.js` carregado por ele), conforme §2.
  - Ok não setar `browsing-topics`/`attribution-reporting`/`interest-cohort`. **Não** setar `run-ad-auction=()`/`join-ad-interest-group=()` sem teste (já fora da lista §4).
  - Proposta do Ledger: bootstrap de tema também lê `localStorage['consent.v1']` e seta `<html data-ads="on|off|unset">` antes do paint (colapsar slots sem CLS). **Aceito pela segurança**: continua sendo o único inline; o hash é recalculado no build sobre `dist/` (§3.4). Requisitos: só ler o valor e compará-lo a literais (`'on'`/`'off'`), nunca injetar o valor lido em HTML/atributo sem validação; envolver em `try/catch` (localStorage pode lançar).
  - `style-src`: o CMP do Google injeta estilos → confirma a necessidade de `'unsafe-inline'` em `style-src` (validar em Report-Only).
- **D4:** domínio final (apex próprio?) para decidir `preload` no HSTS.
