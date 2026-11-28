# Revisão UX / IHC / WCAG 2.2 AA — Thiago.dev Projects

**Revisor:** Prism (ux-reviewer) · **Data:** 2026-11-27 · **Base:** `main` (a6a9b87) + HTML servido em `http://127.0.0.1:4321` (build:fixtures)
**Método:** leitura de `src/` (layout, componentes, views, `global.css`, `src/scripts/modules/*`), `curl` das rotas pt/en, cálculo de contraste dos tokens nos 2 temas. Sem renderização visual: itens marcados **(verificar em 320 px)** pedem confirmação do qa-tester com Playwright.

## Resumo

| Severidade | Qtde |
|---|---|
| Blocker | 0 |
| Major | 6 |
| Minor | 13 |

Nenhum bloqueio de entrega. A base está sólida: skip link funcional, landmarks corretos, tabs ARIA completas (roving tabindex, setas, Home/End), menu com `aria-expanded`/`aria-controls` + Escape, toast `role="status"`, filtros com `<fieldset>/<legend>` e foco visível nos chips, `prefers-reduced-motion` global, alvos de 44 px nos botões/links principais, contraste de texto ≥ 4,5:1 em todos os pares dos dois temas. Cópia de doação sem linguagem de venda e com aviso claro de "sem contrapartida".

---

## Major

### M1. Banner de consentimento pode cobrir o elemento focado — WCAG 2.4.11 Focus Not Obscured (Minimum)
- `src/styles/global.css:239` (reserva só `padding-bottom` no `body`) e `:1463-1481` (`.consent` fixo no rodapé); `src/scripts/modules/consent.js:52-54`.
- Com o banner aberto, ao navegar por Tab o navegador rola o elemento focado para dentro da viewport, mas não desconta a área fixa: links/botões perto da borda inferior ficam inteiramente atrás do banner.
- **Correção:** definir a variável no `<html>` e usar `scroll-padding`:
  - `consent.js` → `document.documentElement.style.setProperty('--consent-h', …)` (e `removeProperty` no `close`).
  - `global.css` → `html { scroll-padding-bottom: calc(var(--consent-h, 0px) + var(--space-4)); }` e manter o `padding-bottom` lendo a mesma variável. No desktop (≥ 760 px) somar o `bottom: var(--space-4)` do banner ao valor reservado.

### M2. Foco se perde ao decidir no banner da primeira visita — WCAG 2.4.3 Focus Order
- `src/scripts/modules/consent.js:73-78` (`close`) + `:161` (`open(false)` não grava `opener`).
- Na primeira visita o usuário de teclado entra no banner (é o 2º item do DOM, após o skip link), clica Recusar/Aceitar, o banner recebe `hidden` e o foco cai no `<body>`; o próximo Tab recomeça do topo, sem contexto.
- **Correção:** em `close()`, se não houver `opener` e o foco estava dentro do banner, enviar o foco para `#main` (já tem `tabindex="-1"`): `if (!opener && banner.contains(document.activeElement)) document.getElementById('main')?.focus();` — fazer isso **antes** de `banner.hidden = true`.

### M3. Copy promete "sem rastreamento" mas o site usa AdSense com cookies — Nielsen #2 (correspondência com o mundo real) / confiança / risco LGPD
- `src/i18n/pt.ts:57` "Sem cadastro e sem rastreamento"; `src/i18n/en.ts:58` "No sign-up and no tracking".
- Após "Aceitar", o Google usa cookies e pode personalizar anúncios; a promessa da home contradiz o banner e a política de privacidade.
- **Correção:** pt "Sem cadastro. Anúncios só se você aceitar." · en "No sign-up. Ads only if you accept." (alinhar com monetization-compliance).

### M4. Botões do banner em 3 colunas estouram em 320 px e em zoom 200% — WCAG 1.4.10 Reflow **(verificar em 320 px)**
- `src/styles/global.css:1577-1586` (`grid-template-columns: repeat(3, minmax(0, 1fr))`, `padding-inline: 8px`).
- Em 320 px cada coluna tem ≈ 90 px; "Personalizar" em 14 px/700 + 16 px de padding passa disso e, por ser palavra única, não quebra: texto vaza/corta. Em zoom 200% num viewport de 640 px o efeito é o mesmo. Em pt também "Salvar escolhas" ocupa linha inteira (ok).
- **Correção:** `grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.5rem), 1fr));` — vira 1 coluna empilhada quando não cabe, mantendo o mesmo peso visual entre Recusar/Personalizar/Aceitar (decisão de design preservada).

### M5. Cabeçalho apertado em 320 px no idioma EN — WCAG 1.4.10 Reflow / alvos **(verificar em 320 px)**
- `src/components/SiteHeader.astro:51-70`; `src/styles/global.css:472-535` e `:187-191`.
- Largura útil em 320 px = 296 px. Marca "thiago.dev" (≈ 95 px) + gap 8 + pílula "🌐 Português" (≈ 100 px) + tema 44 + menu 44 + gaps ≈ 295 px: sem folga; com fonte de fallback (swap) ou zoom de texto, gera rolagem horizontal ou sobreposição.
- **Correção (escolher uma):** (a) abaixo de 360 px mostrar só o ícone do globo com o texto em `.sr-only` (o nome acessível continua "Português", com `lang="pt-BR"`); ou (b) mover o link de idioma para dentro do menu no mobile e no rodapé. Preferir (a): mantém o idioma a um toque.

### M6. Anel de foco cortado em contêineres com `overflow-x: auto` — WCAG 2.4.7 Focus Visible
- `.nav-list` `src/styles/global.css:564` (e na versão mobile em coluna, `:598-602`); `.tablist` `:1244`.
- `overflow-x: auto` força `overflow-y` a recortar também; o outline de 3 px com `outline-offset: 2px` dos links do menu e das abas Pix/PayPal fica cortado em cima/embaixo (e à esquerda no primeiro item, já que o padding lateral é 0).
- **Correção:** em `.nav-list a` e `.tab`, `outline-offset: -3px` no `:focus-visible`; ou dar `padding: 5px` ao contêiner. Na `.nav-list` mobile (coluna), trocar `overflow-x: auto` por `visible`, já que não há rolagem horizontal ali.

---

## Minor

### m1. Toast: mensagem repetida não é reanunciada e texto antigo fica no DOM
- `src/scripts/modules/copy.js:8-16`.
- Copiar a chave duas vezes grava o mesmo texto: vários leitores de tela não reanunciam. Depois de 4 s o toast só fica com `opacity: 0`, e o texto "Chave Pix copiada!" continua lido no modo virtual.
- **Correção:** `toast.textContent = ''` e definir a mensagem num `setTimeout(…, 50)`; no timer de saída, limpar também `textContent`.

### m2. Contador de resultados é anunciado ao carregar a página
- `src/views/ProjectsView.astro:91` + `src/scripts/modules/filter.js:91` (`apply(false)` escreve no `role="status"`).
- Leitores anunciam "N projetos encontrados" no carregamento, competindo com o título da página.
- **Correção:** renderizar o texto inicial no servidor (`resultsMany` com `projects.length`) e no JS só atualizar o status quando `updateUrl === true` ou quando a URL trouxer filtros.

### m3. Hierarquia de títulos na página de projeto
- `src/views/ProjectView.astro:68` (h2 "Detalhes") seguido de `:115` (corpo Markdown começa em h3, p.ex. "Recursos" na demo).
- O h3 do corpo fica semanticamente "dentro" de "Detalhes".
- **Correção:** antes do `.prose`, um `<h2 class="sr-only">` "Sobre o projeto" / "About this project" (novas chaves em `src/i18n/{pt,en}.ts`), ou colocar `.project-main` antes de `.project-facts` no DOM (a grade já reposiciona no desktop).

### m4. `aria-labelledby` em `<code>` é ignorado
- `src/views/SupportView.astro:69` e `:86`.
- `<code>` tem papel genérico; nomear é proibido pela ARIA 1.2 e é descartado. Sem dano, mas engana a manutenção.
- **Correção:** remover o atributo; para os botões, `aria-describedby="pix-key-label"` / `"pix-code-label"` se quiser contexto extra.

### m5. Link do PayPal abre em nova aba sem aviso no próprio link
- `src/views/SupportView.astro:112` (`target="_blank"`); aviso só no parágrafo anterior (`pt.ts:111`).
- Inconsistente com os demais links externos (mesma aba). Quem chega ao link por Tab/lista de links não ouve o aviso.
- **Correção:** remover `target="_blank"` (consistência) e ajustar a copy para "Abre o site do PayPal…"; ou manter e incluir `<span class="sr-only">(abre em nova aba)</span>` / "(opens in a new tab)".

### m6. Switch de anúncios com 32 px de altura
- `src/styles/global.css:1546-1557`.
- Atende 2.5.8 (24 px) e o `<label>` também ativa, mas fica abaixo da regra do projeto (≥ 44 px).
- **Correção:** `margin: 6px 0` → envolver/estender área com `padding` ou `::after` de 44 px; ou altura 44 px com trilho visual de 32 px via `background-clip`.

### m7. Toast pode cobrir o botão "Copiar" focado no mobile
- `src/styles/global.css:1361-1366` (fixo, centralizado embaixo).
- Some em 4 s e não é interativo, mas pode esconder o botão que acabou de receber foco se ele estiver na base da tela.
- **Correção:** no mobile, posicionar o toast no topo (`top: var(--space-4)`) ou garantir `scroll-padding-bottom` como em M1.

### m8. Menu mobile não fecha ao clicar fora
- `src/scripts/modules/menu.js:15-27`.
- Escape funciona; clique fora não. Nielsen #3 (controle do usuário).
- **Correção:** `document.addEventListener('click', e => { if (open && !button.contains(e.target) && !list.contains(e.target)) set(false); })`.

### m9. Anúncio "top" entre o título e a busca em /projetos
- `src/views/ProjectsView.astro:39`.
- No mobile o usuário rola ~140 px de anúncio antes da tarefa principal (buscar). Nielsen #8 (foco no essencial).
- **Correção:** mover o `AdSlot top` para depois do `.results-count` (antes da lista). Continua longe de Baixar/GitHub (o card começa pelo título). Validar com monetization-compliance.

### m10. Termos inconsistentes: "Tags" × "Assunto"
- `src/i18n/pt.ts:88` "Tags" (card/detalhe) × `:75` "Assunto" (filtro); `en.ts:89` "Tags" × `:76` "Topic".
- **Correção:** usar um termo só: pt "Assuntos" / en "Topics" nos dois lugares.

### m11. Nome do autor grafado de dois jeitos
- `src/i18n/pt.ts:53` e `src/i18n/en.ts:54` "Thiago Araujo" × "Araújo" em `:4`/`:5` e no QR do Pix.
- **Correção:** "Thiago Araújo" em todos.

### m12. Texto do banner com referente ambíguo
- `src/i18n/pt.ts:34`, `src/i18n/en.ts:35` — "anúncios, que usa cookies e pode personalizá-los".
- **Correção:** pt "Usamos o Google AdSense para exibir anúncios. Ele usa cookies e pode personalizar os anúncios. Se você recusar, o site funciona igual, só que sem anúncios." · en "We use Google AdSense to show ads. It uses cookies and may personalize the ads. If you decline, the site works the same, just without ads."

### m13. Descrição EN da categoria "Necessary" lida como ordem
- `src/i18n/en.ts:42` "Remember your theme and your choice about ads…".
- **Correção:** "Stores your theme and your ad choice, only in your browser." (pt `:41` já está no indicativo).

---

## Contraste dos tokens (calculado)

Texto: todos os pares ≥ 4,5:1 nos dois temas.

| Par | Claro | Escuro | Req. |
|---|---|---|---|
| `--text` / `--bg` | 13,62 | 15,16 | 4,5 |
| `--muted` / `--bg` | 6,25 | 8,08 | 4,5 |
| `--muted` / `--tint` (status arquivado, abas) | 5,82 | 6,14 | 4,5 |
| `--primary` / `--bg` (links) | 5,88 | 9,93 | 4,5 |
| `--on-primary` / `--primary` (Baixar) | 6,47 | 9,93 | 4,5 |
| `--on-accent` / `--accent` (Apoiar/PayPal) | 7,68 | 8,32 | 4,5 |
| `--accent` / `--surface` (nav "Apoie") | 7,68 | 7,33 | 4,5 |
| `--success` / `--tint` (status ativo) | 5,31 | 8,56 | 4,5 |
| `--warning` / `--tint` (status beta) | 5,35 | 8,03 | 4,5 |
| `--danger` / `--surface-2` (toast de erro) | 6,21 | 5,88 | 4,5 |
| `--on-inverse` / `--inverse` (skip link, toast, chip marcado) | 15,00 | 15,16 | 4,5 |
| `--border` / `--surface` (campo, chips de filtro, switch) | 3,96 | 3,63 | 3,0 |
| `--border` / `--surface-2` | 3,76 | 3,12 | 3,0 |
| `--focus` / `--bg` (anel) | 5,27 | 8,63 | 3,0 |
| `--focus` / `--surface` | 5,80 | 7,60 | 3,0 |

Observação: `--focus` contra `--primary`/`--accent` é ≈ 1,1–1,3, mas o `outline-offset: 2px` deixa o anel sobre o fundo da página, então passa. Não reduzir o offset nesses botões (atenção ao aplicar M6: o offset negativo vale só para `.nav-list a` e `.tab`, que têm fundo `--bg`/`--tint`). `--border-soft` (1,3:1) é usado só em contornos decorativos de cards, fora do 1.4.11.

## Teclado (resumo)

| Componente | Tab | Enter/Espaço | Esc | Setas |
|---|---|---|---|---|
| Skip link | 1º item, visível no foco | vai para `#main` | — | — |
| Banner de consentimento | 2º no DOM (visual embaixo) | ok | — (não modal, aceitável) | — |
| Menu mobile | ok | abre/fecha | fecha e devolve foco ✓ | — |
| Tema | ok, `aria-pressed` | alterna | — | — |
| Filtros | busca → limpar → chips | marca/desmarca, URL atualizada | — | — |
| Abas Pix/PayPal | só a aba ativa (roving) ✓ | ativa | — | ←/→/Home/End ✓ |
| Copiar | ok | copia + toast | — | — |

## Fora do escopo / a confirmar
- Renderização real em 320/375 px nos 2 idiomas e 2 temas (M4, M5) e zoom de texto 200% → qa-tester (Playwright + axe).
- Teste com NVDA/TalkBack para M1, M2, m1, m2.
