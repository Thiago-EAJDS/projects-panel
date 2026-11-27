# Pesquisa: AdSense, consentimento (TCF/LGPD), políticas e CLS

> Autor: Ledger (monetization-compliance) · Data da pesquisa: 2026-11-27
> Escopo: base para implementar `<AdSlot>`, banner de consentimento, `ads.txt`, política de privacidade e CSP.
> Todas as afirmações têm fonte oficial (Google / ANPD / Planalto). Itens marcados **[VERIFICAR]** são inferências ou dados não confirmados em página oficial; validar antes do lançamento.

---

## 1. EEA, Reino Unido e Suíça: CMP certificado + TCF

### 1.1 O que o Google exige hoje

- AdSense, Ad Manager e AdMob **exigem um CMP certificado pelo Google e integrado ao IAB TCF** para servir anúncios **personalizados** no EEA e no Reino Unido (desde 16/01/2024) e na Suíça (desde 31/07/2024).
  Fonte: https://support.google.com/adsense/answer/13554116?hl=en
- Só o tráfego de CMP certificado pode receber anúncios personalizados. Tráfego de CMP não certificado "pode" receber anúncios não personalizados ou limitados, quando houver suporte. (Mesma fonte.)
- **Versão atual do TCF:** todos os publishers e CMPs tiveram de migrar para o **TCF v2.3 até 01/03/2026**. Sem isso, a solicitação de anúncio pode cair para anúncios limitados ou ser descartada.
  Fonte (anúncio de 02/03/2026): https://support.google.com/adsense/announcements/9189068?hl=en
  A página das mensagens europeias já cita suporte à especificação **TCF v2.4**: https://support.google.com/adsense/answer/10961068?hl=en. **[VERIFICAR]** qual versão o IAB considera obrigatória hoje. Para nós isso não muda nada: o CMP do Google se atualiza sozinho.
- **Política de consentimento de usuários da UE** (base contratual): obter consentimento válido para cookies/armazenamento local e para personalização. Ela também exige **guardar registro** do texto mostrado e da data/hora da escolha, e que **revogar seja tão fácil quanto consentir**.
  Fonte: https://www.google.com/about/company/user-consent-policy-help/
- Desde 15/10/2026 os erros de TCF aparecem no **Policy center → "Regulatory issue"**, não mais em relatório separado. Desde 11/09/2026 existe a opção de conta **"Maximize message coverage"**: o CMP do Google coleta consentimento como fallback quando falta TC string.
  Fonte: https://support.google.com/adsense/announcements/9189068?hl=en

### 1.2 O CMP gratuito "Privacidade e mensagens" do AdSense

- É o CMP do próprio Google ("Google LLC CMP", **TCF CMP ID 300**), certificado. Aparece como diálogo sobreposto à página na primeira visita no EEA/UK/CH. Depois da escolha, só reaparece se o publisher mudar a mensagem ou precisar coletar de novo.
  Fontes: https://support.google.com/adsense/answer/16918505?hl=en · https://support.google.com/adsense/answer/13554116?hl=en
- **Não precisa de tag extra.** A tag AdSense já existente (`adsbygoogle.js`) exibe a mensagem depois que ela é publicada em Privacidade e mensagens. Tag separada só é exigida para a mensagem de **recuperação de bloqueio de anúncios**.
  Fonte: https://developers.google.com/funding-choices
- Layout da mensagem europeia: 2 botões ("Gerenciar opções" + "Consentir") ou 3 botões ("Não consentir", "Consentir", "Gerenciar opções"). Na tela de opções, finalidades e fornecedores vêm **desmarcados por padrão** (exigência do IAB). O texto do botão precisa indicar consentimento afirmativo: "Proceed to site" não serve. A mensagem lista os parceiros de tecnologia de anúncio do site.
  Fonte: https://support.google.com/adsense/answer/10961068?hl=en
- **Revogação:** o usuário precisa poder alterar a escolha depois. Ao reabrir (por link de revogação ou pelas configurações de privacidade do site), a mensagem sempre mostra as 3 opções. (Mesma fonte.)
  API para reabrir: `googlefc.showRevocationMessage()` via `googlefc.callbackQueue`. Fonte: https://developers.google.com/funding-choices/fc-api-docs
- **Restrição importante:** as páginas linkadas pela mensagem (política de privacidade) **não podem conter scripts que exijam consentimento nem a tag de consentimento**. Consequência: `/privacidade` e `/en/privacy` **sem `<AdSlot>` e sem `adsbygoogle.js`**.
  Fonte: https://support.google.com/adsense/answer/10961370?hl=en
- **Escolher o tipo de anúncio por conta** (não personalizado) foi removido de Privacidade e mensagens em 19/05/2025. Agora vale o sinal TCF, ou `requestNonPersonalizedAds` por página.
  Fonte: https://support.google.com/adsense/answer/16278928

### 1.3 Interação com "só carregar o AdSense após consentimento"

O CMP do Google é entregue **pelo próprio `adsbygoogle.js`**. Então, no EEA/UK/CH, o script do AdSense precisa carregar para a mensagem TCF aparecer. Enquanto não houver TC string com consentimento, o próprio AdSense segura o anúncio:

- sem consentimento à Finalidade 1 (armazenar/acessar informações no dispositivo) → só **anúncios limitados** (sem cookies/IDs para anúncios);
- com Finalidade 1, mas sem os critérios de personalização → **não personalizados**;
- TC string inválida → **nenhum anúncio**.
  Fonte: https://support.google.com/adsense/answer/9804260 · https://support.google.com/adsense/answer/9007336?hl=en

Portanto a regra do projeto "recusar = sem script de anúncio" só se cumpre com um **portão próprio antes** do `adsbygoogle.js`. Isso leva às opções abaixo.

### 1.4 Opções avaliadas (site estático, sem geolocalização no servidor)

**(a) Carregar primeiro só o script do CMP do Google e liberar o `adsbygoogle` depois do sinal TCF**

- Exige a tag standalone `fundingchoicesmessages.google.com/i/pub-…?ers=1` com um snippet **inline** (`signalGooglefcPresent`), que precisaria de hash na CSP. Depois, `__tcfapi('addEventListener')` para decidir: `gdprApplies === true` → esperar `tcloaded`/`useractioncomplete`; `false` → mostrar o banner LGPD próprio.
- Vantagem: geolocalização "de graça" no cliente (o Google decide `gdprApplies`) e um único banner no EEA.
- Desvantagens:
  1. Faz requisição ao Google **antes de qualquer consentimento, inclusive para visitantes do Brasil**. O script pode gravar cookies próprios (ex.: `FCCDCF`, `FCNEC`) **[VERIFICAR** quais e se são estritamente necessários].
  2. A tag standalone é documentada para *ad blocking recovery*, não como carregador de CMP. Uso fora do documentado pode quebrar sem aviso.
  3. Mais JS, mais um inline, gate TCF manual (o AdSense já faz isso sozinho).

**(b) Banner próprio para todos + CMP do Google só onde o Google o exibe**: ✅ **RECOMENDADA**

- Nenhum recurso de terceiro carrega antes da escolha no banner próprio, em nenhum país. Cumpre literalmente "recusar = sem script".
- Zero inline novo. Zero geolocalização. O Google decide sozinho onde exibir a mensagem TCF.
- Desvantagem: no EEA/UK/CH o visitante vê **duas camadas** (banner do site + mensagem TCF do Google). É aceitável e juridicamente mais seguro. O banner próprio não substitui o TCF: é só o portão de carregamento.

### 1.5 Fluxo concreto recomendado (opção b)

1. **Primeira visita (qualquer país):** sem anúncio e sem script do Google. Slots com altura reservada e placeholder neutro rotulado "Publicidade". Banner próprio (pt/en) com **Aceitar / Recusar / Personalizar**, mesmo peso visual.
2. **Recusar:** grava `ads-consent=off` e o registro `consent.v1` no `localStorage`. O `adsbygoogle.js` nunca é carregado. Os slots somem (ver §4.3 sobre CLS).
3. **Aceitar:** grava `ads-consent=on` e o registro `consent.v1`. O script externo `src/scripts/consent.ts` injeta `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8292392407762438` (`async`, `crossorigin="anonymous"`) e faz `push({})` dos slots.
   - **EEA/UK/CH:** o AdSense exibe a mensagem europeia do Google (publicada em Privacidade e mensagens, TCF). O anúncio respeita o TC string: limitado, não personalizado ou personalizado.
   - **Brasil/resto do mundo:** sem mensagem do Google (exceto estados dos EUA, se ativada). Anúncios servidos normalmente.
4. **Revogar a qualquer momento:** link fixo no rodapé, "Preferências de privacidade" / "Privacy preferences", reabre o banner próprio. Ao revogar, grava `ads-consent=off` e **recarrega a página**, porque um script carregado não se descarrega. No EEA o mesmo painel oferece "Alterar consentimento de anúncios (Google)", que chama `googlefc.showRevocationMessage()` (só se o script já carregou).
5. **Configuração no painel AdSense (dono do site):** publicar mensagem "Regulamentações europeias" com 3 botões (inclui "Não consentir"), idiomas pt + en. URL da política de privacidade = `/en/privacy` e `/privacidade`. Ativar "Maximize message coverage". Mensagem de estados dos EUA: opcional **[DECIDIR]**.

Alternativa futura: se o volume no EEA justificar, migrar para (a) ou para `googlefc.controlledMessagingFunction`. Hoje não compensa.

---

## 2. LGPD: Brasil e resto do mundo (banner próprio)

### 2.1 Base legal

- Cookies de publicidade de terceiros (AdSense) são **não necessários**. A base adequada é o **consentimento** (LGPD art. 7º, I): manifestação **livre, informada e inequívoca** (art. 5º, XII), com **finalidade determinada** (art. 8º, §4º). O legítimo interesse não cabe para perfilamento publicitário de terceiros num site sem relação com o titular. Essa é a leitura conservadora alinhada ao Guia da ANPD, que analisa consentimento e legítimo interesse como as bases usuais.
  Fontes: LGPD, https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm · Guia ANPD (out/2022), https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf
- Revogação **a qualquer momento**, por procedimento **gratuito e facilitado** (art. 8º, §5º).
- Consentimento é **nulo** se a informação for enganosa, abusiva ou não apresentada previamente com transparência (art. 9º, §1º).

### 2.2 Requisitos do banner (Guia Orientativo "Cookies e Proteção de Dados Pessoais", ANPD, out/2022)

Página do guia: https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais

- **1º nível:** botão para **rejeitar** cookies não necessários, com o mesmo destaque do "aceitar". Também uma opção de **gerenciar**. Banner com botão único de aceite, sem gerenciamento, é prática a evitar.
- **2º nível:** consentimento **por finalidade/categoria** e descrição de cada categoria. Granular, sem exagero (não listar cookie por cookie para consentir).
- **Sem opções pré-marcadas.** Sem consentimento tácito por continuar navegando. Cookies não necessários **desativados por padrão**.
- **Revogação** por procedimento simples e gratuito, **similar ao usado para consentir** (link permanente de "gerenciar cookies"). Configuração do navegador é complementar e não substitui o mecanismo do site.
- **Política de cookies** acessível, com link fácil para exercer direitos (revogação, oposição).

Aplicação ao projeto:

| Item | Implementação |
|---|---|
| Categorias | **Necessários** (sempre ativos: tema e o próprio registro de consentimento) · **Publicidade (Google AdSense)** (opt-in) |
| Botões 1º nível | `Aceitar` · `Recusar` · `Personalizar`: mesmo tamanho, cor e peso; alvo ≥ 44×44 px |
| Fechar (X) | Se existir, equivale a **Recusar** |
| Estado | `localStorage['ads-consent'] = 'on' \| 'off'` (ausente = não decidido). Lido pelo bootstrap do tema (§4.3) |
| Registro | `localStorage['consent.v1'] = {"v":1,"ads":"on"\|"off","ts":"<ISO-8601>","policy":"<versão da política>"}` (atende também ao registro de data/hora exigido pela política da UE) |
| Revalidação | Pedir de novo quando `policy` mudar ou após 12 meses **[DECIDIR** prazo; o guia não fixa um] |
| Revogar | Link "Preferências de privacidade" no rodapé de todas as páginas |
| Sem JS | O banner não aparece, nenhum anúncio carrega (padrão seguro) |

Nota: `localStorage` com registro de consentimento e tema é armazenamento estritamente necessário. Mesmo assim, deve constar na política com nome da chave e finalidade.

### 2.3 Conteúdo mínimo da política de privacidade

Base: LGPD art. 9º (informação clara, adequada e ostensiva), art. 18 (direitos) + exigências do AdSense ("Required content", https://support.google.com/adsense/answer/1348695?hl=en) + Política de Publishers (https://support.google.com/adsense/answer/10502938?hl=en).

1. **Controlador:** identificação e **contato** (e-mail `mailto:`). Encarregado/canal de contato: agentes de pequeno porte têm dispensa de indicar encarregado, mas precisam de canal de comunicação (Res. CD/ANPD nº 2/2022) **[VERIFICAR** enquadramento].
2. **O que é tratado, finalidade, forma e duração:** tema (`localStorage`), registro de consentimento (`localStorage['consent.v1']`), dados tratados pelo Google AdSense após consentimento (cookies, identificadores, IP).
3. **Terceiros:** **Google** (AdSense; no EEA/UK/CH também o CMP do Google), hospedagem **Vercel** (logs de acesso) **[VERIFICAR** retenção de logs da Vercel], links externos (GitHub, Pix/PayPal: só links, sem script).
4. Texto exigido pelo AdSense: fornecedores terceiros, inclusive o Google, usam cookies para veicular anúncios com base em visitas anteriores a este e a outros sites. O cookie de publicidade permite ao Google e parceiros veicular anúncios com base nessas visitas. Como desativar: **Configurações de anúncios** (https://adssettings.google.com) e www.aboutads.info. Link recomendado: "Como o Google usa dados de sites parceiros", https://policies.google.com/technologies/partner-sites.
5. Terceiros podem **ler/gravar cookies, usar web beacons ou IP** em razão da veiculação de anúncios (Política de Publishers).
6. **Transferência internacional** (Google e Vercel, EUA) (LGPD arts. 33–36).
7. **Direitos do titular** (art. 18) e como exercê-los. **Como revogar** (link de preferências). Consequência de não consentir: site funciona normalmente, sem anúncios.
8. Seção específica EEA/UK/CH: o consentimento é coletado pelo CMP do Google (TCF) e pode ser alterado pelo link de preferências.
9. Data de vigência e versão (a mesma gravada em `consent.v1.policy`).
10. **Sem anúncios e sem tag do Google nesta página** (ver §1.2).

---

## 3. Políticas do AdSense relevantes

### 3.1 Posicionamento e rótulo

Fontes: Políticas de posição de anúncios, https://support.google.com/adsense/answer/1346295?hl=pt-BR · Políticas do programa, https://support.google.com/adsense/answer/48182?hl=pt-BR

- **Rótulo:** só **"Publicidade"** ou **"Links patrocinados"** (pt-BR). Em inglês, "Advertisements" ou "Sponsored Links". Proibido rotular como "recursos", "links úteis" ou "melhores ofertas".
  ⚠️ O `CLAUDE.md` e o papel usam "Advertisement" (singular) no `/en/`. A política diz **"Advertisements"**. Recomendo `en.ts: ad.label = "Advertisements"`. A FAQ pt-BR (https://support.google.com/adsense/answer/3394713?hl=pt-BR) também aceita "Anúncios"; manter "Publicidade".
- **Cliques acidentais:** não posicionar anúncios perto de links, botões de download/play ou navegação (próximo/anterior), nem onde possam parecer menu, navegação ou link de download. A violação vale mesmo sem intenção.
- **Distância:** o Google não fixa número para páginas comuns. A única referência numérica oficial é **≥ 150 px** da borda de jogos (https://support.google.com/adsense/answer/2768340). Adotar como regra interna: **≥ 150 px de separação vertical e nenhum slot no mesmo bloco/card** que Baixar, GitHub, Pix ou PayPal.
- Não esconder ou sobrepor conteúdo. Não incentivar cliques. Não "enquadrar" anúncio como conteúdo do site. Não pôr o anúncio sob o título do site como se fosse conteúdo próprio.
- Mobile: poucos anúncios. Nenhum fixo (sticky) cobrindo conteúdo. Vinhetas/âncoras dos "Anúncios automáticos" **desativadas**: só blocos manuais via `<AdSlot>` **[DECIDIR** com o dono].

### 3.2 Aprovação: conteúdo e páginas

Fontes: https://support.google.com/adsense/answer/9724?hl=en · https://support.google.com/adsense/answer/7299563?hl=en · https://support.google.com/adsense/answer/81904?hl=en

- Conteúdo **próprio, original e de qualidade**. Navegação clara. Não depender de conteúdo externo ou embeds. Sites só com imagens/vídeo podem ser recusados. Não pôr anúncio em página sem conteúdo original (ex.: 404, página vazia).
- Titular ≥ 18 anos.
- Páginas que recomendo ter antes de pedir revisão (pt + en): **Início**, **página de cada projeto com descrição própria** (não só o README copiado), **Sobre**, **Contato** (`mailto:`/GitHub), **Política de privacidade**, **Aviso legal/Termos**. O "Required content" exige política de privacidade. As demais são boa prática para o sinal de confiança.
- Sem anúncio em: privacidade, termos, 404, páginas de redirecionamento externo.

### 3.3 ads.txt

Fonte: https://support.google.com/adsense/answer/12171612?hl=pt-BR

Arquivo `/ads.txt` na raiz, texto puro, gerado no build a partir de `PUBLIC_ADSENSE_CLIENT` (removendo o prefixo `ca-`):

```
google.com, pub-8292392407762438, DIRECT, f08c47fec0942fa0
```

- `f08c47fec0942fa0` é o ID de certificação TAG do Google (fixo).
- O ID precisa ser idêntico ao da conta. Um arquivo por domínio. Sem espaços ou vírgulas extras.
- Env: `PUBLIC_ADSENSE_CLIENT=ca-pub-8292392407762438`. Se a variável estiver vazia, **não gerar** o `ads.txt` (ou gerar vazio) e o build avisa.
- Servir com `Content-Type: text/plain` e sem redirecionamento.

### 3.4 Anúncios não personalizados / limitados

Fontes: https://support.google.com/adsense/answer/9007336?hl=en · https://support.google.com/adsense/answer/9804260 · https://support.google.com/adsense/answer/7670312?hl=en

- **Não personalizados:** não usam histórico para segmentar, mas **usam cookies/IDs** para limite de frequência, relatórios agregados e combate a fraude. Ainda exigem consentimento onde a lei pede (UK, CH e vários países do EEA via ePrivacy).
- **Limitados:** servidos quando falta consentimento à Finalidade 1 do TCF. Não usam cookies/IDs para anúncios.
- No Brasil, o AdSense não aplica TCF. Nosso portão próprio já impede qualquer carregamento sem consentimento. Não precisamos de `requestNonPersonalizedAds`.
- Opção futura **[DECIDIR]**: oferecer no banner "Aceitar só anúncios não personalizados" (`(adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=1`). Isso aumenta a granularidade, mas exige uma categoria a mais.

### 3.5 Conteúdo de terceiros: marcas, jogos, mods

Fontes: Política de Publishers, https://support.google.com/adsense/answer/10502938?hl=en · Comportamento desonesto, https://support.google.com/publisherpolicies/answer/10436828?hl=en

- **Proibido monetizar:** conteúdo que promove **hacking/cracking**, que dá acesso não autorizado ou que **contorna proteção de direitos autorais/DRM**. Também conteúdo que infringe direitos autorais e conteúdo que facilita comportamento desonesto.
- **Riscos para este site** (checar cada `.md` de projeto e marcar em `docs/adsense-checklist.md`):
  - palavras "hack", "cheat", "crack", "bypass", "unlock", "aimbot", "trainer", "keygen", "pirata";
  - mods/ferramentas para jogos online cujos Termos de Uso proíbem modificação ou automação (ex.: bots e macros), sobretudo multiplayer e anticheat;
  - uso de **marcas de terceiros** no nome ou logo do projeto que sugira afiliação (usar "para X" / "compatível com X" + aviso "não afiliado");
  - reprodução de assets com direitos (sprites, músicas, logos de jogos).
- Mods single-player ou ferramentas oficiais/permitidas: em geral ok, com aviso de não afiliação. Páginas de projeto de risco podem ficar **sem anúncio** (flag `ads: false` no frontmatter) em vez de alterar o conteúdo. Proposta para o architect.
- Violação gera "Ad serving disabled" ou "Restricted ad serving" na página ou no site.

---

## 4. Evitar CLS

Fontes: web.dev, https://web.dev/articles/optimize-cls · GPT, https://developers.google.com/publisher-tag/guides/minimize-layout-shift · AdSense responsivo, https://support.google.com/adsense/answer/9183363 · data-ad-status, https://support.google.com/adsense/answer/10762946?hl=en

### 4.1 Princípios

- Reservar espaço com **`min-height`** (deixa crescer se vier criativo maior) no **contêiner** do slot, não no `<ins>`. Reservar o tamanho **mais provável**. Evitar slots "fluid" (não dá para reservar).
- **Não colapsar** o espaço reservado quando não vier anúncio dentro da viewport: colapsar gera CLS igual a inserir.
- Preferir blocos de **tamanho controlado por CSS** (bloco responsivo com `width`/`height` definidos por media query, documentado em 9183363) a `data-full-width-responsive="true"`, que pode expandir.

### 4.2 Alturas reservadas por formato (proposta)

O rótulo "Publicidade" (~20 px) fica **fora** da altura reservada abaixo.

| Slot | Mobile (< 768 px) | Desktop (≥ 768 px) | Tamanho-alvo | Observação |
|---|---|---|---|---|
| Topo (abaixo do header, antes do conteúdo) | `min-height: 100px` | `min-height: 90px` | 320×100 / 728×90 | Não colar no menu; ≥ 150 px dos CTAs |
| In-feed (entre cards da listagem) | `min-height: 250px` | `min-height: 250px` | 300×250 (display, não "in-feed fluid") | No máx. 1 a cada 6 cards; nunca dentro de um card |
| Lateral (só ≥ 1024 px) | — (não renderizar) | `min-height: 600px` | 300×600 (ou 300×250 → 250 px) | `position: static`, sem sticky sobre conteúdo |
| Rodapé (antes do footer) | `min-height: 100px` | `min-height: 90px` | 320×100 / 728×90 | Longe de links Pix/PayPal/GitHub do footer |

Limite mobile sugerido: **no máx. 2 slots por página** (topo + 1 in-feed ou rodapé).

### 4.3 Slot vazio (`data-ad-status="unfilled"`)

- Após a requisição, o AdSense põe `data-ad-status="filled"|"unfilled"` no `<ins class="adsbygoogle">`. Não confundir com `data-adsbygoogle-status`. Só funciona na janela principal. Com "Fill empty in-page ads" ativo, vale só para os não otimizados.
- O Google mostra como esconder com `ins.adsbygoogle[data-ad-status="unfilled"] { display: none !important; }`. Ele **desaconselha** carregar o bloco oculto para revelar depois.
- **Recomendação:** **não** usar `display:none` (gera CLS). Manter a altura do contêiner e mostrar placeholder neutro (fundo `--color-surface-muted`, sem link, sem CTA, sem doação). Para isso, estilizar o **contêiner** via `:has(ins[data-ad-status="unfilled"])` ou ocultar só o `<ins>` e manter o contêiner com `min-height`.
- **Recusou consentimento / sem `PUBLIC_ADS_ENABLED`:** o ideal é o slot nem ocupar espaço. Para evitar CLS, o estado precisa ser conhecido **antes do primeiro paint**. **Aprovado pelo Sentinel** (docs/security-research.md §8.1/§9 D3): o bootstrap inline do tema (continua o único inline; hash recalculado no build sobre `dist/`) lê `localStorage['ads-consent']` dentro de `try/catch`. Ele **só compara com os literais `'on'`/`'off'`** e seta `<html data-ads="on"|"off"|"unset">` com valor literal, **nunca o valor cru**. CSS: `[data-ads="off"] .ad-slot{display:none}`. Com `PUBLIC_ADS_ENABLED=false`, o build não renderiza slots.

---

## 5. CSP (enviado ao Sentinel)

Fonte: https://support.google.com/adsense/answer/16283098?hl=en

- O Google **só suporta CSP estrita (nonce + `'strict-dynamic'`)**. Ele **não** publica allowlist de domínios ("os domínios mudam com o tempo"). Site estático não gera nonce por requisição. Alternativa: **CSP estrita por hash**, `script-src 'sha256-<bootstrap>' 'strict-dynamic'`. Scripts carregados por um script confiável herdam a confiança. **Atenção:** com `'strict-dynamic'` o `'self'` é ignorado, então `consent.js` (ou um `main.js` que o carregue) é **injetado pelo bootstrap hasheado**. Decidido pelo Sentinel. Permissions-Policy: não setar `browsing-topics`, `attribution-reporting`, `interest-cohort`, `run-ad-auction` nem `join-ad-interest-group`.
- O exemplo do Google inclui `'unsafe-inline' 'unsafe-eval' https: http:` como fallback para navegadores antigos. Com hash/nonce + `strict-dynamic`, navegadores CSP3 ignoram `'unsafe-inline'`. Mas a regra do projeto proíbe o literal, e `'unsafe-eval'` **não** é ignorado. Testar se o AdSense funciona sem `'unsafe-eval'` usando `Content-Security-Policy-Report-Only`.
- Lista de domínios **empírica, não oficial** (para Report-Only ou fallback de allowlist), em §5 da mensagem ao Sentinel. **[VERIFICAR]** em produção com `report-uri`/`report-to`.

---

## 6. Dúvidas / decisões pendentes para o dono

1. **[DECIDIDO 2026-11-27: ativar]** Mensagem de estados dos EUA em Privacidade e mensagens. (Novas leis em 2027: Louisiana, Vermont, Oklahoma, Alabama, segundo o anúncio de 16/11/2026.)
2. **[DECIDIDO 2026-11-27: desligados]** Anúncios automáticos (âncora/vinheta).
3. **[DECIDIDO 2026-11-27: 12 meses ou mudança da versão da política]** Prazo de revalidação do consentimento.
4. **[DECIDIR]** Rótulo inglês: "Advertisements" (política) vs "Advertisement" (CLAUDE.md atual).
5. **[VERIFICAR]** Cookies gravados pelo CMP do Google no EEA e retenção de logs da Vercel, para a política de privacidade.
6. **[VERIFICAR]** Enquadramento como agente de pequeno porte (Res. CD/ANPD nº 2/2022).
