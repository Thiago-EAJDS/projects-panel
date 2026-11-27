# Política de segurança

Obrigado por ajudar a manter o **Thiago.dev Projects** seguro. Este documento explica como relatar uma vulnerabilidade, o que está no escopo e como o repositório é protegido.

## Como relatar uma vulnerabilidade

**Não abra uma issue pública** para falhas de segurança. Use um destes canais privados:

1. **GitHub — Private vulnerability reporting** (preferido): em [github.com/Thiago-EAJDS/projects-panel](https://github.com/Thiago-EAJDS/projects-panel), abra a aba **Security** e clique em **Report a vulnerability** ([link direto](https://github.com/Thiago-EAJDS/projects-panel/security/advisories/new)). O relato fica visível só para você e para o mantenedor.
2. **E-mail:** [thiagoeajds.dev@gmail.com](mailto:thiagoeajds.dev@gmail.com) com o assunto `[SEGURANÇA] <resumo curto>`.

Inclua, se possível:

- URL ou arquivo afetado (ex.: `vercel.json`, `src/lib/url.ts`);
- passos para reproduzir e o impacto esperado;
- navegador/versão, quando o problema for de CSP ou headers;
- uma prova de conceito mínima. Não envie dados pessoais de terceiros.

### Prazos

Este é um projeto mantido por uma pessoa, sem SLA formal. Metas razoáveis:

| Etapa | Prazo-alvo |
|---|---|
| Confirmação de recebimento | até 3 dias úteis |
| Avaliação inicial (aceito, precisa de mais dados ou fora do escopo) | até 10 dias úteis |
| Correção de falha grave (ex.: XSS, vazamento de segredo) | até 30 dias após a confirmação |

Você recebe notícias do andamento pelo mesmo canal. Depois da correção publicada, combinamos a divulgação. Com sua autorização, seu nome entra nos créditos do aviso de segurança (GitHub Security Advisory).

### Porto seguro

Pesquisa feita de boa-fé, dentro do escopo abaixo e seguindo esta política, não será alvo de ação legal do mantenedor. Pedimos que você:

- não faça testes de negação de serviço (DoS), spam ou engenharia social;
- não acesse, altere ou apague dados que não sejam seus;
- não interaja com anúncios de forma artificial (cliques ou impressões geradas por teste violam as políticas do Google AdSense);
- dê tempo razoável para a correção antes de divulgar publicamente.

## Versões suportadas

O site é publicado continuamente a partir da branch `main`. Não há releases numeradas com suporte paralelo.

| Versão | Suportada |
|---|---|
| `main` (o que está no ar) | Sim |
| Commits antigos, forks e branches | Não |

## Escopo

**Dentro do escopo:**

- o código deste repositório (páginas Astro, scripts em `src/scripts/`, validação de URLs em `src/lib/url.ts`, sanitização de Markdown);
- os headers de segurança e a CSP em `vercel.json`, `netlify.toml` e `public/_headers`;
- scripts de build em `scripts/` e a configuração em `src/config/`;
- segredos expostos no repositório, no histórico do Git ou no build (`dist/`);
- links de download ou repositório que apontem para domínios fora da allowlist (`contentDomains` em `src/config/site.ts`).

**Fora do escopo:**

- os projetos listados no site (cada um tem o próprio repositório e a própria política: relate lá);
- serviços de terceiros: Google AdSense, CMP do Google, PayPal, GitHub, Vercel, Netlify;
- ausência de headers que a pesquisa decidiu não usar de propósito, como `Cross-Origin-Embedder-Policy` (quebraria os anúncios) — ver `docs/security-research.md`;
- relatos gerados só por scanners automáticos, sem impacto demonstrado;
- ataques que exigem acesso físico ou um dispositivo já comprometido.

O site **não tem** backend, login, banco de dados nem formulários. Os IDs `PUBLIC_*` (por exemplo, o ID do AdSense) e a chave Pix exibida na página são públicos por natureza e não são vazamento.

## Recomendações de hardening do repositório (GitHub)

Checklist para o dono do repositório. Cada item tem a fonte usada na pesquisa de segurança (`docs/security-research.md`).

- [ ] **2FA na conta** — preferir passkey/chave de segurança ou TOTP; guardar os códigos de recuperação offline. O GitHub exige 2FA de quem contribui código.
      Fonte: [About mandatory two-factor authentication](https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/about-mandatory-two-factor-authentication)
- [ ] **Ruleset em `main`** (preferível à branch protection clássica): bloquear force push e deleção, exigir pull request, exigir status checks (build, typecheck, lint, e2e, gitleaks, audit). Histórico linear e commits assinados são opcionais.
      Fonte: [About rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
- [ ] **Secret scanning + push protection** — grátis e ativos por padrão em repositórios públicos; confirmar em *Settings → Code security*.
      Fontes: [About push protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection) · [Push protection is generally available and free for all public repositories](https://github.blog/news-insights/product-news/push-protection-is-generally-available-and-free-for-all-public-repositories/)
- [ ] **Dependabot alerts + security updates** ativados; `.github/dependabot.yml` para `npm` e `github-actions`, semanal, com `groups` e `cooldown` (ex.: 7 dias).
      Fontes: [Dependabot](https://docs.github.com/en/code-security/dependabot) · [Dependabot options reference](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference)
- [ ] **CodeQL (default setup)** para JavaScript/TypeScript e para GitHub Actions — grátis em repositório público.
      Fonte: [Configuring default setup for code scanning](https://docs.github.com/en/code-security/code-scanning/enabling-code-scanning/configuring-default-setup-for-code-scanning)
- [ ] **Private vulnerability reporting** ativado (é o canal 1 desta política).
      Fonte: [Configuring private vulnerability reporting for a repository](https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/configuring-private-vulnerability-reporting-for-a-repository)
- [ ] **`GITHUB_TOKEN` somente leitura** — em *Settings → Actions → General → Workflow permissions*, marcar **Read repository contents**; em cada workflow, `permissions: contents: read` no topo, liberando escrita só no job que precisar. Nunca usar `pull_request_target` com checkout do código do PR.
- [ ] **Actions fixadas por SHA completo** (com a tag em comentário); o Dependabot atualiza.
      Fonte: [Security hardening for GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
- [ ] **gitleaks** local antes de cada commit (`gitleaks git -v`) e no CI (binário de release fixa com checksum verificado, `gitleaks git -v --redact` e `gitleaks dir dist --redact`).
      Fontes: [gitleaks](https://github.com/gitleaks/gitleaks/releases) · [gitleaks-action](https://github.com/gitleaks/gitleaks-action)
- [ ] **Deploy só a partir de `main` protegida.** Tokens da Vercel/Netlify ficam só nas plataformas, nunca no repositório.

Visão geral dos recursos: [GitHub security features](https://docs.github.com/en/code-security/getting-started/github-security-features)

## Medidas já aplicadas no código

- CSP *strict* por hash + `'strict-dynamic'`, sem `unsafe-inline`/`unsafe-eval`, entregue por header HTTP. Um único script inline (bootstrap), liberado por hash. Na fase atual a CSP está em `Content-Security-Policy-Report-Only`; vira obrigatória depois da validação em produção (ver `docs/security-research.md` §3.5).
- `npm run build` falha (passo `postbuild`, `scripts/security-headers.ts`) se aparecer script inline não autorizado, handler `on*=`, URL `javascript:`, CSP em `<meta>`, ou se os três arquivos de headers divergirem.
- `repoUrl`/`downloadUrl` de projetos só aceitam `https://` em domínios da allowlist; o build falha se violar.
- Markdown passa por `rehype-sanitize`; nada de `set:html` com conteúdo não confiável.
- Dependências com versões exatas e lockfile versionado; instalação com `npm ci`.

## Fontes da pesquisa de segurança

Referências usadas em `docs/security-research.md`:

**OWASP**
- [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/)
- [OWASP HTTP Headers Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)
- [OWASP Content Security Policy Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [OWASP NPM Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html)

**MDN**
- [Content Security Policy (guia)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- [CSP — guia prático de implementação](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/CSP)
- [Content-Security-Policy (header e limitações do `<meta>`)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy)
- [`script-src` / `strict-dynamic`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src#strict-dynamic)
- [Cross-Origin-Opener-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy)
- [Cross-Origin-Embedder-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy)
- [Permissions-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy)
- [Strict-Transport-Security](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security)
- [Subresource Integrity](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)

**web.dev / Google**
- [Strict CSP](https://web.dev/articles/strict-csp)
- [CSP e XSS](https://web.dev/articles/csp-xss)
- [CSP FAQ](https://csp.withgoogle.com/docs/faq.html)
- [CSP Evaluator](https://csp-evaluator.withgoogle.com/)
- [Atualização sobre Privacy Sandbox](https://privacysandbox.google.com/blog/update-on-plans-for-privacy-sandbox-technologies)
- [Chromium blink-dev — intent to remove Attribution Reporting](https://groups.google.com/a/chromium.org/g/blink-dev/c/4K2RRt6VYCQ)
- [HSTS Preload List](https://hstspreload.org/)

**Astro**
- [Astro 5 — `experimental.csp`](https://v5.docs.astro.build/en/reference/experimental-flags/csp/)
- [Astro 5.11 — `experimentalStaticHeaders`](https://astro.build/blog/astro-5110/)
- [Astro — `security.csp`](https://docs.astro.build/en/reference/configuration-reference/#securitycsp)
- [Astro — `set:html`](https://docs.astro.build/en/reference/directives-reference/#sethtml)

**Google AdSense e CMP**
- [AdSense — Content Security Policy](https://support.google.com/adsense/answer/16283098?hl=en)
- [Google Publisher Tag — Integrate with CSP](https://developers.google.com/publisher-tag/guides/content-security-policy)
- [Report URI — guia Google AdSense](https://docs.report-uri.com/platforms/google-adsense/)
- [AdSense — Privacidade e mensagens](https://support.google.com/adsense/answer/10075997)
- [Ad Manager — FAQ de mensagens europeias](https://support.google.com/admanager/answer/11546682?hl=en)
- [Funding Choices (CMP)](https://developers.google.com/funding-choices)
- [Feroot — Funding Choices (scan público)](https://www.feroot.com/trackers-database/funding-choices)

**Hospedagem e pagamentos**
- [Vercel — security headers](https://vercel.com/docs/headers/security-headers)
- [Vercel — configuração de headers](https://vercel.com/docs/project-configuration#headers)
- [Netlify — custom headers](https://docs.netlify.com/routing/headers/)
- [PayPal JS SDK — best practices](https://developer.paypal.com/sdk/js/best-practices)

**npm e cadeia de suprimentos**
- [`npm ci`](https://docs.npmjs.com/cli/commands/npm-ci)
- [`npm audit`](https://docs.npmjs.com/cli/commands/npm-audit)

**GitHub** — ver os links na seção de hardening acima.
