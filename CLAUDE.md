# Thiago.dev Projects — regras do projeto

Vitrine estática de projetos open-source. Astro (output static) + Tailwind CSS + TypeScript estrito.
Sustentado por Google AdSense (após consentimento) e doações (Pix/PayPal).

## Comandos

```bash
npm ci               # instalar (sempre ci, nunca install no CI)
npm run dev          # dev server (anúncios viram placeholders)
npm run build        # build estático em dist/ — deve sair sem warnings
npm run preview      # servir dist/
npm run typecheck    # astro check
npm run lint         # eslint
npm run test:e2e     # Playwright
npm run lhci         # Lighthouse CI
gitleaks git -v      # varredura de segredos antes de cada commit
```

## Regras inegociáveis

- **Sem backend, login, banco ou formulários** nesta versão. Contato por `mailto:` ou GitHub.
- **Nenhum arquivo de download hospedado.** `downloadUrl` e `repoUrl` são externos, `https://`, e o domínio precisa estar na allowlist em `src/config/site.ts`. O build falha se violar.
- **Zero JS no cliente por padrão.** Interação só via scripts externos pequenos em `src/scripts/`. Único inline permitido: bootstrap do tema, liberado por hash na CSP. Nada de `unsafe-inline`/`unsafe-eval`.
- **Nunca** `set:html` com conteúdo não confiável. Markdown passa por `rehype-sanitize`.
- Links externos: `rel="noopener noreferrer"` e validados por `src/lib/url.ts`.
- **Segredos:** nenhum no repo. Só variáveis `PUBLIC_*` para IDs públicos por natureza (AdSense). Ver `.env.example`.
- Dependências: poucas, versões exatas, lockfile versionado. Justificar cada nova dependência.
- Headers de segurança mantidos em sincronia em `vercel.json`, `netlify.toml` e `public/_headers`.

## Convenções

- i18n: pt-BR em `/`, inglês em `/en/`. Todo texto de UI em `src/i18n/{pt,en}.ts`. Toda página tem espelho e hreflang.
- Design tokens em `src/styles/global.css` e documentados em `docs/design-system.md`. Não usar cores soltas.
- Mobile-first desde 320 px, alvos ≥ 44×44 px, WCAG 2.2 AA.
- Anúncios só via `<AdSlot>`, rotulados "Publicidade" (EN: "Advertisements"), com altura reservada, nunca ao lado de Baixar/GitHub/Pix/PayPal.
- Projetos: um `.md` por projeto em `src/content/projects/` (ver `docs/adding-a-project.md`).
- Commits pequenos e frequentes, mensagens em português (pt-BR), no imperativo. Rodar gitleaks antes.

## Agentes

Definições em `.claude/agents/`. No Maestri, cada um roda como terminal separado com role equivalente:
architect, frontend-dev, ux-reviewer, security-auditor (pode bloquear entrega), monetization-compliance, qa-tester, docs-writer.
