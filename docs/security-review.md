# Revisão de segurança — Auditoria final v1

> Autor: Sentinel (security-auditor) · Data: 2026-11-27 · Base: pré-auditoria v0 (commit `fdd05c3`), `docs/security-research.md`, `docs/decisions.md`
> Alvo: `main` em `a6a9b87` + preview `build:fixtures` em `http://127.0.0.1:4321/` (projeto demo, placeholders de anúncio). Somente leitura; nenhum build/preview executado por mim.
>
> ## Veredito: **APROVADO**
> Nenhum BLOCKER nem HIGH aberto. Restam 4 LOW (riscos residuais documentados). Duas condições operacionais (não bloqueantes para o lançamento sem anúncios): passo M3 no primeiro deploy Netlify e checagem de CSP antes de ligar `PUBLIC_ADS_ENABLED=true` (L-B).

---

## 1. Verificações executadas

| # | Verificação | Resultado |
|---|---|---|
| 1 | `gitleaks git --redact .` (histórico completo) | ✅ no leaks found |
| 2 | `gitleaks dir . --redact` (árvore de trabalho) | ✅ no leaks found |
| 3 | `npm audit --omit=dev` | ✅ 0 vulnerabilities |
| 4 | `curl` em `/`, `/en/`, `/projetos/`, `/projetos/demo/`, `/apoie/`, `/privacidade/`, `/contato/` | ✅ exatamente **1** `<script>` inline por página; nenhum `<script src>`; nenhum `on*=` nem `javascript:` |
| 5 | SHA-256 do inline servido pelo preview × CSP | ✅ `sha256-njp1Z4001gJCAZgK8M/ZnSLKJIMrU6PFcQncF8EcPl8=` idêntico em `vercel.json`, `netlify.toml`, `public/_headers` |
| 6 | `/scripts/{main,theme,menu,consent,filter,tabs,copy}.js` | ✅ 200, `text/javascript`, mesma origem |
| 7 | `curl -sI` no preview | ℹ️ `astro preview` não envia os headers de plataforma (esperado). Headers verificados nos 3 arquivos gerados + `tests/e2e/security-headers.spec.ts`; validação real fica no deploy (M3, `docs/deploy-checklist.md`) |
| 8 | Saída do Markdown no demo | ✅ ids `md-*`, links externos com `rel="noopener noreferrer"`, imagens só `/_astro/…` |
| 9 | Grep de sinks em `src/`: `set:html`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval(`, `new Function`, `document.write`, `<script`, `is:inline`, `target=` | ✅ ver §3 |
| 10 | Revisão linha a linha de `src/scripts/modules/*.js`, `src/scripts/main.js`, `src/pages/scripts/[name].js.ts`, `src/lib/copy.ts`, `src/lib/markdown.ts`, `ConsentBanner.astro`, `AdSlot.astro`, views/layouts | ✅ ver §3 |
| 11 | `.github/workflows/ci.yml`, `package.json`, `tests/unit/markdown.test.ts` | ✅ ver §2 |

---

## 2. Status dos achados da v0

| ID | v0 | Status v1 | Evidência |
|---|---|---|---|
| **H1** CSP em Report-Only | HIGH | ✅ **Corrigido** | `src/config/security.ts:13` `CSP_ENFORCE = true`; `netlify.toml:10` (e equivalentes) usam `Content-Security-Policy` com `upgrade-insecure-requests` |
| **H2** links `//host` no Markdown | HIGH | ✅ **Corrigido** | `src/lib/markdown.ts:61-76` resolve todo href contra a origem do site (`new URL(href, origin)`) e valida/`rel` se a origem difere; teste `tests/unit/markdown.test.ts:12-15` |
| **M1** qualquer domínio https no corpo | MEDIUM | ✅ **Fechado por decisão** | `docs/decisions.md` ("links do corpo: qualquer https com rel"). https obrigatório, sem credenciais/porta (`markdown.ts:71-72`, teste `:17-21`). Risco residual aceito pelo dono |
| **M2** imagens remotas | MEDIUM | ✅ **Corrigido** | `markdown.ts:79-87` falha o build para `img` de outra origem (inclui `//host`); teste `:29-33` |
| **M3** headers duplos na Netlify | MEDIUM | ⚠️ **Aceito com mitigação** → L-A | `docs/deploy-checklist.md` (decisão M3): três arquivos mantidos + passo obrigatório `curl -sI` no deploy preview |
| **M4** `gitleaks dir dist` no CI | MEDIUM | ✅ **Corrigido** | `.github/workflows/ci.yml:97` |
| **M5** Playwright não fixado | MEDIUM | ✅ **Corrigido** | `package.json` devDeps `@playwright/test 1.65.1`, `@lhci/cli 0.16.1`, `@axe-core/playwright 4.14.1` (exatas); `ci.yml:119` `npx --no-install` |
| **L1** ids de heading sem prefixo | LOW | ✅ **Corrigido** | `markdown.ts:89-95` prefixo `md-` + desduplicação; teste `:35-40`; preview mostra `id="md-recursos"` |
| **L2** gate por regex | LOW | ➖ Aberto (residual) → L-C | `scripts/lib/headers.ts:20-21` inalterado |
| **L3** chave de consentimento | LOW | ✅ **Fechado por decisão** | `docs/decisions.md`: `ads-consent` (lido pelo bootstrap, só CSS) + `consent.v1` (validado em `consent.js:30-41`) |
| **L4** `set:html` confiáveis | LOW | ✅ OK | ver §3 |
| **L5** checksum gitleaks / GitHub | LOW | ➖ Aberto (manual) → L-D | — |

---

## 3. Auditoria do código novo (Loom)

### 3.1 Carregamento de scripts e CSP
- `src/scripts/bootstrap.inline.js:1` — único inline; lê `theme`/`ads-consent` em `try/catch`, compara só com literais (`'dark'|'light'`, `'on'|'off'`), nunca injeta valor lido; cria `<script type=module src=/scripts/main.js>` (não parser-inserted → aceito por `'strict-dynamic'`). ✅
- `src/scripts/main.js:10-22` — `load(name)` só com nomes **literais** (sem dado do usuário/URL na `src`). ✅
- `src/pages/scripts/[name].js.ts:7-20` — `getStaticPaths` a partir de `import.meta.glob` de `src/scripts/modules/*.js` (lista fechada em build); serve o arquivo verbatim, sem bundling/inline. ✅
- Nenhum `<script>` novo em componentes/views/layouts (grep + curl). ✅

### 3.2 Consentimento e AdSense — `src/scripts/modules/consent.js`
- `adsbygoogle.js` só é injetado em `loadAds()` (`:88-105`), chamado apenas por `choose(true)` (`:116`) ou por escolha válida salva `=== true` (`:164`). Sem escolha válida → `data-ads="unset"`, banner aberto, **nenhum script do Google** (`:159-161`). ✅
- Escolha salva só vale se `ads-consent` e `consent.v1` concordarem, `v===1`, política igual, `ts` < 12 meses e não no futuro (`:30-41`). Adulterar só `ads-consent` não carrega anúncios. ✅
- `client` validado por `/^ca-pub-\d{16}$/` antes de compor a URL (`:93`); URL fixa `https://pagead2.googlesyndication.com/…` (`:98`). ✅
- Revogação de um "on" recarrega a página (`:112-114`) — script carregado não fica ativo após recusa. ✅
- `localStorage` sempre em `try/catch` (`:31-40`, `:44-49`; `theme.js:23-27`). `JSON.parse` dentro do `try`. ✅
- Sem `innerHTML`/`eval`; `document.body.style.setProperty` (CSSOM) não é afetado por CSP e usa valor numérico próprio. ✅
- `src/components/AdSlot.astro:36-37` — `<ins>` só no modo *live* (env `PUBLIC_*` validado); placeholder sem `<ins>` e sem script. ✅

### 3.3 Demais módulos
- `filter.js` — parâmetros de URL (`?q=`, `platform`, `tag`) vão só para `input.value`, `checkbox.checked` e `textContent` (`:43`, `:64-68`); `history.replaceState` com `pathname` + query reserializada por `URLSearchParams` (`:58`) — sem DOM XSS. ✅
- `tabs.js:44` — `location.hash` só comparado com ids existentes. ✅
- `copy.js` — lê `textContent`, escreve `toast.textContent` com mensagens de atributos do próprio HTML; Clipboard API só em contexto seguro (`:38`). ✅
- `menu.js`, `theme.js` — só atributos ARIA/`data-*`. ✅

### 3.4 `set:html` e links
| Local | Origem | Avaliação |
|---|---|---|
| `src/components/ThemeBootstrap.astro:12` | arquivo fixo do repo, verificado contra `dist/` | ✅ |
| `src/views/ProjectView.astro:115` | `renderProjectBody` → `rehype-sanitize` + `rehypeHardenContent` | ✅ |
| `src/views/ContactView.astro:34`, `src/views/TextPageView.astro:30` | `src/lib/copy.ts` → `src/copy/*.md` do repo, mesmo pipeline sanitizado | ✅ |
| `src/views/SupportView.astro:59` | SVG do `qrcode` com payload Pix próprio; label escapado (`src/lib/qr.ts:15`) | ✅ |

- Links externos de componentes passam por `ExternalLink.astro` (`safeExternalHref` + `rel` fixo): `downloadUrl`/`repoUrl` com `allowlist={contentDomains}` (`src/components/ProjectList.astro:90-105`, `ProjectView`); PayPal `target="_blank"` com `rel="noopener noreferrer"` (`src/views/SupportView.astro:112`, confirmado no HTML servido). ✅
- Demais `href` crus são internos (`pathFor`, canonical/hreflang, fontes, RSS) ou `mailto:` (`ContactView.astro:26`). ✅
- Sem formulários; `<input>` do banner/filtro não são enviados (sem `<form>`; `form-action 'none'`). ✅

---

## 4. Achados abertos (v1)

### BLOCKER — nenhum
### HIGH — nenhum
### MEDIUM — nenhum

### LOW

**L-A — Netlify aplica `netlify.toml` e `_headers` (ex-M3), risco aceito**
- `netlify.toml:7-18` + `public/_headers:2-11`. Mitigação: `docs/deploy-checklist.md` exige `curl -sI … | sort` no deploy preview e conferir cada header 1×. **Condição:** executar no primeiro deploy Netlify; se duplicar, remover `[[headers]]` do `netlify.toml` (ajustar o gerador). Vercel (principal) usa só `vercel.json`.

**L-B — Sem coletor de violações; AdSense real ainda não exercitado sob a CSP**
- `src/config/security.ts:16` `CSP_REPORT_ENDPOINT = null`. Com a CSP ativa e os slots IDs pendentes, o AdSense ainda não rodou sob esta política (o Google só documenta nonce e lista `'unsafe-eval'` — research §8, D2).
- **Condição antes de `PUBLIC_ADS_ENABLED=true`:** num deploy de preview com anúncios ligados, aceitar o banner e conferir o console (Chrome/Firefox/Safari) sem violações de CSP; opcionalmente configurar `CSP_REPORT_ENDPOINT`. Se aparecer exigência de `'unsafe-eval'`, a decisão é do dono (regra do projeto proíbe).

**L-C — Gate pós-build heurístico (ex-L2)**
- `scripts/lib/headers.ts:20-21` não detecta `<a/onclick=…>` nem `javascript:` com entidades. Defesa em profundidade: a CSP ativa bloqueia handlers inline e `javascript:` (sem `'unsafe-hashes'`), e o Markdown já é sanitizado. Melhoria opcional: varrer HTML parseado.

**L-D — Verificações manuais fora do repo (ex-L5)**
- Conferir uma vez o `GITLEAKS_SHA256` (`.github/workflows/ci.yml:23`) contra `gitleaks_8.30.1_checksums.txt`.
- No GitHub: 2FA, ruleset em `main` exigindo os jobs do CI, secret scanning + push protection, Dependabot alerts, private vulnerability reporting, CodeQL, `GITHUB_TOKEN` read-only (research §6).

---

## 5. Correções aplicadas / necessárias
- Aplicadas pelo time desde a v0: H1, H2, M2, M4, M5, L1 (código) · M1, L3 (decisão) · M3 (mitigação documentada).
- Necessárias para este veredito: **nenhuma**. Condições operacionais: L-A (deploy Netlify) e L-B (antes de ligar anúncios).

## 6. Veredito final
**APROVADO** para produção no estado atual (anúncios desligados). Re-auditoria curta obrigatória ao ligar `PUBLIC_ADS_ENABLED=true` (L-B) ou ao alterar `bootstrap.inline.js`, `src/config/security.ts`, `src/lib/markdown.ts` ou `src/scripts/modules/consent.js`.

## Fontes
- OWASP CSP Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
- OWASP DOM based XSS Prevention — https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html
- OWASP DOM Clobbering Prevention — https://cheatsheetseries.owasp.org/cheatsheets/DOM_Clobbering_Prevention_Cheat_Sheet.html
- MDN `script-src` / `'strict-dynamic'` — https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src
- web.dev Strict CSP — https://web.dev/articles/strict-csp
- Google AdSense CSP — https://support.google.com/adsense/answer/16283098?hl=en
- Netlify custom headers — https://docs.netlify.com/manage/routing/headers/
- rehype-sanitize — https://github.com/rehypejs/rehype-sanitize
- Pesquisa base: `docs/security-research.md`
