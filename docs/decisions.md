# Decisões do projeto (fonte única, curta)

Leia isto em vez dos documentos longos. Detalhes só se a tarefa exigir.

## Dados
- Site: Thiago.dev Projects — https://thiagodev-projects.vercel.app — repo github.com/Thiago-EAJDS/projects-panel
- Contato: thiagoeajds.dev@gmail.com · GitHub Thiago-EAJDS · autor Thiago Araújo, Teresina-PI
- Pix: chave EVP a12b1380-8f63-4e60-a290-eb628c22cb1b · nome "THIAGO ARAUJO" · cidade "TERESINA"
- PayPal: link de doação em src/config/site.ts · QR em src/assets/donate/paypal-qr.png
- AdSense: ca-pub-8292392407762438 via PUBLIC_ADSENSE_CLIENT; slot IDs pendentes (dono)
- Sem projetos publicados ainda (demo só como fixture de teste)

## Stack e regras
- Astro estático + Tailwind 4 + TS strict; versões exatas; Node 24
- Um .md por projeto, seções `## pt` / `## en`; flag `ads` (default true)
- i18n: pt em /, en em /en/ (rotas: projetos/projects, apoie/support, sobre/about, contato/contact, privacidade/privacy, aviso-legal/legal)
- Sem heredoc no shell (trava). Use Write/Edit.
- Commits: o Maestro faz, em pt-BR imperativo

## Segurança
- Único inline = bootstrap (tema + html[data-ads]); hash sha256 na CSP via script pós-build; CSP ENFORCE
- CSP: script-src 'sha256-…' 'strict-dynamic' https:; sem unsafe-inline/eval em script; frame-ancestors 'none'
- HSTS sem preload · COOP same-origin-allow-popups · CORP same-origin · sem COEP
- Markdown sanitizado; links do corpo: qualquer https com rel noopener noreferrer; imagens remotas proibidas
- repoUrl/downloadUrl: só https + allowlist (github.com)

## Design (mistura escolhida)
- Paleta "Quintal": verde = ação/baixar; roxo açaí = SÓ apoio (Pix/PayPal/Apoiar)
- Fontes: Bricolage Grotesque (títulos) + Atkinson Hyperlegible Next (texto), self-hosted em /fonts
- Grade 4 px, cards compactos, raios 6/10/pílula, uma sombra leve; alvos ≥ 44 px
- Tokens e componentes: docs/design-system.md

## Anúncios e consentimento
- AdSense só carrega após "Aceitar"; Recusar = nenhum script do Google
- Banner: Recusar / Personalizar / Aceitar, mesmo peso; revalida a cada 12 meses ou nova versão da política (v2)
- localStorage: theme, ads-consent ('on'|'off'), consent.v1 {v, ads, ts, policy}; política v2 (Vercel Web Analytics sem cookies)
- Rótulo: "Publicidade" / "Advertisements"; altura reservada; ≥ 32 px + um bloco longe de botões
- Sem anúncio em: privacidade, aviso legal, contato, 404, /apoie, projetos com ads:false; máx. 2 no mobile
- Âncora/vinheta desligadas; mensagem EUA ativada; CMP Google para EEA/UK/CH

## Textos prontos
- Páginas institucionais: src/copy/*.md (canônico; pt/en)
- In-feed removido (A1); sem "sem rastreamento" na copy
