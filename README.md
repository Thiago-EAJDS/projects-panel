# Thiago.dev Projects

Vitrine dos meus projetos open-source: cada projeto tem uma página com descrição, capturas de tela, plataformas e links para o código e para o download no GitHub. O site é **estático** (sem backend, login, banco ou formulários), bilíngue (pt-BR em `/`, inglês em `/en/`) e se sustenta com Google AdSense (só depois do consentimento) e doações via Pix ou PayPal.

Repositório: [github.com/Thiago-EAJDS/projects-panel](https://github.com/Thiago-EAJDS/projects-panel)

## Stack

- [Astro](https://astro.build/) com saída estática
- [Tailwind CSS](https://tailwindcss.com/) com design tokens (`src/styles/global.css`, documentados em `docs/design-system.md`)
- TypeScript estrito
- Markdown sanitizado com `rehype-sanitize`
- Zero JavaScript no cliente por padrão; CSP *strict* por hash, gerada e verificada no build

## Início rápido

Requisito: **Node.js 24+**.

```bash
npm ci               # instala exatamente o que está no package-lock.json
cp .env.example .env # opcional: só PUBLIC_* (ver abaixo)
npm run dev          # http://localhost:4321 — anúncios viram placeholders
```

Build de produção:

```bash
npm run build        # gera dist/ e verifica CSP/headers; deve sair sem warnings
npm run preview      # serve dist/ localmente
```

Outros comandos:

| Comando | O que faz |
|---|---|
| `npm run typecheck` | `astro check` |
| `npm run lint` | ESLint |
| `npm run format` / `npm run format:check` | Prettier |
| `npm run test:unit` | Testes unitários (`node --test`) |
| `npm run test:e2e` | Playwright [CONFERIR: ainda não configurado] |
| `npm run lhci` | Lighthouse CI [CONFERIR: ainda não configurado] |
| `npm run headers:write` | Regenera `vercel.json`, `netlify.toml` e `public/_headers` a partir de `src/config/security.ts` (rodar depois de `npm run build`) |
| `gitleaks git -v` | Varredura de segredos — rodar antes de cada commit |

[CONFERIR] Os comandos acima foram conferidos com o `package.json` de 27/11/2026.

## Variáveis de ambiente

Todas são `PUBLIC_*`: valores **públicos por natureza**, que acabam no HTML. Este projeto **não usa segredos**. Copie `.env.example` para `.env` (o `.env` não é versionado).

| Variável | Para que serve | Padrão |
|---|---|---|
| `PUBLIC_SITE_URL` | URL canônica, `https://` e sem barra no final | `https://thiagodev-projects.vercel.app` |
| `PUBLIC_ADSENSE_CLIENT` | ID do editor AdSense (`ca-pub-...`). Vazio desliga os anúncios. Também gera `public/ads.txt` | vazio |
| `PUBLIC_ADSENSE_SLOT_TOP` | ID do bloco de anúncio do topo | vazio |
| `PUBLIC_ADSENSE_SLOT_INFEED` | ID do bloco in-feed | vazio |
| `PUBLIC_ADSENSE_SLOT_SIDEBAR` | ID do bloco lateral | vazio |
| `PUBLIC_ADSENSE_SLOT_FOOTER` | ID do bloco do rodapé | vazio |
| `PUBLIC_ADS_ENABLED` | `true` só no deploy de produção para mostrar anúncios reais | `false` |

## Deploy

- **Vercel (principal):** importe o repositório em vercel.com; framework Astro, build `npm run build`, saída `dist/`; headers vêm de `vercel.json`. [CONFERIR]
- **Netlify (alternativo):** importe o repositório; build e headers já estão em `netlify.toml` (`npm run build`, publica `dist/`). [CONFERIR]

Configure as variáveis `PUBLIC_*` no painel da plataforma. Os headers de segurança ficam em `vercel.json`, `netlify.toml` e `public/_headers`, e o build falha se os três divergirem.

## Cadastrar um projeto

Um arquivo `.md` por projeto em `src/content/projects/`. Guia completo (menos de 2 minutos): [`docs/adding-a-project.md`](docs/adding-a-project.md).

Atalho: copie `src/content/projects/_template.md` para `src/content/projects/<slug>.md`, preencha e rode `npm run build`.

## Documentação

- [`CONTRIBUTING.md`](CONTRIBUTING.md) — como propor mudanças
- [`SECURITY.md`](SECURITY.md) — como relatar vulnerabilidades ([Security > Report a vulnerability](https://github.com/Thiago-EAJDS/projects-panel/security/advisories/new)) e hardening do repositório
- [`docs/adding-a-project.md`](docs/adding-a-project.md) — cadastro de projetos
- [`docs/design-system.md`](docs/design-system.md) — tokens e componentes
- [`docs/security-research.md`](docs/security-research.md) — pesquisa de CSP, headers e cadeia de suprimentos
- [`docs/adsense-research.md`](docs/adsense-research.md) — pesquisa sobre AdSense e consentimento

## Licença

[MIT](LICENSE) © 2026 Thiago Araujo
