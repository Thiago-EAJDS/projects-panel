# Revisão de compliance: anúncios, consentimento e política de privacidade

> Autor: Ledger (monetization-compliance) · Data: 2026-11-27 · Commit revisado: `a6a9b87` (main)
> Escopo: posição dos `<AdSlot>`, banner de consentimento (`ConsentBanner.astro` + `consent.js`), coerência entre a política publicada (`src/copy/privacy.md`) e o comportamento real.
> Método: leitura do código e consulta ao preview já rodando em `http://127.0.0.1:4321/` (build:fixtures, projeto demo, placeholders). Não rodei build, dev nem preview.
> Referências: `docs/design-system.md` §6.6/§6.7 · `docs/decisions.md` · Políticas de posição de anúncios (https://support.google.com/adsense/answer/1346295?hl=pt-BR) · Políticas do programa (https://support.google.com/adsense/answer/48182?hl=pt-BR) · Páginas linkadas pela mensagem de consentimento (https://support.google.com/adsense/answer/10961370) · LGPD arts. 8º e 9º (https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) · Guia de cookies da ANPD (https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf)

**Veredito:** o banner e o consentimento estão conformes. A política de privacidade foi ajustada para descrever o formato real. **Uma pendência alta** (in-feed colado aos botões Baixar/GitHub) só aparece quando houver mais de 6 projetos. Ela precisa ser corrigida antes disso e antes de pedir a revisão do AdSense.

Severidades: **Alta** = risco de violação de política do AdSense ou da LGPD · **Média** = desvio do design system ou risco de transparência · **Baixa** = melhoria · **Info** = registro.

---

## Achados

### A1 · Alta: anúncio in-feed colado aos botões Baixar/GitHub

- **Onde:** `src/components/ProjectList.astro:36` (slot) logo após `.card-actions` do 6º card (`src/components/ProjectList.astro:89-108`). Espaçamento: `src/styles/global.css:362` e `:1405` (32 px).
- **Problema:** o último elemento de cada card são os botões **Baixar** e **Repositório (GitHub)**. O in-feed vem logo depois do 6º card, a 32 px e **sem nenhum elemento de conteúdo entre eles**. No grid de 2 ou 3 colunas, a última linha inteira de botões fica encostada no anúncio. Isso contraria o design system §6.6 ("no mínimo 32 px **e** um elemento de conteúdo entre eles") e a regra interna de ≥ 150 px (`docs/adsense-research.md` §3.1). Também conflita com a política do Google, que proíbe anúncios perto de botões de download por causa de cliques acidentais (vale mesmo sem intenção).
- **Hoje:** está inativo porque o slot só aparece com mais de 6 projetos, e só há o demo.
- **Sugestão (Blueprint):** escolher uma opção:
  - (a) remover o in-feed. O topo de `/projetos` já monetiza a página. É a opção mais segura.
  - (b) manter o in-feed com ≥ 150 px de separação acima do slot e um bloco de texto entre a lista e o anúncio. Exemplo: um `<h2>` "Mais projetos" **antes** do anúncio, mais margem extra.

### A2 · Média: filtro de projetos não considera o anúncio in-feed

- **Onde:** `src/scripts/modules/filter.js:31-40`. O script só oculta `[data-project]`; o `.ad-wrap-infeed` continua visível.
- **Problema:** com filtro ativo, o in-feed pode ficar:
  - colado aos botões do último card visível, sem nada abaixo e com o footer (link GitHub) em seguida;
  - logo abaixo dos filtros e da contagem de resultados, antes de qualquer card;
  - numa tela "Nenhum projeto encontrado", ou seja, anúncio em tela sem conteúdo.
- **Sugestão:** se o A1 for resolvido com a opção (a), este achado some. Se não, o `filter.js` deve ocultar o in-feed quando o grupo acima ou o grupo abaixo não tiver card visível. Ocultar por ação do usuário não conta como CLS.

### M1 · Média: anúncio do topo da home colado aos botões do hero

- **Onde:** `src/views/HomeView.astro:30-41`.
- **Problema:** o slot `top` fica 32 px abaixo de `.btn-row`, com os botões "Ver todos os projetos" e "Como o site funciona", sem conteúdo entre eles. Não são Baixar/GitHub/Pix/PayPal. Mas são navegação, e a política proíbe anúncios onde possam ser confundidos com navegação ou receber cliques acidentais. O §6.6 também pede um elemento de conteúdo entre o anúncio e qualquer botão.
- **Sugestão:** subir o `.btn-row` para logo após o `.lead` e deixar a lista `.points` (conteúdo) entre os botões e o anúncio. Outra opção é mover o slot para depois do título "Em destaque" e de um parágrafo introdutório (nunca entre o título e os cards).

### M2 · Média: texto "sem rastreamento" na home

- **Onde:** `src/i18n/pt.ts:57` ("Sem cadastro e sem rastreamento") e `src/i18n/en.ts:58` ("No sign-up and no tracking").
- **Problema:** depois de "Aceitar", o Google AdSense grava cookies e pode personalizar anúncios, o que é rastreamento. A afirmação é verdadeira só para quem recusa. A LGPD (art. 9º, §1º) considera nulo o consentimento obtido com informação enganosa. O banner é claro, mas a home contradiz o banner.
- **Sugestão** (muda o sentido; **o dono decide**): "Sem cadastro e sem analytics" / "No sign-up, no analytics", ou "Sem cadastro; anúncios só com sua permissão" / "No sign-up; ads only with your permission".

### B1 · Baixa: possível CLS no carregamento após expirar o consentimento

- **Onde:** `src/scripts/bootstrap.inline.js:1` lê só `ads-consent`. Já `src/scripts/modules/consent.js:158-161` também valida `consent.v1` (12 meses, versão da política, coerência).
- **Problema:** com `ads-consent='off'` e registro expirado ou de outra versão, o bootstrap seta `data-ads="off"` e os slots somem. Em seguida o `consent.js` seta `unset` e os slots reaparecem. É um deslocamento de layout fora de interação do usuário, que acontece no máximo uma vez por ano ou por troca de versão. O caminho `on`→`unset` não tem impacto, porque o CSS só oculta em `off`.
- **Sugestão:** aceitar o risco, ou no estado `unset` vindo de `off` manter os slots ocultos até a nova escolha. A segunda opção exige mudança só no `consent.js`, sem tocar no inline/hash.

### B2 · Baixa: in-feed ignora `ads: false` dos cards vizinhos

- **Onde:** `src/components/ProjectList.astro:36`.
- **Problema:** um projeto marcado `ads: false` (risco de política) pode aparecer no card logo acima ou abaixo do in-feed na listagem. A página do projeto fica sem anúncio, mas a listagem não.
- **Sugestão:** se o in-feed for mantido, não renderizá-lo quando o 6º ou o 7º card tiver `ads: false`. Registrado também em `docs/adsense-checklist.md` §8.4.

### B3 · Baixa: rodapé do projeto depende do fim do corpo do projeto

- **Onde:** `src/views/ProjectView.astro:115-130`.
- **Problema:** o slot `footer` vem logo após o corpo Markdown. Se o último parágrafo de um projeto for um link de download ou de GitHub (ex.: "Baixe a última versão aqui"), o anúncio fica adjacente a ele.
- **Sugestão:** sem mudança de código. Na revisão de texto de cada projeto (checklist §8), verificar que o corpo não termina com um link de download. Os botões Baixar/GitHub do cabeçalho estão longe do slot.

### I1 · Info: `docs/copy/privacidade.md` divergiu de `src/copy/privacy.md`

- Os ajustes desta revisão foram feitos só em `src/copy/privacy.md`, que é a versão publicada. Ou se define `src/copy/` como fonte canônica, ou o Maestro sincroniza de volta. Os achados de docs que citavam `ts` em ISO-8601 (`docs/adsense-research.md` §2.2) ficaram desatualizados. O checklist já foi corrigido.

---

## Conferido e conforme

**Posições (preview + código):**

| Página | Slots | Rótulo | Observação |
|---|---|---|---|
| `/` e `/en/` | `top` | Publicidade / Advertisements | Ver M1 |
| `/projetos/` e `/en/projects/` | `top` + `infeed` (só com mais de 6 projetos) | ok | Máx. 2: ok. Ver A1/A2 |
| `/projetos/demo/` e `/en/projects/demo/` | `footer` (respeita `ads`) | ok | Longe dos botões do cabeçalho; footer do site a ≥ 128 px, com conteúdo entre eles |
| `/sobre/` e `/en/about/` | `footer` | ok | Após o texto, ok |
| apoie/support, contato/contact, privacidade/privacy, aviso-legal/legal, 404 | nenhum | — | ok |

- `/privacidade/`: o único `<script>` é o bootstrap inline. `consent.js` só injeta `adsbygoogle.js` se houver `ins.adsbygoogle` (`consent.js:90-91`), e essa página não tem nenhum. A menção a `googlesyndication` no HTML é só texto da política. Atende https://support.google.com/adsense/answer/10961370.
- `AdSlot`: `<aside aria-label>` com rótulo visível. Usa `data-full-width-responsive="false"`, `min-height` no contêiner e altura fixa no `<ins>`. `unfilled` oculta só o `<ins>`. `html[data-ads='off']` oculta o wrapper. Nenhum sticky ou fixed. O slot `sidebar` não é usado.
- Nenhum recurso de terceiro no HTML antes da escolha. Os únicos domínios externos no código são github.com, paypal.com (links) e googlesyndication (injetado só após aceite). O QR do Pix é gerado no build (`src/lib/qr.ts`). Fontes self-hosted.

**Banner (§6.7 e LGPD):**

- Três botões `btn-secondary` de mesmo peso, na ordem Recusar / Personalizar / Aceitar nos dois idiomas. Sem X. "Personalizar" expande no próprio banner, com o switch de Publicidade **desligado** por padrão (`consent.js:135`).
- O texto nomeia o Google AdSense e a finalidade, diz que recusar não muda o site e tem link para a política.
- Recusar não carrega script nenhum. Revogar um aceite recarrega a página (`consent.js:112-114`). O botão "Alterar consentimento de anúncios (Google)" só aparece se `googlefc` existir.
- Revalida após 365 dias, quando a política muda de versão (`data-policy="v1"`) ou quando há incoerência entre as chaves. "Preferências de privacidade" aparece no rodapé de todas as páginas (`js-only`). Sem JS: sem banner e sem anúncio. Com storage bloqueado, a escolha vale só para a página. `padding-bottom` reserva espaço enquanto o banner está aberto, e o foco não é roubado na primeira exibição.

---

## Alterações feitas nesta revisão

**`src/copy/privacy.md`** (pt e en). São só correções de precisão, sem mudar o tratamento de dados, por isso a política continua **v1** e não força novo consentimento:

1. `theme`: valores reais `light`/`dark`, gravados só ao usar o botão de tema. Sem ele, o site segue o sistema.
2. `consent.v1`: formato real `{v, ads, ts, policy}`, com `ads` booleano e `ts` como data e hora. Revalidação também por versão da política ou registro incoerente.
3. Novo parágrafo sobre o comportamento com armazenamento bloqueado e sem JavaScript.
4. Ordem real dos botões (Recusar, Personalizar, Aceitar) e switch de Publicidade desligado em "Personalizar".
5. Revogação: inclui desligar Publicidade em "Personalizar". O botão do Google aparece só quando os anúncios já foram carregados, e o nome do botão agora é o real.

**`docs/adsense-checklist.md`:** itens de §2.1, §2.2 e §3 marcados como verificados no código ou no preview. Formato do `consent.v1` corrigido. Item de distância ficou pendente, com referência a A1/M1.
