# Desenvolvimento

Este guia mostra como rodar o Garden na sua máquina, testar, publicar e fazer um fork. Para saber como o site é construído, leia o [README](README.md).

## Pré-requisitos

Escolha um dos dois caminhos.

- Docker com o plugin Compose. É o caminho mais curto: a imagem já traz o Node.js 22 e as dependências.
- Node.js 22 e npm. O `package.json` aceita Node.js a partir de 18.0, mas a imagem Docker e o workflow de deploy usam o 22, e é nele que o projeto é testado.

Clone o seu fork e entre na pasta do projeto. O endereço do fork segue o padrão `https://github.com/<seu-usuario>/garden.git`.

## Rodar com Docker

O serviço `garden` do `docker-compose.yml` sobe o servidor de desenvolvimento do Docusaurus na porta 3000:

```bash
docker compose up -d garden
```

O site fica em `http://localhost:3000/garden/`. O compose liga `GARDEN_EXAMPLES=1`, então a navbar também mostra a seção "Exemplos", que não existe no site publicado.

O container guarda `node_modules` e `.docusaurus` em volumes anônimos, separados da sua pasta. Quando uma dependência mudar de versão no `package.json` (o `@gabrioliv/dossier`, por exemplo), o volume antigo continua com a versão velha. Recrie a imagem e o volume:

```bash
docker compose build garden
docker compose up -d --renew-anon-volumes garden
```

Para conferir a versão do Dossier dentro do container:

```bash
docker compose exec garden grep '"version"' node_modules/@gabrioliv/dossier/package.json
```

## Rodar com npm

Instale as dependências e inicie o servidor de desenvolvimento:

```bash
npm ci
npm start
```

O site fica em `http://localhost:3000/garden/`. Para ver a seção "Exemplos" como no Docker, defina `GARDEN_EXAMPLES=1` antes do comando.

## Build

O build de produção gera a pasta `build`. O Docusaurus falha o build se achar um link interno quebrado (`onBrokenLinks: "throw"`).

```bash
npm run build
```

Para abrir o resultado:

```bash
npm run serve
```

O build usado pelos testes inclui a seção "Exemplos" e sai em `build-test`:

```bash
npm run build:test
```

## Testes

O `npm test` roda os dois builds e depois os testes de ponta a ponta do Playwright, que abrem o site gerado em `build-test` (o build com a seção "Exemplos"):

```bash
npm test
```

Para checar os tipos do TypeScript:

```bash
npm run typecheck
```

O Playwright precisa do Chromium. Fora do Docker, instale o navegador uma vez:

```bash
npx playwright install --with-deps chromium
```

No Docker, o serviço `test` do compose usa a imagem oficial do Playwright, que já traz o navegador. Ele lê o `node_modules` da pasta do projeto, que num clone novo não existe. O serviço `garden` também deixa `node_modules` e `.docusaurus` como pastas vazias do root por causa dos volumes dele, e o usuário comum não consegue escrever nelas. O `rmdir` tira essas pastas vazias, o `npm ci` instala as dependências e o `--user` roda o container com o seu usuário (o compose assume o usuário 1000, e o bash não exporta `UID` nem `GID`):

```bash
rmdir node_modules .docusaurus 2>/dev/null; docker compose run --rm --user "$(id -u):$(id -g)" -T test npm ci
docker compose run --rm --user "$(id -u):$(id -g)" test npm test
```

## Deploy

O deploy é automático e roda no GitHub Actions, pelo arquivo `.github/workflows/deploy.yml`. O workflow dispara em dois casos:

- um push na branch `main`;
- um disparo manual (`workflow_dispatch`).

O workflow tem três jobs:

1. `build`: faz o checkout com o histórico inteiro, instala o Node.js 22.x, roda `npm ci` e `npm run build`, e envia a pasta `build` como artefato do GitHub Pages.
2. `test`: faz o checkout, instala o Node.js 22.x, roda `npm ci`, instala o Chromium do Playwright com `npx playwright install --with-deps chromium` e roda `npm test`.
3. `deploy`: espera `test` e `build` passarem, e então publica o artefato no ambiente `github-pages` com `actions/deploy-pages`.

Se algum teste falhar, o job `deploy` não roda.

Uma vez por repositório, abra Settings, Pages, e escolha "GitHub Actions" como fonte. O workflow publica por artefato, não por uma branch `gh-pages`. O job `deploy` pede as permissões `pages: write` e `id-token: write`.

O site publicado fica em `https://gabrioliv.github.io/garden/`.

## Fork

Faça o fork pelo botão do GitHub, ative o GitHub Actions no seu fork e escolha "GitHub Actions" como fonte do Pages, como na seção anterior. Depois ajuste em `docusaurus.config.ts`:

- `url`: o endereço do seu GitHub Pages, como `https://seu-usuario.github.io/`;
- `baseUrl`: o caminho do site, normalmente `/<nome-do-repositório>/`;
- `organizationName`: o seu usuário ou organização no GitHub;
- `projectName`: o nome do seu repositório;
- o link do GitHub na navbar (`themeConfig.navbar.items`, o item com `label: "GitHub"`).

Se mudar o `baseUrl`, troque também o caminho do script `/garden/js/select-text-search.js` na lista `scripts` do mesmo arquivo. Os campos `editUrl` e `algolia` ainda apontam para este repositório e para a busca dele; troque ou remova os dois. Os textos em `docs/` são deste projeto: troque-os pelos seus antes de publicar.

## Contribuindo

Abra uma issue ou um pull request no [repositório](https://github.com/GabriOliv/garden) com a sua sugestão. Antes de abrir o pull request, rode `npm test`: o mesmo comando roda no deploy.

O projeto usa a licença MIT, descrita no arquivo [LICENSE](LICENSE).
