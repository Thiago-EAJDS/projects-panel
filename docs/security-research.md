# Pesquisa de segurança — Thiago.dev Projects

> Autor: Sentinel (security-auditor) · Data: 2026-11-27 · Status: **pesquisa** (não é a revisão final; essa fica em `docs/security-review.md`).
> Escopo: headers HTTP/CSP para site estático Astro (Vercel principal, Netlify alternativo), cadeia de suprimentos e configuração do repositório GitHub.
>
> Nota (30/11/2026): o site usava Google AdSense quando esta pesquisa foi feita. Os anúncios foram removidos e os trechos sobre eles saíram deste documento. A CSP em produção passou a ser a restrita (§3.2, com `worker-src 'self'` e sem `upgrade-insecure-requests` duplicado); a §3.3 fica só como registro.

---

## 0. Resumo executivo (decisões propostas)

| Tema | Decisão | Motivo curto |
|---|---|---|
| CSP | **Política única por rota, baseada em hash + `'strict-dynamic'`**, sem nonce, sem `unsafe-inline`/`unsafe-eval` em `script-src` | Site estático não tem nonce por request (web.dev recomenda hash). |
| Scripts inline | Exatamente **1** inline (bootstrap de tema **+ carregador** dos scripts first-party), hash SHA-256 na CSP | Com `strict-dynamic`, `'self'` é ignorado: scripts externos first-party precisam ser carregados por um script confiável (hash). **Precisa de aprovação do Architect** (ver §9, dúvida D1). |
| Entrega da CSP | **Header HTTP** (vercel.json / netlify.toml / `public/_headers`), não `<meta>` | `frame-ancestors`, `report-uri`/`report-to` e `sandbox` são ignorados em `<meta>` (MDN). A CSP experimental/estável do Astro gera `<meta>`. |
| HSTS | `max-age=63072000; includeSubDomains` (sem `preload` até confirmar domínio próprio) | OWASP HTTP Headers Cheat Sheet / hstspreload.org. |
| COOP | `same-origin-allow-popups` | Isola contra openers maliciosos (XS-Leaks) sem quebrar janelas abertas pelo PayPal. |
| CORP | `same-origin` | Recursos do site não precisam ser embutidos por terceiros. |
| COEP | **Não usar** | Não precisamos de cross-origin isolation. |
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
> - **Opção B:** ativar a CSP do Astro com `strictDynamic: true` + `experimentalStaticHeaders` no adapter. Ressalva: o adapter só cobre a plataforma dele (Vercel **ou** Netlify), e se o `<meta>` do Astro coexistir com o header, o navegador aplica **as duas políticas** (interseção).
>
> Se meta e header coexistirem, toda política tem de permitir o recurso (MDN: múltiplas políticas são cumulativas).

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

- `/scripts/main.js` (first-party, confiável por propagação) carrega os demais módulos de `src/scripts/`.
- Alternativa sem mudar a regra "único inline = tema": manter o tema inline e **também** hashear um segundo inline mínimo (carregador). Aceitável, mas são 2 hashes a manter.
- **Proibido:** atributos `on*=` (event handlers inline) e `javascript:` URLs — são bloqueados (sem `unsafe-hashes`), o que é desejado.

---

## 3. CSP concreta

### 3.1 Por que uma política única
Header é por rota e o site é estático: a mesma política vale para todas as páginas. Com `strict-dynamic`, nenhum script não confiável consegue rodar, então `frame-src`/`img-src`/`connect-src` amplos não abrem caminho de execução.

### 3.2 Política restrita (aplicável ao site atual)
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

### 3.3 Política em produção hoje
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
- `script-src`: hash + `strict-dynamic` (web.dev, OWASP). `https:` é **fallback CSP2** — ignorado por navegadores CSP3. **Sem** `'unsafe-inline'` (regra do projeto; o fallback de `'unsafe-inline'` só serviria a navegadores CSP1, irrelevantes) e **sem** `'unsafe-eval'` (regra do projeto).
- `style-src 'unsafe-inline'`: risco baixo (injeção de CSS, não execução). Candidato a remover ao migrar para a §3.2.
- `img-src https:`/`connect-src https:`/`frame-src https:`: amplos, mas restritos a TLS. Candidatos a apertar ao migrar para a §3.2.
- `form-action 'none'`: não há formulários (regra do projeto).
- `frame-ancestors 'none'` (+ `X-Frame-Options: DENY` legado): anti-clickjacking. Só funciona por header.
- `require-trusted-types-for 'script'`: não aplicado ainda; reavaliar junto com a migração para a §3.2.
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
1. Deploy com `Content-Security-Policy-Report-Only` (mesma política) + coletor, navegando em PT e EN, mobile/desktop.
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
- **Referrer-Policy** — `strict-origin-when-cross-origin` (padrão moderno dos navegadores, OWASP).
- **COOP** — OWASP sugere `same-origin`. Escolho `same-origin-allow-popups` porque: (a) a proteção principal (página nossa aberta por um opener malicioso perde a referência `window.opener`) é a mesma; (b) mantém a referência para popups **que nós** abrimos — fluxo que o PayPal recomenda para o SDK (https://developer.paypal.com/sdk/js/best-practices). Hoje o PayPal é só link (`<a target="_blank" rel="noopener noreferrer">`), então `same-origin` também funcionaria e pode-se endurecer. Fonte: MDN COOP.
- **CORP** — `same-origin`: ninguém precisa embutir nossos assets. Imagens de OpenGraph são buscadas por servidores (não sujeitas a CORP). Se algum dia precisar de imagens embutidas em outro site, trocar por `same-site`/`cross-origin` só nessa rota.
- **COEP** — **não usar**. `require-corp` exige CORP/CORS de todo subrecurso cross-origin. Não usamos `SharedArrayBuffer`/timers de alta precisão, então cross-origin isolation não traz benefício. Fonte: MDN https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy.
- **Permissions-Policy** — desliga o que o site não precisa. Notas:
  - **`interest-cohort`**: FLoC foi abandonado em 2022; Chrome loga "Unrecognized feature" → **não incluir**.
  - **`browsing-topics`** e **`attribution-reporting`**: o Google anunciou em 2025-10-17 a aposentadoria de Attribution Reporting e Topics (https://privacysandbox.google.com/blog/update-on-plans-for-privacy-sandbox-technologies); o intent-to-remove do Chromium remove também a diretiva `attribution-reporting` (https://groups.google.com/a/chromium.org/g/blink-dev/c/4K2RRt6VYCQ). Setar `=()` é inócuo ou gera warning. **Decisão: não listar.**
  - `payment=()` está ok porque o PayPal abre em outra aba (sem Payment Request API).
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
- **SRI**: obrigatório (`integrity` + `crossorigin="anonymous"`) para qualquer script/CSS externo — preferência é **não ter nenhum** (fontes e libs self-hosted). Assets do próprio build não precisam (mesma origem). https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity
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

1. **`https:` em `frame-src`/`img-src`/`connect-src`** — amplo, mas sem execução de script não confiável não há como abusar (exfiltração exigiria XSS, que a `script-src` bloqueia).
2. **`style-src 'unsafe-inline'`** — permite injeção de CSS se houver injeção de HTML; mitigado por `rehype-sanitize` e ausência de `set:html`.

---

## 9. Dúvidas em aberto

- **D1 (Architect/Maestro):** aceitar que o único inline seja *bootstrap de tema + carregador de `/scripts/main.js`* (exigido por `strict-dynamic`), ou manter 2 inlines hasheados? E: CSP do Astro (`<meta>`) desligada e hash gerado/verificado por script de build (Opção A) — de acordo?
- **D4:** domínio final (apex próprio?) para decidir `preload` no HSTS.
