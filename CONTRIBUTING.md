# Como contribuir

Obrigado pelo interesse! Este guia mostra como propor mudanças no **Thiago.dev Projects**. Leia também o [`CLAUDE.md`](CLAUDE.md), que tem as regras inegociáveis do projeto.

> Encontrou uma falha de segurança? **Não abra issue pública.** Siga o [`SECURITY.md`](SECURITY.md).

## Antes de começar

- **Node.js 24 ou mais recente** (ver `engines` no `package.json`).
- **gitleaks** instalado ([releases](https://github.com/gitleaks/gitleaks/releases)) para varrer segredos antes de cada commit.
- Para mudanças grandes (nova página, nova dependência, mudança de layout), abra uma issue antes e descreva a ideia. Isso evita trabalho perdido.

## Passo a passo

1. Faça um fork e crie uma branch a partir de `main`:
   ```bash
   git switch -c corrige-link-quebrado
   ```
2. Instale as dependências **sempre** com `npm ci` (usa o `package-lock.json` exato; nunca `npm install` para instalar):
   ```bash
   npm ci
   ```
3. Se precisar de variáveis de ambiente, copie o exemplo:
   ```bash
   cp .env.example .env
   ```
   O `.env` está no `.gitignore`. **Nunca commite `.env`** nem qualquer arquivo com token, senha ou chave privada.
4. Faça a mudança e rode as verificações:
   ```bash
   npm run typecheck
   npm run lint
   npm run format:check
   npm run test:unit
   npm run build        # deve terminar sem warnings
   ```
   `npm run build` também roda a checagem de CSP e headers (`scripts/security-headers.ts`). Se ela falhar, leia a mensagem: em geral é um script inline novo ou headers fora de sincronia.
5. Rode o gitleaks **antes de cada commit**:
   ```bash
   gitleaks git -v
   ```
6. Faça o commit e abra um pull request para `main` explicando **o que** mudou e **por quê**.

## Commits

- **Pequenos e frequentes:** um assunto por commit.
- **Em português (pt-BR), no imperativo**, como quem dá uma ordem ao código:
  - ✅ `Corrige link do GitHub no rodapé`
  - ✅ `Adiciona projeto conversor-de-notas`
  - ❌ `corrigido link` · ❌ `Fix footer` · ❌ `várias mudanças`
- Primeira linha com até ~70 caracteres. Se precisar explicar, deixe uma linha em branco e escreva o corpo.

## Regras que o review vai cobrar

- **Sem backend, login, banco ou formulários.** Contato só por `mailto:` ou GitHub.
- **Zero JavaScript no cliente por padrão.** Interação só via scripts pequenos em `src/scripts/`. Nada de script inline novo, `on*=` ou `javascript:` (o build bloqueia).
- **Nunca** `set:html` com conteúdo não confiável. Markdown passa por `rehype-sanitize`.
- **Links externos** com `rel="noopener noreferrer"` e validados por `src/lib/url.ts`.
- **Nenhum arquivo de download hospedado aqui.** `repoUrl` e `downloadUrl` são `https://` em domínio da allowlist (`src/config/site.ts`).
- **Textos de interface** em `src/i18n/pt.ts` e `src/i18n/en.ts`. Toda página tem versão em pt-BR (`/`) e em inglês (`/en/`).
- **Cores e espaçamentos** só pelos tokens de `src/styles/global.css` (ver `docs/design-system.md`).
- **Acessibilidade:** mobile-first desde 320 px, alvos de toque ≥ 44×44 px, WCAG 2.2 AA.
- **Anúncios** só via `<AdSlot>`, nunca ao lado dos botões Baixar, GitHub, Pix ou PayPal.
- **Headers de segurança** iguais em `vercel.json`, `netlify.toml` e `public/_headers`. Para regenerar: `npm run build` e depois `npm run headers:write`.

## Dependências novas

Evite. Se for mesmo necessária:

- justifique no PR (o que resolve, por que não dá para fazer sem ela, tamanho, manutenção);
- versão **exata** (o `.npmrc` já usa `save-exact`);
- commite o `package-lock.json` atualizado.

## Cadastrar um projeto

Siga [`docs/adding-a-project.md`](docs/adding-a-project.md) — leva menos de 2 minutos.

## Licença

Ao contribuir, você concorda que sua contribuição será licenciada sob a [licença MIT](LICENSE).
