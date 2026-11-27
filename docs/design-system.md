# Design system: Thiago.dev Projects

Fonte única de verdade para cores, tipografia, espaçamento, forma e componentes.
Os tokens daqui serão implementados em `src/styles/global.css` (Tailwind v4, `@theme`).
Nenhuma cor, tamanho ou sombra solta no código: se faltar um token, adicione-o aqui primeiro.

**Direção escolhida (nov 2026):** mistura das propostas em `docs/design/directions.html`.

| Eixo | Origem | Resumo |
|---|---|---|
| Paleta | B "Quintal" | Verde mata como `primary`; roxo açaí como `accent`, reservado a apoio |
| Tipografia | A "Bancada" | Bricolage Grotesque (títulos) + Atkinson Hyperlegible Next (texto), base 16 px × 1,25 |
| Densidade | A "Bancada" | Grade de 4 px, cards compactos, alvos ≥ 44 × 44 px |
| Forma | Intermediária | Raios 6 / 10 / pílula; uma sombra leve tingida |
| Assinatura | B "Quintal" | Roxo só para apoiar (Pix, PayPal, página Apoiar) |

---

## 1. Princípios

1. **Baixar é verde, apoiar é roxo, anúncio é neutro.** Cada intenção tem uma cor e nunca empresta a do outro.
2. **Cor nunca é o único sinal.** Status, estado ativo e erros têm texto e/ou ícone.
3. **Compacto, não apertado.** Densidade de catálogo, mas todo alvo de toque tem ≥ 44 × 44 px.
4. **Sem decoração gratuita.** Uma sombra, um nível de elevação extra, nada de gradientes.
5. **Mobile-first desde 320 px.** Componentes são desenhados primeiro na largura mínima.

---

## 2. Cores

### 2.1 Tokens

Valores aprovados da direção B, com dois ajustes descritos em 2.3.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `bg` | `#F2F5EE` | `#121A15` | Fundo da página |
| `surface` | `#FFFFFF` | `#1B2620` | Cards, header, painéis |
| `surface-2` | `#F7FAF5` | `#24322A` | Elevado: banner de consentimento, menu aberto |
| `tint` | `#E4EFE3` | `#22322A` | Fundos suaves: pílula de status, item de nav ativo, área do anúncio |
| `text` | `#1B2A21` | `#E8EFE9` | Texto principal |
| `muted` | `#4E5E53` | `#A3B3A8` | Texto secundário, metadados, rótulo "Publicidade" |
| `primary` | `#1E6B45` | `#7FD3A4` | Ação principal (Baixar), links, tab ativa |
| `primary-hover` | `#17573A` | `#9BE0BA` | Hover/active do primary |
| `on-primary` | `#FFFFFF` | `#121A15` | Texto sobre `primary` |
| `accent` | `#8E2C6E` | `#E79AC8` | **Só apoio:** Pix, PayPal, link "Apoiar" |
| `accent-hover` | `#74235A` | `#F0B5D8` | Hover/active do accent |
| `on-accent` | `#FFFFFF` | `#121A15` | Texto sobre `accent` |
| `border` | `#738479` | `#6A7F71` | Bordas de controles (botão secundário, chips de plataforma, seletor) |
| `border-soft` | `#DCE4D8` | `#2C3A31` | Divisórias decorativas, contorno de card |
| `focus` | `#2F5FCB` | `#8FB5FF` | Anel de foco |
| `success` | `#2B6E12` | `#9BE07A` | Status "Estável", confirmação de cópia |
| `warning` | `#8A5300` | `#F2C14E` | Status "Beta" |
| `danger` | `#B3261E` | `#FF8A80` | Erro (falha ao copiar) |
| `inverse` | `#1B2A21` | `#E8EFE9` | Fundo do toast |
| `on-inverse` | `#FFFFFF` | `#121A15` | Texto do toast |

Sombra (token `shadow-1`, a única):

- Claro: `0 1px 2px rgb(27 42 33 / 0.06), 0 6px 16px -8px rgb(30 107 69 / 0.28)`
- Escuro: `0 1px 2px rgb(0 0 0 / 0.4), 0 8px 20px -10px rgb(0 0 0 / 0.7)`

### 2.2 Contraste (WCAG 2.2 AA)

Calculado com a fórmula de luminância relativa da WCAG. Mínimos: texto 4,5:1; componentes de UI e foco 3:1.

| Par | Claro | Escuro | Mínimo |
|---|---|---|---|
| text / bg | 13,62 | 15,16 | 4,5 |
| text / surface | 15,00 | 13,35 | 4,5 |
| text / surface-2 | 14,25 | 11,47 | 4,5 |
| text / tint | 12,68 | 11,53 | 4,5 |
| muted / bg | 6,25 | 8,08 | 4,5 |
| muted / surface | 6,89 | 7,12 | 4,5 |
| muted / surface-2 | 6,54 | 6,12 | 4,5 |
| muted / tint | 5,82 | 6,14 | 4,5 |
| primary / bg | 5,88 | 9,93 | 4,5 |
| primary / surface | 6,47 | 8,74 | 4,5 |
| primary / tint | 5,47 | 7,55 | 4,5 |
| on-primary / primary | 6,47 | 9,93 | 4,5 |
| on-primary / primary-hover | 8,53 | 11,62 | 4,5 |
| accent / bg | 6,97 | 8,32 | 4,5 |
| accent / surface | 7,68 | 7,33 | 4,5 |
| on-accent / accent | 7,68 | 8,32 | 4,5 |
| on-accent / accent-hover | 9,86 | 10,39 | 4,5 |
| success / surface | 6,28 | 9,92 | 4,5 |
| success / tint | 5,31 | 8,56 | 4,5 |
| warning / surface | 6,33 | 9,31 | 4,5 |
| warning / tint | 5,35 | 8,03 | 4,5 |
| danger / surface | 6,54 | 6,84 | 4,5 |
| danger / surface-2 | 6,21 | 5,88 | 4,5 |
| border / bg | 3,59 | 4,13 | 3,0 |
| border / surface | 3,96 | 3,63 | 3,0 |
| border / surface-2 | 3,76 | 3,12 | 3,0 |
| border / tint | 3,35 | 3,14 | 3,0 |
| focus / bg | 5,27 | 8,63 | 3,0 |
| focus / surface | 5,80 | 7,60 | 3,0 |
| focus / surface-2 | 5,51 | 6,53 | 3,0 |
| focus / tint | 4,90 | 6,56 | 3,0 |
| on-inverse / inverse | 15,00 | 15,16 | 4,5 |

`border-soft` e `tint` são decorativos e não delimitam controles sozinhos, por isso não têm exigência.

**Foco sobre botões cheios:** `focus` contra `primary`/`accent` dá só 1,0–1,3. Por isso o anel usa sempre `outline-offset: 2px`: ele fica sobre `bg`/`surface`, onde passa com folga.

### 2.3 Ajustes em relação à proposta B

- **`border` escurecida** (claro `#7F8F84` para `#738479`, escuro `#5E7265` para `#6A7F71`). Com os novos fundos `tint` e `surface-2`, a borda antiga caía para 2,6–2,9:1. Agora passa 3:1 em todos os fundos.
- **Tokens novos** para os componentes pedidos: `surface-2`, `primary-hover`, `accent-hover`, `warning`, `danger`, `inverse`, `on-inverse`. Todos com contraste na tabela acima.

### 2.4 Regras de uso

- `accent` aparece **somente** em: botão de apoio, link "Apoiar" do header, página Apoiar, blocos Pix/PayPal. Nunca em Baixar, tags, status ou anúncios.
- `primary` e `success` são ambos verdes. Status sempre leva ícone e palavra ("Estável").
- Links em texto corrido: `primary` + sublinhado. Sublinhado não é removido no hover.
- `accent` amarelo, gradientes e cores fora desta tabela não existem.

---

## 3. Tipografia

### 3.1 Famílias

| Papel | Família | Eixo | Fallback |
|---|---|---|---|
| Títulos, logotipo, botões de destaque | **Bricolage Grotesque** Variable | `wght` 200–800 | `"Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif` |
| Texto, UI, metadados | **Atkinson Hyperlegible Next** Variable | `wght` 200–800, normal + itálico | `"Segoe UI", system-ui, sans-serif` |

Atkinson foi feita para baixa visão e diferencia 0/O e l/1/I, o que ajuda em versões e nomes de arquivo.
Não há fonte mono própria: blocos de código usam `ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, monospace`.

### 3.2 Escala (base 16 px, razão 1,25)

| Token | rem | px | Uso | Família / peso | Altura de linha |
|---|---|---|---|---|---|
| `text-xs` | 0.8125 | 13 | Rótulo "Publicidade", chips | Atkinson 400 | 1.4 |
| `text-sm` | 0.875 | 14 | Metadados, status, dt | Atkinson 400/700 | 1.45 |
| `text-base` | 1 | 16 | Corpo, botões | Atkinson 400 / 700 | 1.5 |
| `text-md` | 1.25 | 20 | Subtítulos, logotipo | Bricolage 700 | 1.25 |
| `text-lg` | 1.5625 | 25 | Título do card | Bricolage 700 | 1.15 |
| `text-xl` | 1.953 | 31 | H2 de página | Bricolage 700 | 1.15 |
| `text-2xl` | clamp(1.953rem, 1.6rem + 1.6vw, 2.441rem) | 31–39 | H1 | Bricolage 800 | 1.1 |

- Títulos: `letter-spacing: -0.015em`. Texto: tracking normal.
- Medida máxima do texto corrido: `max-width: 68ch`.
- Sem caixa alta em rótulos. Sem itálico em títulos.

### 3.3 Arquivos (self-hosted)

**Opção escolhida:** arquivos woff2 copiados uma vez dos pacotes Fontsource oficiais, com checksum, em `public/fonts/`. **Sem** dependência npm nova (o projeto pede poucas dependências, e a fonte é um asset estático que não precisa de atualização automática).

Origem: `npm pack` de `@fontsource-variable/bricolage-grotesque@5.3.0` e `@fontsource-variable/atkinson-hyperlegible-next@5.3.0` (licença `OFL-1.1`).
Integridade dos tarballs (registro npm):

- bricolage-grotesque 5.3.0: `sha512-TLi9Q4hJjS2UvoTMRSS2nHu6c4R56lAw60NR9QYtVRCHn0XtsFpiEhNffZ8Glsoxu6wEEwLKBP8lb94J52PNBA==`
- atkinson-hyperlegible-next 5.3.0: `sha512-UnLzNUy1RWoLDfydAatP4NaRm99X/WbQEph7q/PymJnCFIOOwKOx3pBmp5ys8trO0dM+CKGuJgeZP9fAR4mQpA==`

SHA-256 de cada woff2 em `public/fonts/SHA256SUMS` (conferir com `cd public/fonts && sha256sum -c SHA256SUMS`). Licenças em `public/fonts/OFL-*.txt`.

| Arquivo | Subset | Bytes |
|---|---|---|
| `bricolage-grotesque-latin-wght-normal.woff2` | latin | 41 344 |
| `bricolage-grotesque-latin-ext-wght-normal.woff2` | latin-ext | 18 668 |
| `atkinson-hyperlegible-next-latin-wght-normal.woff2` | latin | 33 996 |
| `atkinson-hyperlegible-next-latin-ext-wght-normal.woff2` | latin-ext | 19 092 |
| `atkinson-hyperlegible-next-latin-wght-italic.woff2` | latin | 37 644 |
| `atkinson-hyperlegible-next-latin-ext-wght-italic.woff2` | latin-ext | 20 132 |
| **Total no repositório** | | **170 876 (≈ 167 KB)** |

**Peso real por página:** o navegador só baixa o subset cujo `unicode-range` aparece no texto. Acentos do português (á, ç, ã, õ…) estão em U+00C0–00FF, dentro do subset **latin**. Página típica em pt-BR ou en: Bricolage latin + Atkinson latin = **75 340 bytes (≈ 74 KB)**. Itálico (+37 KB) só se a página tiver `<em>`. latin-ext só com caracteres como ő, ł, ş.

Usamos só o eixo `wght` da Bricolage (o arquivo com `opsz` tem 77 KB e o completo 132 KB, sem ganho visível nesta escala).

```css
@font-face {
  font-family: "Bricolage Grotesque";
  font-style: normal;
  font-display: swap;
  font-weight: 200 800;
  src: url(/fonts/bricolage-grotesque-latin-wght-normal.woff2) format("woff2-variations");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: "Bricolage Grotesque";
  font-style: normal;
  font-display: swap;
  font-weight: 200 800;
  src: url(/fonts/bricolage-grotesque-latin-ext-wght-normal.woff2) format("woff2-variations");
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
/* Atkinson Hyperlegible Next: mesmo padrão, font-weight 200 800,
   font-style normal e italic, arquivos latin e latin-ext correspondentes. */
```

Preload só dos dois arquivos latin normal (`<link rel="preload" as="font" type="font/woff2" crossorigin>`). `font-display: swap` com fallback do sistema; ajustar `size-adjust` no fallback se o Lighthouse acusar CLS.

---

## 4. Espaçamento, raios, sombra, movimento

### 4.1 Espaçamento (grade de 4 px)

| Token | px | Uso típico |
|---|---|---|
| `space-1` | 4 | Entre ícone e texto |
| `space-2` | 8 | Entre chips, entre botões |
| `space-3` | 12 | Gap interno do card |
| `space-4` | 16 | Padding do card e da página no mobile |
| `space-5` | 24 | Padding do card no desktop, gap entre cards |
| `space-6` | 32 | Padding da página no desktop, entre seções |
| `space-7` | 48 | Entre blocos grandes (lista de projetos e rodapé) |

### 4.2 Raios

| Token | Valor | Uso |
|---|---|---|
| `radius-ctl` | 6 px | Botões, campos, tabs, toast, área do anúncio |
| `radius-card` | 10 px | Cards, banner de consentimento |
| `radius-pill` | 9999 px | **Só** chips e seletor de idioma |

### 4.3 Elevação

| Nível | Tratamento | Uso |
|---|---|---|
| 0 | Sem sombra, `border-soft` 1 px | Card no fundo `bg` |
| 1 | `shadow-1` + `surface` | Card (padrão), header fixo ao rolar |
| 2 | `shadow-1` + `surface-2` + borda `border-soft` | Banner de consentimento, toast |

Sem "borda prateleira" e sem segunda sombra.

### 4.4 Movimento

| Token | Valor |
|---|---|
| `duration-fast` | 120 ms (hover, foco) |
| `duration-base` | 200 ms (toast, banner entrando) |
| `ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |

Com `prefers-reduced-motion: reduce`, durações viram 0 ms. Nada se move sem ação do usuário.

### 4.5 Breakpoints

`sm` 480 px · `md` 720 px · `lg` 1024 px · conteúdo máximo 1120 px. Tudo funciona em 320 px.

---

## 5. Foco e alvos

- Anel: `outline: 3px solid var(--focus); outline-offset: 2px;` via `:focus-visible`, em todo elemento interativo. Nunca `outline: none` sem substituto.
- Alvo mínimo 44 × 44 px (botões, links da nav, toggle, chips clicáveis, tabs). Chips **não clicáveis** podem ser menores.
- Pular para o conteúdo: primeiro link da página, visível ao receber foco.

---

## 6. Componentes

Cada componente só usa os tokens acima. Estados não listados herdam o padrão.

### 6.1 Header

Estrutura: `<header>` com logotipo-texto, `<nav aria-label="Principal">`, seletor de idioma e toggle de tema.

| Parte | Especificação |
|---|---|
| Fundo | `surface`, borda inferior `border-soft` 1 px |
| Logotipo | "thiago.dev" em Bricolage 700 `text-md`, ".dev" em `primary`; sufixo "projetos"/"projects" em `muted` 400, oculto abaixo de 480 px. Link para `/` ou `/en/` |
| Nav | Projetos, Sobre, Apoiar. Item atual: `aria-current="page"`, fundo `tint`, texto `text` 700. "Apoiar" usa `accent` no texto |
| Layout < 720 px | Linha 1: logotipo + ferramentas. Linha 2: nav com rolagem horizontal se não couber |
| Layout ≥ 720 px | Uma linha: logotipo, nav, ferramentas à direita |
| Altura | 60 px desktop; 2 × 52 px mobile |

**Seletor de idioma:** `<nav aria-label="Idioma">` com dois links "PT" e "EN" (com `lang` e `hreflang`), fundo `tint`, raio pílula, cada link 44 × 44 px. Atual: `aria-current="true"`, fundo `inverse`, texto `on-inverse`. Leva à página espelho, não à home.

**Toggle de tema:** `<button type="button">` 44 × 44, ícone 20 px, borda `border`, raio `radius-ctl`. `aria-label` descreve a ação ("Usar tema escuro" / "Use dark theme") e muda com o estado. Script externo em `src/scripts/`; tema inicial pelo bootstrap inline com hash.

### 6.2 Card de projeto

```
┌───────────────────────────────────┐
│ Título (link para a página)       │
│ [✓ Estável] v2.3.1 · 12 nov 2026  │
│ Resumo em 1–2 frases              │
│ Funciona em  [Windows][macOS]     │
│ Assuntos     (arquivos)(cli)      │
│ ─────────────────────────────────  │
│ [  Baixar 4,2 MB ] [ GitHub ]     │
└───────────────────────────────────┘
```

| Parte | Especificação |
|---|---|
| Container | `<article>`, `surface`, `radius-card`, `shadow-1`, borda `border-soft` 1 px, padding `space-4` (≥ 720 px: `space-5`), gap `space-3` |
| Título | `<h2>`/`<h3>` conforme a página, Bricolage 700 `text-lg`, link em `text` (sublinha no hover) |
| Status | Pílula de status (6.5) + versão e data em `muted` `text-sm` |
| Resumo | `text-base`, máx. 3 linhas no card (`line-clamp: 3`) |
| Metadados | `<dl>`; `dt` em `muted` `text-sm`; `dd` com chips |
| Ações | Separadas por linha `border-soft`; Baixar (primary) + GitHub (secondary). Mobile: lado a lado se couber, senão empilhados, largura total |
| Desktop ≥ 720 px | Duas colunas: título/status/resumo à esquerda, metadados à direita (300 px), ações embaixo |

O card inteiro **não** é um link (há dois botões dentro). Somente o título leva à página do projeto.

### 6.3 Botões

| Variante | Fundo | Texto | Borda | Uso |
|---|---|---|---|---|
| `primary` | `primary` | `on-primary` | nenhuma | Baixar (uma por card/página) |
| `secondary` | transparente | `text` | `border` 1 px | GitHub, ações neutras |
| `support` | `accent` | `on-accent` | nenhuma | **Só** Pix, PayPal, "Apoiar o projeto" |

| Estado | Comportamento |
|---|---|
| Hover | primary e support: `*-hover`; secondary: fundo `tint` |
| Active | Igual ao hover, sem deslocamento |
| Focus | Anel padrão (seção 5) |
| Disabled | Evitar. Se inevitável: `opacity: 0.5`, `aria-disabled="true"`, texto explicando o motivo ao lado |

Tamanho: altura mínima 44 px, padding horizontal `space-4`, Atkinson 700 `text-base`, raio `radius-ctl`, gap `space-2` para ícone. Detalhe opcional dentro do botão (tamanho do arquivo) em 400 `text-xs`.

Rótulos: verbo + objeto. "Baixar" / "Download", "Ver no GitHub" / "View on GitHub", "Copiar chave Pix" / "Copy Pix key", "Doar com PayPal" / "Donate with PayPal". Links externos com `rel="noopener noreferrer"` e indicação visual de que saem do site (ícone 16 px + texto acessível "abre em outro site").

### 6.4 Chips

| Tipo | Visual | Uso |
|---|---|---|
| Plataforma | Borda `border` 1 px, texto `text` 700 `text-xs`, raio pílula, ícone opcional 14 px | Windows, macOS, Linux, Web, Android |
| Tag | Borda `border-soft`, texto `text` 400 `text-xs`, raio pílula | Assuntos |
| Tag clicável (filtro) | Como tag, mas altura 44 px; selecionado: fundo `inverse`, texto `on-inverse`, `aria-pressed="true"` | Lista filtrada |

Padding `2px 10px` (não clicável). Gap `space-2`. Chips não usam `primary` nem `accent`.

### 6.5 Status

Pílula: fundo `tint`, raio pílula, `text-sm` 700, ícone 14 px + palavra.

| Status | Cor do texto/ícone | Ícone | pt / en |
|---|---|---|---|
| Estável | `success` | check | Estável / Stable |
| Beta | `warning` | triângulo | Beta / Beta |
| Arquivado | `muted` | caixa | Arquivado / Archived |

### 6.6 AdSlot

Único caminho para anúncios (`<AdSlot>`). Só renderiza o anúncio real após consentimento; antes disso e em `npm run dev` mostra o placeholder com a mesma altura.

| Parte | Especificação |
|---|---|
| Container | `<aside aria-label="Publicidade">` (en: `aria-label="Advertisements"`), borda tracejada `border` 1 px, `radius-card`, padding `space-2 space-3 space-3` |
| Rótulo | Texto visível "Publicidade" / "Advertisements", `muted` `text-xs`, acima do anúncio |
| Área | Fundo `tint`, `radius-ctl`, **altura reservada por posição** (tabela abaixo; o rótulo fica fora dela). `overflow: hidden`. (Ledger) |
| Distância | Nunca adjacente a Baixar/GitHub/Pix/PayPal: no mínimo `space-6` (32 px) e um elemento de conteúdo entre eles. Nunca dentro de um card de projeto |
| Proibido | Imitar card de projeto ou botão; usar `primary`/`accent`; texto "Baixar" perto; `position: sticky`/`fixed`; cobrir conteúdo |

**Alturas reservadas por posição (Ledger).** `min-height` no contêiner e tamanho fixo no `<ins>` com `data-full-width-responsive="false"`, para o anúncio nunca passar da altura reservada (sem CLS):

| Posição | < 720 px | ≥ 720 px | Tamanho-alvo |
|---|---|---|---|
| Topo (abaixo do header, antes do conteúdo) | 100 px | 90 px | 320×100 / 728×90 |
| Entre cards da listagem (no máx. 1 a cada 6 cards) | 250 px | 250 px | 300×250 |
| Lateral (só ≥ 1024 px, não sticky) | não renderiza | 600 px | 300×600 |
| Antes do footer (longe de Pix/PayPal/GitHub do footer) | 100 px | 90 px | 320×100 / 728×90 |

**Estados (Ledger):**

| Estado | Comportamento |
|---|---|
| Sem decisão / `npm run dev` | Placeholder neutro com a mesma altura: só o rótulo e fundo `tint`. Sem link, sem CTA, sem doação |
| Recusou | `<html data-ads="off">` (setado pelo bootstrap antes do primeiro paint) e `.ad-slot { display: none }`. Nenhum script do Google |
| Aceitou, `data-ad-status="unfilled"` | **Não** usar `display: none` no contêiner (gera CLS). Ocultar só o `<ins>` e manter a altura com o placeholder |
| `PUBLIC_ADS_ENABLED=false` | O build não renderiza slots |

**Limites (Ledger):** no máx. 2 slots por página no mobile. Sem slot em privacidade, aviso legal, 404 e páginas sem conteúdo próprio. Anúncios automáticos (âncora, vinheta e demais formatos automáticos) **desligados** no painel AdSense (decisão do dono). Rótulos aceitos pela política: "Publicidade" e "Advertisements" (não "Advertisement", "Links úteis" ou "Recursos"). Fontes: posição de anúncios, https://support.google.com/adsense/answer/1346295?hl=pt-BR · rótulos, https://support.google.com/adsense/answer/3394713?hl=pt-BR · `data-ad-status`, https://support.google.com/adsense/answer/10762946?hl=en

### 6.7 Banner de consentimento

Aparece em todos os países, fixo no rodapé, sem bloquear a página. **Nenhum script do Google e nenhum anúncio até "Aceitar"** (nem anúncio não personalizado). (Ledger)

**Quando aparece (Ledger):** sem registro de consentimento; registro com mais de **12 meses** (`consent.v1.ts`); ou versão da política diferente da atual (`consent.v1.policy`). Também ao clicar no link fixo do footer "Preferências de privacidade" / "Privacy preferences", presente em todas as páginas (revogação tão fácil quanto consentir, LGPD art. 8º, §5º).

| Parte | Especificação |
|---|---|
| Container | `<section role="region" aria-labelledby="...">`, `surface-2`, borda `border-soft`, `radius-card` (cantos inferiores 0 no mobile), `shadow-1`, padding `space-4`, max-width 720 px centralizado. Oculto no HTML; o script o mostra (sem JS: sem banner e sem anúncio). (Ledger) |
| Título | Atkinson 700 `text-base`: "Cookies e anúncios" / "Cookies and ads" |
| Texto | `text-sm`, 2 frases no máximo, link "Política de privacidade" em `primary` sublinhado. Precisa nomear o Google AdSense e a finalidade, e dizer que recusar não muda o site. (Ledger) Sugestão: "Usamos o Google AdSense para exibir anúncios, que usa cookies e pode personalizá-los. Se recusar, o site funciona igual, sem anúncios." / "We use Google AdSense to show ads, which uses cookies and may personalize them. If you decline, the site works the same, without ads." |
| Ações | **Três** botões de **mesmo tamanho, cor e peso** (todos `secondary`, ≥ 44 × 44 px): "Recusar" / "Decline", "Personalizar" / "Customize", "Aceitar" / "Accept". Mesma ordem nos dois idiomas. Nada de aceite destacado, recusa em link ou opção de gerenciar escondida (Guia ANPD: rejeitar com o mesmo destaque do aceitar e opção de gerenciar já no 1º nível). (Ledger) |
| Personalizar (2º nível) | Expande no próprio banner. Categorias: **Necessários** (sempre ativos, sem controle: tema e registro de consentimento) e **Publicidade (Google AdSense)**, switch **desligado por padrão**. Botão "Salvar escolhas" / "Save choices", também `secondary`. Nada pré-marcado. (Ledger) |
| Fechar (X) | Evitar. Se existir, equivale a "Recusar". (Ledger) |
| Após escolher | Grava `localStorage['ads-consent']` (`on`/`off`) e `consent.v1` (`{v, ads, ts, policy}`). Aceitar carrega o AdSense; recusar não carrega nada. Revogar um aceite **recarrega a página** (script carregado não se descarrega). (Ledger) |
| Teclado | Entra na ordem de foco logo após o skip link; não prende o foco; Esc não fecha sem escolha |
| Movimento | Entra com fade de `duration-base`; sem movimento com reduced motion |
| Não cobrir | Enquanto visível, `padding-bottom` no `<body>` igual à altura do banner, para o fim da página continuar alcançável. (Ledger) |

**Camadas do Google após "Aceitar" (Ledger):** no EEA/UK/CH o Google mostra a mensagem TCF da CMP certificada (Privacidade e mensagens). Nos estados dos EUA com lei de privacidade, mostra a mensagem de opt-out (**ativada**, decisão do dono). Essas mensagens são do Google e não seguem este design system. No EEA/UK/CH, o painel "Preferências de privacidade" oferece também "Alterar consentimento de anúncios (Google)", que chama `googlefc.showRevocationMessage()` só se o script já carregou.

Fontes: LGPD arts. 5º XII, 8º e 9º, https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm · Guia orientativo ANPD "Cookies e proteção de dados pessoais" (out/2022), https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais · Exigência de CMP certificada, https://support.google.com/adsense/answer/13554116?hl=en. Detalhes em `docs/adsense-research.md`.

### 6.8 Tabs

Usadas na página de projeto (ex.: Windows / macOS / Linux nas instruções de instalação).

| Parte | Especificação |
|---|---|
| Sem JS | Renderiza como seções empilhadas com `<h3>` (conteúdo todo acessível) |
| Com script | `role="tablist"` / `tab` / `tabpanel`, setas esquerda/direita movem, Home/End, ativação automática |
| Tab | Altura 44 px, padding `0 space-4`, `text` 700 `text-sm`; ativa: borda inferior 3 px `primary` + `aria-selected="true"`; inativa: `muted`, hover `text` |
| Lista | Borda inferior `border-soft`, rolagem horizontal no mobile |
| Painel | Padding-top `space-4`, foco programático vai para o painel só se o usuário ativar |

### 6.9 Toast de cópia

Confirma "Copiar chave Pix" e "Copiar comando".

| Parte | Especificação |
|---|---|
| Container | Fundo `inverse`, texto `on-inverse`, `radius-ctl`, `shadow-1`, padding `space-3 space-4`, `text-sm` 700, ícone 16 px |
| Posição | Fixo, centralizado acima do rodapé (mobile, 16 px das bordas); canto inferior direito no desktop. Nunca cobre o botão que o originou |
| Anúncio | Região `role="status"` (`aria-live="polite"`) já presente no DOM, vazia; o script troca o texto |
| Duração | 4 s, ou até o próximo clique; pausa com hover/foco |
| Sucesso | Ícone check: "Chave Pix copiada" / "Pix key copied". O botão também troca para "Copiado" por 2 s |
| Erro | Fundo `surface-2`, borda `danger` 1 px, texto `danger`: "Não foi possível copiar. Selecione a chave e copie manualmente." / "Couldn't copy. Select the key and copy it manually." A chave fica sempre visível e selecionável na página |

---

## 7. Regras de uso (checklist)

- [ ] Só tokens; nenhum hex, px de cor ou sombra solta em componentes.
- [ ] `accent` só em apoio; `primary` só em ação principal, links e estado ativo.
- [ ] Todo par novo de texto/fundo calculado e acrescentado à tabela 2.2 antes do merge.
- [ ] Alvos ≥ 44 × 44 px; foco visível com offset 2 px.
- [ ] Status e estados com texto ou ícone, não só cor.
- [ ] Anúncio só via `<AdSlot>`, rotulado, altura reservada, ≥ 32 px e um bloco de conteúdo longe de botões de ação.
- [ ] Testar em 320 px, 360 px, 768 px e 1280 px, nos dois temas e nos dois idiomas.
- [ ] `prefers-reduced-motion` desliga transições.
- [ ] Fontes: só os 6 woff2 de `public/fonts/`, conferidos por `SHA256SUMS`.
