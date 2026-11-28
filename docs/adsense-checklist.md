# Checklist AdSense e privacidade

> Dono: Ledger (monetization-compliance) · Criado em 2026-11-27
> Base: `docs/adsense-research.md` (fontes oficiais citadas lá e abaixo). Textos institucionais em `docs/copy/`.
> Legenda: `[ ]` pendente · `[x]` feito e verificado · **[VERIFICAR]** depende de confirmação · **[DECIDIR]** depende do dono.
> Este arquivo **só sinaliza riscos**. Nenhum texto de projeto é alterado por aqui; mudanças de sentido são decididas pelo dono.

---

## 1. Antes de pedir a revisão do AdSense

Fontes: requisitos de qualificação https://support.google.com/adsense/answer/9724 · conteúdo de baixo valor https://support.google.com/adsense/answer/7299563 · conteúdo obrigatório https://support.google.com/adsense/answer/1348695

- [ ] Titular da conta com 18 anos ou mais.
- [ ] Páginas publicadas em pt **e** en, com hreflang:
  - [ ] Início
  - [ ] Pelo menos alguns projetos, cada um com **descrição própria** (não só o README copiado)
  - [ ] Sobre (`docs/copy/sobre.md`), com o [PREENCHER] da biografia resolvido
  - [ ] Contato (`docs/copy/contato.md`), com o prazo de resposta preenchido
  - [ ] Política de privacidade (`docs/copy/privacidade.md`), com todos os [VERIFICAR] resolvidos
  - [ ] Aviso legal (`docs/copy/aviso-legal.md`), com todos os [VERIFICAR] resolvidos
- [ ] Navegação clara: header e footer com links para todas as páginas acima.
- [ ] Nenhuma página vazia, "em construção" ou só com links/embeds.
- [ ] 404 sem anúncio.
- [ ] Site acessível publicamente na URL de produção (https://thiagodev-projects.vercel.app), sem senha.
- [ ] `ads.txt` servido na raiz (ver §5).

## 2. Consentimento

### 2.1 Banner próprio (LGPD, todos os países)

Fontes: LGPD arts. 7º I, 8º, 9º, 18 (https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) · Guia de cookies da ANPD (https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf)

- [x] Nenhum recurso do Google (script, iframe, pixel, preconnect) carrega antes da escolha. _(código + preview, 2026-11-27)_
- [x] Botões **Recusar / Personalizar / Aceitar** (mesma ordem em pt e en), todos `btn-secondary`; alvos ≥ 44×44 px. _(código)_
- [x] Fechar (X), se existir, equivale a Recusar. _(não há X)_
- [x] Nenhuma opção pré-marcada; navegar não vale como aceite.
- [x] 2º nível: categorias **Necessários** (sempre ativos, descritos) e **Publicidade (Google AdSense)** (opt-in).
- [x] Recusar grava `ads-consent=off` + `consent.v1` e **nunca** injeta `adsbygoogle.js`.
- [x] Aceitar grava `ads-consent=on` + `consent.v1` e só então injeta o script.
- [x] `consent.v1` = `{"v":1,"ads":true|false,"ts":<epoch ms>,"policy":"v1"}` (formato real gravado por `src/scripts/modules/consent.js:46`; `ads` é booleano e `ts` é número, não ISO). Política descreve esse formato.
- [x] Banner reaparece se: não há registro, `ts` > 365 dias, `policy` ≠ `data-policy` do banner, ou `ads-consent` não bate com `consent.v1.ads`.
- [x] Link **"Preferências de privacidade" / "Privacy preferences"** no rodapé de **todas** as páginas, reabrindo o banner.
- [x] Revogar um aceite recarrega a página.
- [x] Sem JS: banner não aparece e nenhum anúncio carrega.
- [x] Bootstrap inline só compara `ads-consent` com literais `'on'`/`'off'` e seta `data-ads` (aprovado pelo Sentinel).

### 2.2 EEA, Reino Unido e Suíça (CMP do Google, TCF)

Fontes: https://support.google.com/adsense/answer/13554116 · https://support.google.com/adsense/answer/10961068 · https://www.google.com/about/company/user-consent-policy-help/

- [ ] Mensagem "Regulamentações europeias" publicada em AdSense → Privacidade e mensagens, **3 botões** (inclui "Não consentir"), idiomas pt + en.
- [ ] URLs de política cadastradas: `/privacidade` e `/en/privacy`.
- [ ] "Maximize message coverage" ativado.
- [x] Painel de preferências oferece reabrir a mensagem do Google (`googlefc.showRevocationMessage()`), só se o script já carregou. _(código)_
- [ ] Testado com VPN no EEA: TC string gerada e anúncios respeitam a escolha.

### 2.3 Estados dos EUA

- [x] **[DECIDIDO 2026-11-27]** Ativar a mensagem "Regulamentações de estados dos EUA".
- [ ] Mensagem publicada no painel.
- [ ] **[VERIFICAR]** texto e comportamento reais da mensagem; ajustar §3.5 da política se diferir.

## 3. Posicionamento e rótulo dos anúncios

Fontes: Políticas de posição de anúncios https://support.google.com/adsense/answer/1346295?hl=pt-BR · Políticas do programa https://support.google.com/adsense/answer/48182?hl=pt-BR

- [x] Todo anúncio via `<AdSlot>`; nenhuma tag manual fora dele.
- [x] Rótulo exato: **"Publicidade"** (pt) / **"Advertisements"** (en). Nunca "recursos", "links úteis", "ofertas".
- [ ] Nenhum slot no mesmo bloco/card que **Baixar, GitHub, Pix ou PayPal**; regra interna ≥ 150 px de separação vertical e um elemento de conteúdo entre eles. **Pendente:** in-feed colado aos botões do 6º card e topo da home colado aos botões do hero (ver `docs/compliance-review.md` A1, M1).
- [x] Nenhum slot dentro de card de projeto, colado ao menu ou logo abaixo do título como se fosse conteúdo.
- [x] Nada que incentive clique ("clique nos anúncios", setas, "apoie clicando"). _(código + textos i18n, 2026-11-27)_
- [x] Mobile: no máximo 2 slots por página; nenhum sticky, âncora ou vinheta. _(código: máx. 2 em /projetos)_
- [x] **[DECIDIDO 2026-11-27]** Anúncios automáticos (âncora/vinheta) desligados no painel.
- [x] Páginas **sem anúncio**: `/privacidade`, `/en/privacy`, aviso legal, contato, 404, qualquer página de redirecionamento externo e projetos com `ads: false`. _(preview 2026-11-27)_
- [x] `/privacidade` e `/en/privacy` sem `adsbygoogle.js` em nenhuma hipótese (exigência para páginas linkadas pela mensagem de consentimento: https://support.google.com/adsense/answer/10961370). _(preview 2026-11-27)_

## 4. CLS

Fontes: https://web.dev/articles/optimize-cls · https://support.google.com/adsense/answer/9183363 · https://support.google.com/adsense/answer/10762946

- [ ] `min-height` no **contêiner** do slot (tabela em `docs/adsense-research.md` §4.2 / `docs/design-system.md`).
- [ ] Sem `data-full-width-responsive="true"` e sem formato "fluid".
- [ ] `unfilled`: mantém a altura e mostra placeholder neutro (sem `display:none` no contêiner).
- [ ] `data-ads="off"` esconde slots antes do primeiro paint.
- [ ] Lighthouse mobile: CLS < 0,1 com e sem consentimento.

## 5. IDs e ads.txt

Fonte: https://support.google.com/adsense/answer/12171612?hl=pt-BR

- [ ] Publisher ID e slot IDs só via `PUBLIC_ADSENSE_*`; nada hardcoded fora de `.env.example`.
- [ ] `ads.txt` gerado no build: `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`.
- [ ] Variável vazia: `ads.txt` não é gerado e o build avisa.
- [ ] Servido em `/ads.txt` com `Content-Type: text/plain`, sem redirecionamento.
- [ ] Status "Autorizado" no painel AdSense → Sites.

## 6. Política de privacidade e aviso legal batem com o site real

- [ ] Chaves de `localStorage` na política (`theme`, `ads-consent`, `consent.v1`) = chaves usadas em `src/scripts/` e no bootstrap. Se o código mudar um nome, a política muda junto.
- [ ] Nenhum analytics, pixel, fonte externa ou embed foi adicionado (a política afirma que não há). Conferir na aba Network de uma visita sem consentimento: zero requisições a terceiros.
- [ ] Texto obrigatório do Google presente (fornecedores terceiros, cookies, adssettings.google.com, aboutads.info, policies.google.com/technologies/partner-sites).
- [ ] Versão e data da política na página = valor gravado em `consent.v1.policy`.
- [ ] **[VERIFICAR]** retenção dos logs de requisição da Vercel no plano atual.
- [ ] **[VERIFICAR]** cookies do Google (AdSense e CMP) observados em produção.
- [ ] **[VERIFICAR]** enquadramento como agente de pequeno porte (Res. CD/ANPD nº 2/2022).
- [ ] **[VERIFICAR]** mecanismo de transferência internacional citado nos termos da Vercel e do Google.
- [ ] **[DECIDIR]** prazo de guarda de e-mails; base legal dos dados de doadores; política de devolução de doação por engano; licença do conteúdo/código do site; foro.

## 7. Conteúdo proibido ou de risco (Política para publishers)

Fontes: Políticas para publishers do Google https://support.google.com/adsense/answer/10502938 · Comportamento desonesto https://support.google.com/publisherpolicies/answer/10436828

O Google não permite anúncios em conteúdo que:

- promove **hacking ou cracking**, ou ensina a obter acesso não autorizado a sistemas, contas ou dispositivos;
- ajuda a **contornar proteção de direitos autorais ou DRM**;
- **infringe direitos autorais** (assets, músicas, sprites, logos usados sem permissão);
- facilita **comportamento desonesto** (ex.: trapaça que dá vantagem injusta sobre outras pessoas);
- engana o usuário sobre afiliação ou origem (uso de marca que sugere ser oficial).

Consequência: "Veiculação de anúncios desativada" ou "Veiculação de anúncios restrita" na página ou no site inteiro. Uma página problemática pode atrasar ou impedir a aprovação do site todo.

---

## 8. Revisão de texto das páginas de projeto

**Status em 2026-11-27: ainda não há projetos em `src/content/projects/`.** Esta seção define o processo e os critérios. Cada projeto novo ganha uma subseção em §8.5.

### 8.1 Processo

1. Ledger lê o `.md` do projeto (frontmatter + corpo) e o README do repositório linkado.
2. Classifica o risco: **OK**, **Atenção** (ajuste de texto recomendado) ou **Alto** (recomendar `ads: false`).
3. Registra em §8.5: trecho exato, motivo, política violada e sugestão. **Não edita o arquivo do projeto.**
4. O dono decide: aceitar a sugestão, manter o texto e marcar `ads: false`, ou manter tudo como está assumindo o risco.

### 8.2 Palavras e temas de risco

Sinalizar sempre que aparecerem no título, descrição, tags, nome do repositório, capturas de tela ou corpo:

| Termo (pt/en) | Por que é risco | Leitura típica |
|---|---|---|
| hack, hacker, hacking | Política proíbe promover hacking | Se for "hack" no sentido de gambiarra/atalho, sugerir outra palavra ("truque", "atalho", "ajuste") |
| cheat, trapaça, trainer, aimbot, wallhack, ESP | Comportamento desonesto em jogos | Alto em jogo online/multiplayer; atenção em single-player |
| crack, keygen, serial, pirata, warez, "versão completa grátis" | Cracking e violação de direitos autorais | Alto |
| bypass, contornar, burlar, desbloquear (unlock), jailbreak | Contorno de proteção técnica/DRM ou de restrição do serviço | Depende do alvo: contornar DRM/anticheat é Alto; "desbloquear opção avançada do próprio app" é OK |
| spoof, spoofing, falsificar (GPS, localização, IMEI, user agent) | Engano do serviço e violação de ToS | Alto quando o alvo é um serviço/jogo que proíbe (ex.: GPS falso em jogo de localização) |
| bot, macro, auto-clicker, farm, automação | ToS de jogos e serviços costumam proibir | Atenção; Alto se for para jogo online |
| injetar, injector, DLL injection, mod menu | Modificação de cliente de jogo / anticheat | Alto em jogo online |
| grátis/free + nome de produto pago | Pode sugerir pirataria | Atenção |
| "oficial", logo de terceiro, nome da marca no título | Sugere afiliação | Atenção: usar "para X" / "compatível com X" + aviso de não afiliação |

Contexto importa: a mesma palavra pode ser inofensiva ("hackathon", "bypass capacitor", "cheat sheet" = folha de consulta). Nesses casos, registrar como **OK** com a justificativa, para não haver retrabalho.

### 8.3 Projetos ligados a jogos ou marcas de terceiros

Exemplo de caso típico: uma ferramenta relacionada a **Pokémon GO** (marca da Nintendo/Creatures/GAME FREAK/The Pokémon Company; jogo operado pela **Niantic**).

Pontos a verificar:

- **Termos de uso do jogo.** Os Termos de Serviço da Niantic proíbem, entre outras coisas, falsificar a localização, usar software de terceiros não autorizado para acessar o serviço e automatizar o jogo. Ferramentas de GPS falso (*spoofing*), bots, scanners/mapas que leem a API não oficial ou que dão vantagem sobre outros jogadores tendem a ser **Alto**. **[VERIFICAR]** a cláusula exata nos Termos vigentes da Niantic (https://nianticlabs.com/terms) antes de citar no registro do projeto.
- **Marca.** "Pokémon", "Pokémon GO", nomes e imagens de criaturas e logos são marcas registradas. Evitar no **nome** do projeto e nunca usar logo ou arte oficial. Preferir "ferramenta para jogadores de Pokémon GO" a "PokéTool GO".
- **Assets.** Sprites, ícones, músicas e capturas do jogo têm direitos autorais. Capturas de tela da própria ferramenta são ok; arte do jogo não.
- **Aviso de não afiliação** visível na página do projeto, por exemplo: "Projeto independente, sem afiliação com Niantic, Nintendo ou The Pokémon Company. Pokémon e Pokémon GO são marcas de seus respectivos donos."
- **Tipo de uso.** Ferramentas que só organizam dados do próprio usuário (planilhas, calculadoras de IV, checklists, guias) costumam ser **OK** com o aviso acima. Ferramentas que interagem com o cliente ou o servidor do jogo de forma não autorizada são **Alto**.

O mesmo raciocínio vale para qualquer jogo ou serviço (Minecraft, Roblox, Discord, WhatsApp etc.): ler os ToS do terceiro, checar o uso de marca e assets e classificar.

### 8.4 Flag `ads: false` no frontmatter

Proposta enviada ao architect (`docs/adsense-research.md` §3.5). Implementação é com o Blueprint.

```yaml
---
title: "Nome do projeto"
# ...
ads: false   # sem <AdSlot> nesta página (default: true)
---
```

- Usar quando o risco for **Alto** e o dono quiser manter o texto/projeto como está. A página continua publicada, só sem anúncios.
- `ads: false` **não** resolve infração de direitos autorais ou marca: nesses casos, ainda recomendar ajuste de texto/assets ao dono.
- Projetos com `ads: false` ainda aparecem na listagem do Início. **[VERIFICAR]** se o card de um projeto de risco na listagem precisa de cuidado extra: o slot in-feed não deve ficar adjacente a ele.
- Registrar aqui todo projeto com `ads: false` e o motivo.

### 8.5 Registro por projeto

_Nenhum projeto revisado ainda._

Modelo:

```md
#### <slug-do-projeto>  ·  revisado em AAAA-MM-DD  ·  Risco: OK | Atenção | Alto

| Onde | Trecho | Motivo / política | Sugestão (não aplicada) |
|---|---|---|---|
| título | "..." | ... | ... |

Decisão do dono: [pendente | aceitou sugestão | ads: false | mantido]
```
