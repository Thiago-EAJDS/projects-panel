# Cadastrar um projeto em menos de 2 minutos

Cada projeto é **um arquivo Markdown** em `src/content/projects/<slug>.md`. O build lê esse arquivo, valida tudo e gera as páginas em português e em inglês. Não há banco de dados nem painel.

> Os campos abaixo foram conferidos com o schema real em `src/content.config.ts` (27/11/2026). Se o schema mudar, ele é a fonte da verdade.

## Resumo em 4 passos

1. Copie o modelo: `cp src/content/projects/_template.md src/content/projects/meu-projeto.md` (ou use o bloco copia-e-cola abaixo).
2. Troque os valores. O `slug` tem de ser **igual ao nome do arquivo** sem `.md`.
3. Rode `npm run build`. Se algo estiver errado, o build falha e diz qual campo.
4. Rode `gitleaks git -v` e faça o commit: `Adiciona projeto meu-projeto`.

Pronto. A página aparece em `/projetos/meu-projeto` e `/en/projects/meu-projeto`.

## Modelo copia-e-cola

Salve como `src/content/projects/conversor-de-notas.md` e edite:

```markdown
---
title: Conversor de Notas
slug: conversor-de-notas
summary:
  pt: Converte notas fiscais em XML para planilhas CSV em segundos.
  en: Converts XML invoices into CSV spreadsheets in seconds.
tags: [python, csv, xml]
platforms: [windows, linux, macos, cli]
license: MIT
repoUrl: https://github.com/Thiago-EAJDS/conversor-de-notas
downloadUrl: https://github.com/Thiago-EAJDS/conversor-de-notas/releases/latest
version: 1.2.0
updatedAt: 2026-11-27
screenshots:
  - src: ./conversor-de-notas/tela-principal.png
    alt:
      pt: Janela principal com a lista de notas importadas
      en: Main window showing the list of imported invoices
featured: false
status: ativo
# disclaimer:
#   pt: Projeto não afiliado à Receita Federal.
#   en: Not affiliated with the Brazilian Federal Revenue Service.
ads: true
---

## pt

O **Conversor de Notas** lê arquivos XML de NF-e e gera um CSV pronto para o Excel.

### Como usar

1. Baixe a versão para o seu sistema.
2. Rode `conversor-de-notas pasta-com-xml/`.

## en

**Conversor de Notas** reads NF-e XML files and writes a CSV ready for Excel.

### How to use

1. Download the build for your system.
2. Run `conversor-de-notas folder-with-xml/`.
```

Se o projeto não tiver capturas de tela, use `screenshots: []` (ou apague o campo).

## Campos

O build **falha** se um campo obrigatório faltar, se o valor for inválido ou se existir um campo que o schema não conhece (erro de digitação também quebra o build, de propósito).

| Campo | Obrigatório | Formato | Observações |
|---|---|---|---|
| `title` | sim | texto | Nome exibido. Igual nos dois idiomas. |
| `slug` | sim | `kebab-case` (`a-z`, `0-9`, `-`) | **Igual ao nome do arquivo.** Vira a URL. Não mude depois de publicado (quebra links). |
| `summary.pt` / `summary.en` | sim | texto | Uma frase. Aparece no card e na descrição da página. |
| `tags` | não (padrão `[]`) | lista de textos | Ex.: `[python, cli]`. |
| `platforms` | sim (pelo menos 1) | lista | Só: `windows`, `linux`, `macos`, `android`, `ios`, `web`, `cli`. |
| `license` | sim | texto | Ex.: `MIT`, `GPL-3.0`, `Apache-2.0`. |
| `repoUrl` | sim | URL `https://` | Domínio precisa estar na allowlist (ver abaixo). |
| `downloadUrl` | sim | URL `https://` | Mesma regra. Use a página de Releases do GitHub. |
| `version` | sim | texto | Ex.: `1.2.0`. |
| `updatedAt` | sim | data `AAAA-MM-DD` | Usada para ordenar a lista e no feed RSS. |
| `screenshots` | não (padrão `[]`) | lista de `{ src, alt }` | Ver "Imagens". |
| `screenshots[].alt.pt` / `.en` | **sim, em cada imagem** | texto | Descreva o que a imagem mostra. Obrigatório por acessibilidade. |
| `featured` | não (padrão `false`) | `true`/`false` | Projetos em destaque aparecem primeiro. |
| `status` | sim | `ativo`, `beta` ou `arquivado` | Escreva em português, sem acento, exatamente assim. |
| `disclaimer.pt` / `.en` | não | texto | Aviso exibido na página (ex.: "não afiliado a…"). Se usar, preencha os dois idiomas. |
| `ads` | não (padrão `true`) | `true`/`false` | `false` remove anúncios da página do projeto. Use para conteúdo que possa conflitar com as políticas do AdSense. [CONFERIR COM SCHEMA: o `<AdSlot>` ainda não lê este campo — `src/views/ProjectView.astro`] |

## Links: a allowlist

`repoUrl` e `downloadUrl` só aceitam:

- protocolo `https://`;
- domínio listado em `contentDomains`, em `src/config/site.ts`. Hoje: **`github.com`** (só ele; subdomínios não valem).

Use o link estável do GitHub, por exemplo:

- `https://github.com/<usuario>/<repo>/releases/latest`
- `https://github.com/<usuario>/<repo>/releases/download/v1.2.0/app.zip`

**Não** use links de `objects.githubusercontent.com` ou `release-assets.githubusercontent.com`: são temporários e não estão na allowlist.

Este site **nunca hospeda arquivos de download**. Coloque o binário nas Releases do projeto.

Precisa de outro domínio (ex.: uma loja de apps)? Adicione em `contentDomains` num PR separado e explique o motivo. Cada domínio é uma decisão de confiança.

## Imagens

1. Crie a pasta `src/content/projects/<slug>/`.
2. Coloque as imagens nela (PNG, JPG ou WebP). O build otimiza e gera tamanhos responsivos.
3. Aponte o `src` com caminho **relativo ao `.md`**: `./<slug>/tela-principal.png`.

Dicas: largura de 1280 a 1920 px; sem dados pessoais visíveis (e-mails, tokens, nomes de clientes).

## Texto da página (corpo)

Depois do frontmatter, o corpo **precisa** ter exatamente duas seções, nesta forma:

```markdown
## pt

Texto em português.

## en

Text in English.
```

Regras:

- Nada de texto antes do primeiro `## pt` / `## en` (o build falha).
- As duas seções são obrigatórias e não podem estar vazias. Cada uma só pode aparecer uma vez.
- Dentro de cada seção, use `###` para subtítulos.
- Markdown comum funciona: listas, links, código, tabelas. **HTML cru é removido** pelo `rehype-sanitize`.

## Arquivos ignorados

Arquivos que começam com `_` (como `_template.md`) não viram página. Use isso para rascunhos.

## Erros comuns

| Mensagem do build | Causa | Correção |
|---|---|---|
| `id/slug mismatch` | `slug` diferente do nome do arquivo | Renomeie o arquivo ou ajuste o `slug`. |
| `slug must be kebab-case [a-z0-9-]` | Maiúscula, acento, espaço ou `_` no slug | Ex.: `Meu_Projeto` vira `meu-projeto`. |
| `must use https://` ou `domain "..." is not in the allowlist` | Link `http://` ou domínio fora da allowlist | Use `https://github.com/...`. |
| `must not contain credentials` / `must not set an explicit port` | URL com `usuario:senha@` ou `:8080` | Remova essas partes. |
| `Unrecognized key(s) in object` | Campo com nome errado (ex.: `plataforms`) | Confira a tabela de campos. |
| `Invalid enum value` | `platforms` ou `status` fora da lista | Use só os valores da tabela. |
| `missing or empty "## pt" section` | Falta a seção ou está vazia | Adicione `## pt` com texto. |
| `text before the first "## pt" / "## en" heading` | Texto solto antes das seções | Mova o texto para dentro de `## pt`/`## en`. |
| Erro de imagem não encontrada | Caminho do `src` errado | Caminho relativo ao `.md`, começando com `./`. |
