# Decisões do projeto (fonte única, curta)

Leia isto em vez dos documentos longos. Detalhes só se a tarefa exigir.

## Dados
- Site: Thiago.dev Projects — https://thiagodev-projects.vercel.app — repo github.com/Thiago-EAJDS/projects-panel
- Contato: thiagoeajds.dev@gmail.com · GitHub Thiago-EAJDS · autor Thiago Araújo, Teresina-PI
- Pix: chave EVP a12b1380-8f63-4e60-a290-eb628c22cb1b · nome "THIAGO ARAUJO" · cidade "TERESINA"
- PayPal: link de doação em src/config/site.ts · QR em src/assets/donate/paypal-qr.png
- Sem projetos publicados ainda (demo só como fixture de teste)

## Stack e regras
- Astro estático + Tailwind 4 + TS strict; versões exatas; Node 24
- Um .md por projeto, seções `## pt` / `## en`
- i18n: pt em /, en em /en/ (rotas: projetos/projects, apoie/support, sobre/about, contato/contact, privacidade/privacy, aviso-legal/legal)
- Sem heredoc no shell (trava). Use Write/Edit.
- Commits: o Maestro faz, em pt-BR imperativo

## Segurança
- Único inline = bootstrap (tema + html[data-js]); hash sha256 na CSP via script pós-build; CSP ENFORCE
- CSP: script-src 'sha256-…' 'strict-dynamic'; sem fontes de terceiros (img/connect 'self', frame-src 'none'); sem unsafe-inline/eval em script; frame-ancestors 'none'
- HSTS sem preload · COOP same-origin-allow-popups · CORP same-origin · sem COEP
- Markdown sanitizado; links do corpo: qualquer https com rel noopener noreferrer; imagens remotas proibidas
- repoUrl/downloadUrl: só https + allowlist (github.com)

## Design (mistura escolhida)
- Paleta "Quintal": verde = ação/baixar; roxo açaí = SÓ apoio (Pix/PayPal/Apoiar)
- Fontes: Bricolage Grotesque (títulos) + Atkinson Hyperlegible Next (texto), self-hosted em /fonts
- Grade 4 px, cards compactos, raios 6/10/pílula, uma sombra leve; alvos ≥ 44 px
- Tokens e componentes: docs/design-system.md

## Sem anúncios
- Google AdSense, banner de consentimento e ads.txt removidos em 30/11/2026 (o AdSense recusou o subdomínio vercel.app)
- localStorage: só theme; política de privacidade v3

## Textos prontos
- Páginas institucionais: src/copy/*.md (canônico; pt/en)
- Sem "sem rastreamento" na copy
