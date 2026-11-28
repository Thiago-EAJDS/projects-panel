## pt

**Versão 2 · Vigente desde 28 de novembro de 2026**

Esta política explica, de forma direta, quais dados pessoais são tratados quando você visita o **Thiago.dev Projects** (https://thiagodev-projects.vercel.app), por que, por quanto tempo, com quem são compartilhados e como você exerce seus direitos. Ela descreve o funcionamento real do site. Se o site mudar, esta política muda junto, e você será avisado.

**Resumo:**

- O site não tem cadastro, login, formulários nem comentários. Usa apenas uma contagem anônima de visitas (Vercel Web Analytics), sem cookies.
- O site guarda no seu navegador apenas sua preferência de tema e sua escolha sobre anúncios.
- Anúncios do Google só são carregados se você **aceitar**. Se recusar, nenhum script de publicidade é carregado e o site funciona normalmente.
- Você pode mudar de ideia a qualquer momento pelo link **"Preferências de privacidade"**, no rodapé de todas as páginas.

## 1. Quem é o responsável (controlador)

O controlador dos dados pessoais tratados neste site é **Thiago Araujo**, pessoa física, residente em Teresina, Piauí, Brasil.

- E-mail para assuntos de privacidade: **[thiagoeajds.dev@gmail.com](mailto:thiagoeajds.dev@gmail.com)**
- GitHub: [github.com/Thiago-EAJDS](https://github.com/Thiago-EAJDS)

Como agente de tratamento de pequeno porte, nos termos da Resolução CD/ANPD nº 2/2022, não há indicação de encarregado (DPO); o e-mail acima é o canal de comunicação com o titular. <!-- VERIFICAR: confirmar o enquadramento como agente de pequeno porte; se não couber, indicar um encarregado. -->

## 2. O que o site não faz

Para deixar claro desde o início, este site **não**:

- pede cadastro, login, nome, e-mail, CPF ou qualquer outro dado em formulário;
- usa Google Analytics, pixels de redes sociais ou ferramentas de medição que usem cookies ou identifiquem você;
- carrega fontes, vídeos ou outros conteúdos incorporados de terceiros;
- hospeda arquivos para download (os downloads ficam no GitHub);
- recebe ou processa dados de pagamento;
- vende dados pessoais.

## 3. Quais dados são tratados, para quê e com qual base legal

### 3.1 Armazenamento local no seu navegador (`localStorage`)

O site grava no seu próprio dispositivo apenas estas informações. Elas **não são enviadas** para nenhum servidor do site nem para terceiros:

| Chave | Conteúdo | Para que serve | Quanto tempo fica |
|---|---|---|---|
| `theme` | Tema escolhido: `light` (claro) ou `dark` (escuro). Só é gravado se você usar o botão de tema; sem isso, o site segue a configuração do seu sistema | Lembrar sua preferência visual entre visitas | Até você limpar os dados do site no navegador |
| `ads-consent` | `on` (aceitou anúncios) ou `off` (recusou) | Saber, antes de exibir a página, se pode carregar anúncios | Até você mudar a escolha ou limpar os dados do site |
| `consent.v1` | Registro no formato `{v, ads, ts, policy}`: versão do formato (`1`), sua escolha sobre anúncios (`true` = aceitou, `false` = recusou), data e hora da escolha (`ts`) e versão desta política (`v1`) | Comprovar quando e como você consentiu ou recusou, e pedir sua escolha de novo quando necessário | Até você mudar a escolha ou limpar os dados do site; a escolha é pedida de novo após 12 meses, quando esta política mudar de versão ou se o registro estiver incompleto ou não combinar com `ads-consent` |

Essas informações são estritamente necessárias para o funcionamento das funções que você usa (tema e gestão do consentimento). Por isso, ficam ativas mesmo sem consentimento para anúncios. Base legal: legítimo interesse em oferecer as funções solicitadas pelo próprio visitante e cumprimento da obrigação de registrar o consentimento (LGPD, art. 7º, IX, e art. 8º, §2º).

Se o seu navegador bloquear o armazenamento local, nada é gravado: sua escolha vale só para a página aberta e o aviso aparece de novo na próxima. Se o JavaScript estiver desativado, o aviso não aparece, nada é gravado e nenhum anúncio é carregado.

### 3.2 Registros técnicos de acesso (hospedagem na Vercel)

O site é hospedado pela **Vercel Inc.** (Estados Unidos). Como acontece com qualquer site, quando seu navegador pede uma página, o servidor da Vercel recebe dados técnicos da requisição, como **endereço IP, data e hora, página solicitada, navegador e sistema operacional (user agent) e página de origem (referrer)**. Esses registros servem para entregar as páginas, garantir a segurança e investigar falhas ou abusos.

- Base legal: legítimo interesse em manter o site funcionando e seguro (LGPD, art. 7º, IX).
- Quem acessa: a Vercel, como operadora de hospedagem, e eu, apenas quando necessário para diagnosticar problemas.
- Retenção: definida pela Vercel conforme o plano contratado. <!-- VERIFICAR: prazo de retenção dos logs de requisição no plano atual da Vercel e incluí-lo aqui. -->
- Política de privacidade da Vercel: https://vercel.com/legal/privacy-policy

### 3.2.1 Contagem anônima de visitas (Vercel Web Analytics)

Para saber quais páginas são mais visitadas, o site usa o **Vercel Web Analytics**. Ele não usa cookies nem grava nada no seu navegador. Cada visita é contada a partir de dados da requisição (página, origem, país, tipo de dispositivo e navegador), e a Vercel identifica visitas repetidas por um código temporário derivado da requisição, descartado em até 24 horas. Nenhum dado permite identificar você e nada é usado para publicidade.

- Base legal: legítimo interesse em entender o uso do site e melhorá-lo (LGPD, art. 7º, IX).
- Quem acessa: a Vercel, como operadora, e eu, apenas em números agregados.
- Mais detalhes: https://vercel.com/docs/analytics/privacy-policy

### 3.3 Anúncios do Google AdSense (somente com seu consentimento)

O site exibe anúncios do **Google AdSense**, fornecido pela Google LLC (Estados Unidos) e, no Espaço Econômico Europeu e na Suíça, pela Google Ireland Limited.

**Nada é carregado sem a sua escolha.** Na primeira visita, os espaços de anúncio aparecem vazios e o site mostra um aviso com três opções de mesmo destaque: **Recusar**, **Personalizar** e **Aceitar**. Em "Personalizar", a categoria Publicidade vem desligada. Nenhuma opção vem pré-marcada e continuar navegando não vale como consentimento.

- **Se você recusar:** o script do Google nunca é carregado, nenhum cookie de publicidade é gravado e nenhum dado seu é enviado ao Google por meio de anúncios. Os espaços de anúncio deixam de ser exibidos. O conteúdo do site continua inteiramente disponível.
- **Se você aceitar:** o navegador carrega o script do AdSense, a partir de `pagead2.googlesyndication.com`. A partir daí, o Google e seus parceiros podem ler e gravar cookies e identificadores semelhantes no seu navegador, usar *web beacons* e coletar seu endereço IP e informações do dispositivo para veicular anúncios, limitar a frequência de exibição, medir resultados e prevenir fraudes. <!-- VERIFICAR: lista dos principais cookies gravados (ex.: `__gads`, `__gpi`, `__eoi`, `IDE`) conferida em produção. -->

Texto exigido pelo Google:

> Fornecedores terceiros, incluindo o Google, usam cookies para veicular anúncios com base em visitas anteriores do usuário a este site ou a outros sites. Com o uso de cookies de publicidade, o Google e seus parceiros podem veicular anúncios para você com base nas suas visitas a este site e/ou a outros sites na Internet.

Você pode desativar a publicidade personalizada nas **Configurações de anúncios do Google**: https://adssettings.google.com. Também é possível desativar o uso de cookies de publicidade personalizada de fornecedores terceiros em https://www.aboutads.info/choices.

Para saber como o Google usa os dados quando você visita sites que usam os serviços dele, consulte **"Como o Google usa informações de sites ou apps que utilizam nossos serviços"**: https://policies.google.com/technologies/partner-sites. A política de privacidade do Google está em https://policies.google.com/privacy.

- Base legal: **consentimento** (LGPD, art. 7º, I), que você pode revogar a qualquer momento (art. 8º, §5º).
- Eu não recebo do Google dados que identifiquem você. Recebo apenas relatórios agregados, como número de exibições, cliques e receita.
- Eu não escolho os anúncios exibidos um a um, e exibir um anúncio não significa recomendar o produto anunciado.

### 3.4 Visitantes do Espaço Econômico Europeu, Reino Unido e Suíça

Nessas regiões, a lei exige que o consentimento para anúncios seja coletado por uma plataforma certificada no padrão IAB TCF. Por isso, **depois que você aceita no aviso do site**, o próprio Google exibe uma segunda mensagem, a plataforma de gestão de consentimento (CMP) do Google, na qual você escolhe por finalidade e por parceiro. Os anúncios respeitam essa escolha: personalizados, não personalizados, limitados ou nenhum.

- Esse CMP pode gravar cookies próprios para lembrar sua escolha. <!-- VERIFICAR: nomes e duração dos cookies do CMP do Google (ex.: `FCCDCF`, `FCNEC`) conferidos em produção. -->
- A lista de parceiros de tecnologia de anúncios aparece na própria mensagem do Google.
- Você pode alterar essa escolha pelo link "Preferências de privacidade" no rodapé.
- Para visitantes dessas regiões, a base legal é o consentimento (art. 6(1)(a) do GDPR/UK GDPR) para anúncios e o legítimo interesse (art. 6(1)(f)) para os registros técnicos de hospedagem. Você tem os direitos de acesso, retificação, apagamento, limitação, portabilidade, oposição e de apresentar reclamação à autoridade de proteção de dados do seu país.

### 3.5 Visitantes de estados dos EUA com leis de privacidade

Para visitantes de estados norte-americanos com leis estaduais de privacidade do consumidor (como a Califórnia), o Google pode exibir, **depois que você aceita no aviso do site**, uma mensagem que permite recusar a "venda" ou o "compartilhamento" de informações pessoais para publicidade direcionada (*Do Not Sell or Share My Personal Information*). Ao recusar nessa mensagem, o Google passa a tratar seus dados de forma restrita. Recusar no aviso do próprio site é ainda mais amplo: nenhum script de anúncios é carregado. Eu não vendo dados pessoais em troca de dinheiro. <!-- VERIFICAR: texto e comportamento da mensagem "Regulamentações de estados dos EUA" publicada em AdSense → Privacidade e mensagens. -->

### 3.6 Contato por e-mail

Se você me escrever, recebo seu endereço de e-mail, seu nome (se aparecer na mensagem) e o conteúdo enviado. Uso esses dados apenas para responder e para manter o histórico da conversa.

- Base legal: legítimo interesse em atender a sua solicitação (LGPD, art. 7º, IX) ou exercício regular de direitos e atendimento de pedidos de titulares (art. 7º, VI, e art. 18).
- O e-mail é hospedado no Gmail (Google). Política do Google: https://policies.google.com/privacy.
- Retenção: enquanto for necessário para tratar o assunto. Se você pedir, apago a conversa, salvo quando precisar guardá-la para cumprir obrigação legal ou defender direitos. <!-- VERIFICAR: definir prazo máximo de guarda, ex. 2 anos. -->

### 3.7 Doações por Pix e PayPal

Doações são feitas fora deste site. O botão de PayPal abre o site do PayPal, e a chave Pix é usada no aplicativo do seu banco. **O site não recebe, não vê e não armazena nenhum dado de pagamento**, como número de cartão, senha ou dados bancários.

Como destinatário da doação, porém, eu recebo do PayPal ou do meu banco as informações que esses serviços mostram a quem recebe uma transferência, como **nome do pagador, valor, data** e, conforme o serviço, **e-mail (PayPal)** ou **instituição e parte do CPF (Pix)**. Uso esses dados apenas para controle financeiro e para cumprir obrigações legais, inclusive tributárias.

- Base legal: cumprimento de obrigação legal ou regulatória (LGPD, art. 7º, II) e legítimo interesse (art. 7º, IX). <!-- VERIFICAR com o dono. -->
- Esses dados não são publicados nem compartilhados com terceiros, exceto quando a lei exigir.
- PayPal: https://www.paypal.com/br/legalhub/privacy-full. No Pix, vale a política do seu banco.

### 3.8 Links para outros sites

O site tem links para o GitHub (código-fonte e downloads), PayPal e outros sites externos. Ao clicar, você sai deste site e passa a valer a política de privacidade do site visitado. O GitHub, por exemplo, registra acessos e downloads conforme a política dele: https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement.

## 4. Como mudar ou retirar seu consentimento

- Clique em **"Preferências de privacidade"**, no rodapé de qualquer página, e escolha de novo. Retirar o consentimento é tão simples quanto dar.
- Se você tinha aceitado e passar a recusar (em "Recusar" ou desligando Publicidade em "Personalizar"), a página é recarregada para descarregar o script de anúncios. Os cookies que o Google já tinha gravado podem continuar no navegador até expirarem; você pode apagá-los nas configurações do navegador.
- No Espaço Econômico Europeu, Reino Unido e Suíça, quando os anúncios já foram carregados na página, o mesmo painel mostra o botão **"Alterar consentimento de anúncios (Google)"**, que reabre a mensagem do Google para alterar suas escolhas por finalidade e parceiro.
- Limpar os dados do site no navegador apaga todas as escolhas; o aviso aparece de novo na próxima visita.
- Por segurança jurídica, sua escolha é pedida de novo **após 12 meses** ou quando esta política mudar de versão.

Recusar ou retirar o consentimento não tem nenhuma consequência negativa: todo o conteúdo e todos os downloads continuam disponíveis.

## 5. Compartilhamento e transferência internacional

Os dados descritos acima podem ser tratados por estes terceiros, cada um com sua própria política:

- **Vercel Inc.** (EUA): hospedagem e registros técnicos.
- **Google LLC / Google Ireland Limited**: anúncios (somente com consentimento) e e-mail.
- **PayPal** e o **seu banco**: somente se você decidir doar.

Como Vercel e Google ficam nos Estados Unidos, há **transferência internacional de dados**. Ela ocorre com base nos mecanismos previstos no art. 33 da LGPD adotados por esses fornecedores, como cláusulas contratuais padrão, e, no caso dos anúncios, também com o seu consentimento específico. <!-- VERIFICAR: mecanismo de transferência indicado por Vercel e Google nos termos de cada um. -->

Não vendo, alugo ou cedo dados pessoais a ninguém.

## 6. Seus direitos (LGPD, art. 18)

Você pode, a qualquer momento e de graça, pedir:

1. confirmação de que tratamos dados seus;
2. acesso aos dados;
3. correção de dados incompletos, inexatos ou desatualizados;
4. anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a lei;
5. portabilidade dos dados a outro fornecedor;
6. eliminação dos dados tratados com base no seu consentimento;
7. informação sobre com quem compartilhamos seus dados;
8. informação sobre a possibilidade de não consentir e as consequências da recusa;
9. revogação do consentimento.

Você também pode se opor a tratamentos feitos com base em legítimo interesse, se achar que eles não respeitam a lei.

**Como exercer:** envie um e-mail para [thiagoeajds.dev@gmail.com](mailto:thiagoeajds.dev@gmail.com) dizendo o que deseja. Posso pedir alguma informação para confirmar que o pedido é seu. Respondo em formato simplificado imediatamente, sempre que possível, ou com uma declaração completa em até **15 dias**, como prevê o art. 19 da LGPD.

Uma observação honesta: como o site não tem cadastro, eu normalmente **não tenho como associar** dados a uma pessoa específica. As informações do `localStorage` ficam só no seu aparelho e você mesmo pode apagá-las. Os dados coletados pelo Google para anúncios ficam com o Google; você pode consultá-los e gerenciá-los em https://myadcenter.google.com e https://myaccount.google.com.

Se você não ficar satisfeito com a resposta, pode apresentar reclamação à **Autoridade Nacional de Proteção de Dados (ANPD)**: https://www.gov.br/anpd.

## 7. Segurança

O site é estático e servido apenas por HTTPS, com cabeçalhos de segurança (como Content Security Policy) que limitam quais scripts podem rodar. Como não há banco de dados nem formulários, não existe uma base de dados de visitantes que possa vazar. Ainda assim, nenhum sistema é totalmente imune a falhas. Se você encontrar um problema de segurança, veja como relatar na página de [Contato](/contato/).

## 8. Crianças e adolescentes

O site é voltado ao público geral interessado em software e não é dirigido a crianças. Não coleto intencionalmente dados de crianças ou adolescentes. Se você é responsável por uma criança e acredita que ela me enviou dados pessoais, escreva para o e-mail acima para que eu os apague.

## 9. Mudanças nesta política

Quando esta política mudar de forma relevante, ela ganha uma nova versão e data de vigência, e o aviso de privacidade aparece de novo para que você confirme ou altere sua escolha. Versões anteriores podem ser consultadas no histórico do repositório do site no GitHub. <!-- VERIFICAR: link do repositório público do site, se for público. -->

**Versão 1 · Vigente desde 27 de novembro de 2026**

## en

**Version 2 · Effective 28 November 2026**

This policy explains, in plain terms, what personal data is processed when you visit **Thiago.dev Projects** (https://thiagodev-projects.vercel.app), why, for how long, who it is shared with and how to exercise your rights. It describes how the site actually works. If the site changes, this policy changes with it, and you will be told.

**Summary:**

- The site has no sign-up, login, forms or comments. It only uses an anonymous visit count (Vercel Web Analytics), without cookies.
- The site stores only your theme preference and your choice about ads in your browser.
- Google ads are only loaded if you **accept**. If you decline, no advertising script is loaded and the site works normally.
- You can change your mind at any time through the **"Privacy preferences"** link in the footer of every page.

## 1. Who is responsible (controller)

The controller of the personal data processed on this site is **Thiago Araujo**, an individual based in Teresina, Piauí, Brazil.

- Privacy email: **[thiagoeajds.dev@gmail.com](mailto:thiagoeajds.dev@gmail.com)**
- GitHub: [github.com/Thiago-EAJDS](https://github.com/Thiago-EAJDS)

As a small-scale processing agent under Brazilian ANPD Resolution CD/ANPD No. 2/2022, no data protection officer is appointed; the email above is the communication channel for data subjects. <!-- VERIFY: confirm small-scale agent status; appoint a DPO if it does not apply. -->

## 2. What the site does not do

To be clear from the start, this site does **not**:

- ask for sign-up, login, name, email, ID numbers or any other data through a form;
- use Google Analytics, social media pixels or measurement tools that use cookies or identify you;
- load fonts, videos or other embedded content from third parties;
- host downloadable files (downloads live on GitHub);
- receive or process payment data;
- sell personal data.

## 3. What data is processed, why and on what legal basis

### 3.1 Local storage in your browser (`localStorage`)

The site stores only the following on your own device. This information is **not sent** to any server run by the site or to third parties:

| Key | Content | Purpose | How long it stays |
|---|---|---|---|
| `theme` | Chosen theme: `light` or `dark`. Only stored if you use the theme button; otherwise the site follows your system setting | Remember your visual preference between visits | Until you clear the site's data in your browser |
| `ads-consent` | `on` (accepted ads) or `off` (declined) | Know, before the page is shown, whether ads may be loaded | Until you change your choice or clear the site's data |
| `consent.v1` | A record in the form `{v, ads, ts, policy}`: format version (`1`), your ad choice (`true` = accepted, `false` = declined), date and time of the choice (`ts`) and the version of this policy (`v1`) | Record when and how you consented or declined, and ask again when needed | Until you change your choice or clear the site's data; you are asked again after 12 months, when this policy gets a new version, or if the record is incomplete or does not match `ads-consent` |

This information is strictly necessary for features you use (theme and consent management), so it is active even without consent to ads. Legal basis: legitimate interest in providing the features the visitor requests and the obligation to keep a record of consent (LGPD, art. 7, IX, and art. 8, §2; GDPR art. 6(1)(c) and (f) where applicable).

If your browser blocks local storage, nothing is stored: your choice applies only to the open page and the notice appears again on the next one. If JavaScript is turned off, the notice does not appear, nothing is stored and no ads are loaded.

### 3.2 Technical access logs (hosting by Vercel)

The site is hosted by **Vercel Inc.** (United States). As with any website, when your browser requests a page, Vercel's server receives technical request data such as **IP address, date and time, requested page, browser and operating system (user agent) and referring page (referrer)**. These logs are used to deliver pages, keep the site secure and investigate failures or abuse.

- Legal basis: legitimate interest in keeping the site working and secure (LGPD, art. 7, IX; GDPR art. 6(1)(f)).
- Who has access: Vercel, as hosting provider, and me, only when needed to diagnose problems.
- Retention: set by Vercel according to the plan in use. <!-- VERIFY: retention period of request logs on the current Vercel plan and state it here. -->
- Vercel's privacy policy: https://vercel.com/legal/privacy-policy

### 3.2.1 Anonymous visit count (Vercel Web Analytics)

To know which pages are visited most, the site uses **Vercel Web Analytics**. It uses no cookies and stores nothing in your browser. Each visit is counted from request data (page, referrer, country, device type and browser), and Vercel recognizes repeat visits through a temporary code derived from the request, discarded within 24 hours. None of this identifies you and nothing is used for advertising.

- Legal basis: legitimate interest in understanding and improving the site (LGPD, art. 7, IX; GDPR art. 6(1)(f)).
- Who has access: Vercel, as processor, and me, only as aggregate numbers.
- More details: https://vercel.com/docs/analytics/privacy-policy

### 3.3 Google AdSense ads (only with your consent)

The site shows ads from **Google AdSense**, provided by Google LLC (United States) and, in the European Economic Area and Switzerland, by Google Ireland Limited.

**Nothing is loaded before you choose.** On your first visit, ad spaces are empty and the site shows a notice with three equally prominent options: **Decline**, **Customize** and **Accept**. Under "Customize", the Advertising category is switched off. No option is pre-selected, and continuing to browse does not count as consent.

- **If you decline:** Google's script is never loaded, no advertising cookies are set and none of your data is sent to Google through ads. Ad spaces are no longer shown. All site content remains available.
- **If you accept:** your browser loads the AdSense script from `pagead2.googlesyndication.com`. From then on, Google and its partners may read and set cookies and similar identifiers in your browser, use web beacons and collect your IP address and device information to serve ads, cap how often they are shown, measure results and prevent fraud. <!-- VERIFY: list of main cookies set (e.g. `__gads`, `__gpi`, `__eoi`, `IDE`) checked in production. -->

Text required by Google:

> Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and/or other sites on the Internet.

You may opt out of personalized advertising in **Google Ads Settings**: https://adssettings.google.com. You can also opt out of third-party vendors' use of cookies for personalized advertising at https://www.aboutads.info/choices.

To learn how Google uses data when you visit sites that use its services, see **"How Google uses information from sites or apps that use our services"**: https://policies.google.com/technologies/partner-sites. Google's privacy policy is at https://policies.google.com/privacy.

- Legal basis: **consent** (LGPD, art. 7, I; GDPR art. 6(1)(a)), which you can withdraw at any time (LGPD, art. 8, §5).
- I do not receive data from Google that identifies you. I only receive aggregate reports such as impressions, clicks and revenue.
- I do not pick individual ads, and showing an ad does not mean I recommend the advertised product.

### 3.4 Visitors from the European Economic Area, the United Kingdom and Switzerland

In these regions, the law requires consent for ads to be collected through a platform certified under the IAB TCF standard. Therefore, **after you accept in the site's notice**, Google itself shows a second message, Google's consent management platform (CMP), where you choose by purpose and by partner. Ads follow that choice: personalized, non-personalized, limited or none.

- This CMP may set its own cookies to remember your choice. <!-- VERIFY: names and lifetime of Google CMP cookies (e.g. `FCCDCF`, `FCNEC`) checked in production. -->
- The list of ad technology partners is shown in Google's message.
- You can change that choice through the "Privacy preferences" link in the footer.
- For visitors from these regions, the legal basis is consent (GDPR/UK GDPR art. 6(1)(a)) for ads and legitimate interest (art. 6(1)(f)) for hosting logs. You have the rights of access, rectification, erasure, restriction, portability, objection and to lodge a complaint with your local data protection authority.

### 3.5 Visitors from US states with privacy laws

For visitors from US states with consumer privacy laws (such as California), Google may show, **after you accept in the site's notice**, a message that lets you opt out of the "sale" or "sharing" of personal information for targeted advertising (*Do Not Sell or Share My Personal Information*). If you opt out there, Google processes your data in a restricted way. Declining in the site's own notice goes further: no ad script is loaded at all. I do not sell personal data for money. <!-- VERIFY: wording and behavior of the "US state regulations" message published in AdSense → Privacy & messaging. -->

### 3.6 Email contact

If you write to me, I receive your email address, your name (if it appears in the message) and what you send. I use this only to reply and to keep a record of the conversation.

- Legal basis: legitimate interest in handling your request (LGPD, art. 7, IX; GDPR art. 6(1)(f)), or handling data subject requests (LGPD, art. 18; GDPR art. 6(1)(c)).
- Email is hosted on Gmail (Google). Google's policy: https://policies.google.com/privacy.
- Retention: as long as needed to deal with the matter. If you ask, I delete the conversation, unless I must keep it to meet a legal obligation or defend legal claims. <!-- VERIFY: set a maximum retention period, e.g. 2 years. -->

### 3.7 Donations via Pix and PayPal

Donations happen outside this site. The PayPal button opens PayPal's website, and the Pix key is used in your bank's app. **The site does not receive, see or store any payment data**, such as card numbers, passwords or bank details.

As the recipient of a donation, however, I receive from PayPal or my bank the information those services show to anyone receiving a transfer, such as the **payer's name, amount, date** and, depending on the service, **email address (PayPal)** or **bank and partial Brazilian taxpayer ID (Pix)**. I use this only for bookkeeping and to meet legal obligations, including tax obligations.

- Legal basis: compliance with a legal or regulatory obligation (LGPD, art. 7, II; GDPR art. 6(1)(c)) and legitimate interest (LGPD, art. 7, IX). <!-- VERIFY with owner. -->
- This data is not published or shared with third parties, except where required by law.
- PayPal: https://www.paypal.com/br/legalhub/privacy-full. For Pix, your bank's policy applies.

### 3.8 Links to other websites

The site links to GitHub (source code and downloads), PayPal and other external sites. When you click, you leave this site and the visited site's privacy policy applies. GitHub, for example, logs visits and downloads under its own policy: https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement.

## 4. How to change or withdraw your consent

- Click **"Privacy preferences"** in the footer of any page and choose again. Withdrawing consent is as easy as giving it.
- If you had accepted and now decline (with "Decline" or by switching Advertising off under "Customize"), the page reloads to unload the ad script. Cookies Google already set may remain in your browser until they expire; you can delete them in your browser settings.
- In the European Economic Area, the United Kingdom and Switzerland, once ads have been loaded on the page, the same panel shows a **"Change ad consent (Google)"** button that reopens Google's message so you can change your choices by purpose and partner.
- Clearing the site's data in your browser removes all choices; the notice appears again on your next visit.
- You are asked to choose again **after 12 months** or whenever this policy gets a new version.

Declining or withdrawing consent has no negative consequences: all content and downloads remain available.

## 5. Sharing and international transfers

The data described above may be processed by these third parties, each with its own policy:

- **Vercel Inc.** (USA): hosting and technical logs.
- **Google LLC / Google Ireland Limited**: ads (only with consent) and email.
- **PayPal** and **your bank**: only if you choose to donate.

Since Vercel and Google are based in the United States, there are **international data transfers**. They rely on the mechanisms under LGPD art. 33 (and, for European visitors, GDPR Chapter V) adopted by these providers, such as standard contractual clauses, and, for ads, also on your specific consent. <!-- VERIFY: transfer mechanism stated in Vercel's and Google's terms. -->

I do not sell, rent or hand over personal data to anyone.

## 6. Your rights

Under Brazilian law (LGPD, art. 18) you may, at any time and free of charge, request:

1. confirmation that your data is processed;
2. access to your data;
3. correction of incomplete, inaccurate or outdated data;
4. anonymization, blocking or deletion of unnecessary or excessive data, or data processed unlawfully;
5. portability of your data to another provider;
6. deletion of data processed on the basis of your consent;
7. information about who your data is shared with;
8. information about the option not to consent and the consequences of declining;
9. withdrawal of consent.

You may also object to processing based on legitimate interest if you believe it does not comply with the law. Visitors from the EEA, the UK and Switzerland also have the rights listed in section 3.4.

**How to exercise them:** email [thiagoeajds.dev@gmail.com](mailto:thiagoeajds.dev@gmail.com) saying what you want. I may ask for some information to confirm the request is yours. I reply immediately in simplified form whenever possible, or with a full statement within **15 days**, as provided by LGPD art. 19 (within one month for GDPR requests).

An honest note: since the site has no accounts, I usually **have no way to link** data to a specific person. `localStorage` data stays on your device and you can delete it yourself. Data collected by Google for ads stays with Google; you can review and manage it at https://myadcenter.google.com and https://myaccount.google.com.

If you are not satisfied with the answer, you can complain to Brazil's **National Data Protection Authority (ANPD)**: https://www.gov.br/anpd, or to your local data protection authority.

## 7. Security

The site is static and served only over HTTPS, with security headers (such as a Content Security Policy) that restrict which scripts can run. Since there is no database and no forms, there is no visitor database that could leak. Still, no system is completely immune to failure. If you find a security issue, see how to report it on the [Contact](/en/contact/) page.

## 8. Children

The site is aimed at a general audience interested in software and is not directed at children. I do not knowingly collect data from children or teenagers. If you are responsible for a child and believe they sent me personal data, email the address above and I will delete it.

## 9. Changes to this policy

When this policy changes in a meaningful way, it gets a new version and effective date, and the privacy notice appears again so you can confirm or change your choice. Previous versions can be found in the history of the site's GitHub repository. <!-- VERIFY: link to the site's repository, if public. -->

**Version 1 · Effective 27 November 2026**
