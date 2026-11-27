# Revisão de segurança — Pré-auditoria v0

> Autor: Sentinel (security-auditor) · Data: 2026-11-27 · Base: `docs/security-research.md`
> Estado do repo: scaffold do Blueprint em andamento (arquivos ainda não commitados). Somente leitura; nenhum arquivo de código foi alterado.
> **Veredito v0: APROVADO COM RESSALVAS para continuar o desenvolvimento — NÃO aprovado para produção** até fechar os HIGH abaixo e virar `CSP_ENFORCE`. Nenhum BLOCKER.

---

## 1. Verificações executadas

| # | Verificação | Resultado |
|---|---|---|
| 1 | `gitleaks git -v --redact .` (13 commits) | ✅ no leaks found |
| 2 | `gitleaks dir dist --redact` | ✅ no leaks found |
| 3 | `npm audit --omit=dev` | ✅ 0 vulnerabilities |
| 4 | `node scripts/security-headers.ts` (gate pós-build, modo check) | ✅ 17 páginas, 1 inline (`sha256-njp1Z4001gJCAZgK8M/ZnSLKJIMrU6PFcQncF8EcPl8=`), headers em sincronia |
| 5 | Hash recalculado à parte sobre `src/scripts/bootstrap.inline.js` (trim) | ✅ idêntico ao das 3 configs |
| 6 | Comparação manual `vercel.json` × `netlify.toml` × `public/_headers` | ✅ mesmos valores (CSP, HSTS, nosniff, Referrer, XFO, COOP, CORP, Permissions-Policy, X-XSS-Protection) e iguais a research §3.3/§4 (exceto `upgrade-insecure-requests`, omitido de propósito em Report-Only) |
| 7 | Busca por sinks `set:html` / `innerHTML` / `<script` / `target=` em `src/` | 3 `set:html` (ver §3) — todos com origem controlada |
| 8 | Sonda real do pipeline Markdown (`renderMarkdown` com 14 payloads) | Ver §4: XSS bloqueado; 3 lacunas de política de links/imagens |
| 9 | `src/lib/url.ts` contra bypasses (`github.com.evil.com`, `user@host`, porta, `http:`, `\\`) | ✅ correto por construção (WHATWG `URL` + hostname exato) |
| 10 | CI (`.github/workflows/ci.yml`), Dependabot, `package.json`, `.npmrc`, lockfile | ✅ majoritariamente conforme; achados M4/M5/L5 |

---

## 2. Achados

### BLOCKER
Nenhum.

### HIGH

**H1 — CSP ainda em Report-Only: nenhuma proteção ativa (XSS e `frame-ancestors`)**
- `src/config/security.ts:12` (`CSP_ENFORCE = false`) → `vercel.json:8`, `netlify.toml:10`, `public/_headers:3` usam `Content-Security-Policy-Report-Only`.
- Em Report-Only o navegador **não bloqueia** nada; `frame-ancestors` só é aplicado com a política ativa (a proteção contra clickjacking hoje vem apenas de `X-Frame-Options: DENY`). Além disso `CSP_REPORT_ENDPOINT = null` (`src/config/security.ts:15`): sem coletor, as violações só aparecem no console de quem testa — o rollout não produz telemetria.
- **Correção:** enquanto `PUBLIC_ADS_ENABLED !== 'true'` não há AdSense para quebrar, então **ligar `CSP_ENFORCE = true` já** (regerar com `npm run headers:write`). O teste do AdSense em Report-Only (research §3.5) deve ser feito num deploy de preview com anúncios ligados, ou enviando **os dois headers** (política ativa + `-Report-Only` com a variante a testar). Se quiser telemetria, configurar `CSP_REPORT_ENDPOINT`.
- Severidade HIGH por ser condição de liberação para produção, não por vulnerabilidade explorável hoje (o HTML é estático e sanitizado).

**H2 — Links protocol-relative (`//host`) no Markdown passam sem validação e sem `rel`**
- `src/lib/markdown.ts:25`: o filtro só analisa hrefs que casam `^[a-z][a-z0-9+.-]*:`. `[b](//evil.example/x)` gera `<a href="//evil.example/x">` (sonda real), que o navegador resolve como `https://evil.example/x` — link externo para **qualquer domínio**, sem `rel="noopener noreferrer"`, contornando a regra "links externos validados por `src/lib/url.ts`".
- **Correção:** resolver o href contra a origem do site antes de decidir: `const u = new URL(href, site.url); if (u.origin !== new URL(site.url).origin) { …checkUrl… ; rel }`. Isso cobre `//host`, `/\host` e variações. Adicionar caso em `tests/unit/` (há `url.test.ts`, mas nenhum teste de `markdown.ts`).

### MEDIUM

**M1 — Links absolutos no corpo Markdown não passam pela allowlist de domínio**
- `src/lib/markdown.ts:26-27`: `checkUrl(href, [host])` usa o **próprio host** como allowlist → qualquer `https://` é aceito (sonda: `https://evil.example/` → aceito com `rel`). `repoUrl`/`downloadUrl` usam allowlist (`src/content.config.ts:14-17`), o corpo não.
- Risco: link de phishing/malware num `.md` vindo de PR passa no build. **Correção (decisão do Maestro):** (a) validar contra uma allowlist própria (`markdownLinkDomains` em `src/config/site.ts`, ex. `github.com`, `docs.github.com`…), ou (b) aceitar qualquer https mas documentar em `docs/adding-a-project.md` e exigir revisão manual de links no PR. Recomendo (a).

**M2 — Imagens remotas no Markdown: requisição a terceiros sem consentimento**
- `src/lib/markdown.ts` (schema GitHub do `rehype-sanitize` permite `img[src]` http/https): `![i](https://tracker.example/p.gif)` → `<img src="https://tracker.example/p.gif">` (sonda). Com `img-src … https:` na CSP, o pixel carrega antes de qualquer consentimento → vazamento de IP/UA a terceiros (questão LGPD, alinhar com Ledger) e conteúdo externo não versionado.
- **Correção:** no plugin, rejeitar (`throw`) `img` com `src` absoluto/protocol-relative; imagens só via `screenshots` (`astro:assets`, `src/content.config.ts:59`) ou caminhos locais. Opcional depois: restringir `img-src` da CSP a `'self' data:` + domínios Google quando ads estiverem ativos.

**M3 — Netlify: headers definidos em dois lugares (`netlify.toml` e `_headers`)**
- `netlify.toml:7-33` e `public/_headers` (copiado para `dist/_headers`) definem os mesmos headers para `/*`. A documentação da Netlify (https://docs.netlify.com/manage/routing/headers/) não define precedência para o mesmo header nos dois arquivos; há relatos de headers duplicados (https://answers.netlify.com/t/define-strict-transport-security-header-cause-duplicate-headers/28179, https://answers.netlify.com/t/behavior-for-overlapping-paths-in-custom-headers/124217). CSP duplicada é inofensiva (políticas idênticas se interceptam), mas `Strict-Transport-Security` / `Permissions-Policy` concatenados por vírgula podem ficar inválidos.
- **Correção:** manter o gerador, mas na Netlify usar **uma** fonte (recomendo `_headers`, e `netlify.toml` só com `[build]`), ou validar num deploy preview com `curl -sI` que cada header aparece uma vez. A regra do CLAUDE.md ("sincronia nos três") continua atendida pelo gerador.

**M4 — `gitleaks dir dist` ausente no CI**
- `.github/workflows/ci.yml:70-89`: só varre o histórico. O checklist exige também o artefato (`dist/` pode conter valores injetados por env no build).
- **Correção:** no job `build`, após `npm run build`, rodar `gitleaks dir dist --redact --exit-code 1` (instalar o binário com o mesmo bloco de checksum, ou mover o scan para um job `needs: build` que baixa o artefato).

**M5 — `npx playwright install` sem versão fixada**
- `.github/workflows/ci.yml:110`: `playwright` não está em `devDependencies` (`package.json:35-46`), então `npx` baixa a **última versão** do registry a cada execução — fora do lockfile.
- **Correção (qa-tester):** adicionar `@playwright/test` (versão exata) e `@lhci/cli` ao `devDependencies` quando configurar E2E/LHCI; usar `npx --no-install playwright install --with-deps chromium`. Até lá, o passo pode ser removido (os scripts `test:e2e`/`lhci` ainda são placeholders, `package.json:22-23`).

### LOW

**L1 — IDs de heading sem prefixo (DOM clobbering)**
- Sonda: `## theme` → `<h2 id="theme">`. O `rehype-sanitize` prefixa `user-content-`, mas o Astro aplica `rehypeHeadingIds` **depois** dos plugins do usuário, então os ids finais ficam sem prefixo. Um heading pode colidir com ids da UI (skip-link, `screenshots-heading` em `src/views/ProjectView.astro:72`) ou com globais `window.<id>` usados por scripts.
- **Correção:** em `src/scripts/` nunca depender de globais por id (usar `getElementById`/seletores escopados); opcionalmente prefixar ids do corpo num plugin final ou checar colisões no build.

**L2 — Detector de padrões proibidos no gate pós-build é heurístico**
- `scripts/lib/headers.ts:20-21`: `HANDLER_RE` exige espaço antes de `on…` (não pega `<a/onclick=…>`); `JS_URL_RE` não pega entidades (`java&#x73;cript:`). Defesa em profundidade apenas — o conteúdo já passa por `rehype-sanitize` e a CSP bloqueia handlers inline quando ativa. **Correção opcional:** fazer o scan sobre uma árvore HTML parseada (ex. `hast-util-from-html`, já transitiva do Astro) em vez de regex.

**L3 — Chave de consentimento divergente do combinado**
- `src/scripts/bootstrap.inline.js:1` lê `localStorage['ads-consent']`; o Ledger especificou `consent.v1` (research §9 D3). Não é vulnerabilidade, mas a divergência quebra o colapso de slots. A implementação está correta do ponto de vista de segurança: compara só com literais `'on'`/`'off'`, `try/catch`, valor nunca injetado em HTML. **Correção:** alinhar o nome da chave entre bootstrap e `consent.js` (mudar → regerar hash).

**L4 — `set:html` em `ThemeBootstrap.astro` e `SupportView.astro`**
- `src/components/ThemeBootstrap.astro:12` (texto fixo do repo, verificado contra `dist/` pelo gate) e `src/views/SupportView.astro:30` (SVG do `qrcode` a partir de payload Pix próprio; `src/lib/qr.ts:15` escapa `& < > "` no label). Ambos de origem confiável → **OK**. Registrar a regra: nenhum desses dois pode receber dado de frontmatter/Markdown. `src/views/ProjectView.astro:69` recebe saída do `rehype-sanitize` → OK (ver §4).

**L5 — Pequenos endurecimentos de CI/repo**
- Checksum do gitleaks (`ci.yml:23`) **não foi conferido por mim** contra `gitleaks_8.30.1_checksums.txt` — conferir uma vez.
- `npm run build` (`ci.yml:43`) executa scripts de instalação no `npm ci` (necessário para esbuild/sharp) — aceitável; manter dependências mínimas.
- Configurações do GitHub (research §6: 2FA, ruleset em `main` exigindo os checks deste workflow, push protection, private vulnerability reporting, CodeQL, `GITHUB_TOKEN` read-only por padrão) não são verificáveis pelo repo — confirmar manualmente.

---

## 3. Itens conformes (sem ação)

- **CSP** (`src/config/security.ts:20-41`): igual a research §3.3; `script-src` só hash + `'strict-dynamic'` + `https:` (fallback CSP2); sem `unsafe-inline`/`unsafe-eval` em scripts; `object-src`/`base-uri 'none'`, `form-action 'none'`, `frame-ancestors 'none'`.
- **Um único inline**, idêntico ao fonte, sem minificação (`scripts/security-headers.ts:47-60`); build falha com inline extra, `<script src>` parser-inserted, handler inline, `javascript:` ou `<meta>` CSP (`scripts/lib/headers.ts:26-52`). Sem CSP do Astro (`astro.config.ts`, opção A da pesquisa).
- **Carregamento first-party** via bootstrap → `/scripts/main.js` (`src/pages/scripts/main.js.ts`, servido verbatim, `type=module`), compatível com `strict-dynamic`. ⚠️ Testar no navegador que `import()` dinâmico dentro de `main.js` herda a confiança (deve, pela especificação de module scripts) quando `consent.js` existir.
- **AdSlot** (`src/components/AdSlot.astro:30`): sem inline; `client`/`slot` validados por regex (`ca-pub-\d{16}`, `\d+`).
- **Allowlist de URL** (`src/lib/url.ts:11-35`): `https:` obrigatório, sem userinfo, sem porta, hostname exato (sem subdomínios implícitos); `github.com.evil.com`, `https://github.com@evil.com`, `https://github.com:444`, `http://github.com` → rejeitados. `repoUrl`/`downloadUrl` validados no schema (`src/content.config.ts:55-56`) e de novo no componente (`ExternalLink.astro:12`, `rel` fixo `:15`).
- **Markdown** (`src/lib/markdown.ts:40-41`, `astro.config.ts` `processor`): `<script>`, `onerror`, `javascript:`, `<iframe>`, `<form>`, `style=`, `target` → removidos (sonda §4).
- **Headers** §4 da pesquisa: HSTS sem `preload` (D4), nosniff, `strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, COOP `same-origin-allow-popups`, CORP `same-origin`, sem COEP, Permissions-Policy sem `browsing-topics`/`attribution-reporting`/`interest-cohort`/`run-ad-auction`/`join-ad-interest-group`.
- **Segredos**: nenhum. Em `src/config/site.ts` só dados públicos por natureza (e-mail de contato, chave Pix EVP exibida na página, ID `business` do PayPal). AdSense via `PUBLIC_*`.
- **Supply chain**: versões exatas (`package.json`), `.npmrc` `save-exact=true` + `engine-strict=true`, `package-lock.json` v3 versionável, CI com `npm ci`, `permissions: contents: read`, actions fixadas por SHA, `persist-credentials: false`, gatilho `pull_request` (não `pull_request_target`), gitleaks por binário com checksum, `npm audit --omit=dev --audit-level=high` + `npm audit signatures`, Dependabot npm + actions com `cooldown`.
- **Sem formulários/endpoints**; `/scripts/main.js` é estático (pré-renderizado).

---

## 4. Sonda do pipeline Markdown (`renderMarkdown`, saída real)

| Entrada | Saída | Avaliação |
|---|---|---|
| `<script>alert(1)</script>` | `""` | ✅ |
| `<img src=x onerror=alert(1)>` | `""` | ✅ |
| `[a](javascript:alert(1))` | `<a>a</a>` | ✅ |
| `[b](//evil.example/x)` | `<a href="//evil.example/x">` sem rel | ❌ H2 |
| `[c](/\evil.example/x)` | `href="/%5Cevil.example/x"` | ✅ (codificado, relativo) |
| `[d](https://evil.example/)` | aceito, com `rel` | ⚠️ M1 |
| `<iframe …>` / `<form …>` | `""` | ✅ |
| `<a … target="_blank">` | texto apenas | ✅ |
| `<svg><script>…</script></svg>` | `<p>alert(1)</p>` (texto) | ✅ |
| `<div style=…>` | `""` | ✅ |
| `## theme` | `<h2 id="theme">` | ⚠️ L1 |
| `![i](https://tracker.example/p.gif)` | `<img src="https://tracker…">` | ⚠️ M2 |

---

## 5. Correções necessárias (ordem sugerida)

1. **H2** — normalizar href contra a origem em `src/lib/markdown.ts` + teste unitário de `markdown.ts`.
2. **H1** — `CSP_ENFORCE = true` agora (ads desligados); plano de teste do AdSense em preview.
3. **M1/M2** — allowlist de links do corpo e bloqueio de imagens remotas no Markdown.
4. **M4/M5** — `gitleaks dir dist` no CI; fixar Playwright/LHCI no lockfile.
5. **M3** — uma única fonte de headers na Netlify ou verificação por `curl -sI`.
6. **L1–L5** conforme conveniência.

## 6. Veredito

**v0: APROVADO COM RESSALVAS para continuar o desenvolvimento. BLOQUEADO para produção** até H1 e H2 estarem resolvidos e re-auditados. Nenhum BLOCKER.

## Fontes
- OWASP CSP Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
- OWASP XSS Prevention / DOM Clobbering — https://cheatsheetseries.owasp.org/cheatsheets/DOM_Clobbering_Prevention_Cheat_Sheet.html
- MDN CSP `frame-ancestors` / Report-Only — https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only
- web.dev Strict CSP — https://web.dev/articles/strict-csp
- rehype-sanitize (schema GitHub, `clobberPrefix`) — https://github.com/rehypejs/rehype-sanitize
- Netlify custom headers — https://docs.netlify.com/manage/routing/headers/
- AdSense CSP — https://support.google.com/adsense/answer/16283098?hl=en
- Demais fontes: `docs/security-research.md`.
