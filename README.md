# Garden

> Uma Coleção de Notas em Evolução.

Base de conhecimento sobre teste e qualidade de software, publicada como um *digital garden*.

[![Docusaurus](https://img.shields.io/badge/Docusaurus-3.9.2-blue?logo=docusaurus&style=for-the-badge)](https://docusaurus.io/)
&nbsp;&nbsp;
[![Dossier](https://img.shields.io/badge/Dossier-1.2.0-002fa7?style=for-the-badge)](https://gabrioliv.github.io/dossier/)
&nbsp;&nbsp;
[![CD Workflow](https://img.shields.io/github/actions/workflow/status/gabrioliv/garden/deploy.yml?style=for-the-badge&logo=github)](https://github.com/GabriOliv/garden/actions)
&nbsp;&nbsp;
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fgabrioliv.github.io%2Fgarden&style=for-the-badge&color=1b73ff)](https://gabrioliv.github.io/garden/)
&nbsp;&nbsp;
[![License](https://img.shields.io/github/license/gabrioliv/garden?style=for-the-badge)](LICENSE)

---

## Como o site é feito

O Garden é um site estático. Os textos são arquivos Markdown e MDX na pasta `docs`, e o Docusaurus os transforma em páginas HTML. Não há servidor nem banco de dados: o resultado do build é um conjunto de arquivos que o GitHub Pages serve.

### Tecnologias

- **Docusaurus** 3.9.2: gera o site a partir dos arquivos Markdown e MDX, com a navegação, as páginas de tags e a verificação de links quebrados.
- **React** 18: o Docusaurus e os componentes das páginas rodam sobre ele.
- **Node.js** 22: roda o Docusaurus, no container e no workflow de deploy.
- **Dossier** 1.2.0: o design system do site, descrito abaixo.
- **Mermaid**, pelo tema `@docusaurus/theme-mermaid` 3.9.2: desenha os diagramas escritos em texto dentro dos artigos.
- **KaTeX**, pelo plugin `rehype-katex` 7.0.1: renderiza as fórmulas matemáticas.
- **Playwright** 1.64.1: testa o site gerado em um navegador de verdade.
- **Docker**: roda o servidor de desenvolvimento e os testes em containers, com o Node.js e o Playwright já instalados.
- **GitHub Actions** e **GitHub Pages**: testam, constroem e publicam o site.

### O design system

O visual do Garden vem do [Dossier](https://gabrioliv.github.io/dossier/), um design system próprio. Ele chega ao site por dois caminhos. O primeiro é o pacote `@gabrioliv/dossier`, que o `package.json` baixa como arquivo `.tgz` da release da versão 1.2.0 no GitHub; os artigos importam dele os componentes React, como citações, tabelas e linhas do tempo. O segundo é a folha de estilo `docusaurus.css` do mesmo pacote, que o `docusaurus.config.ts` registra como CSS do tema do Docusaurus. Os ajustes que só o Garden precisa ficam em `src/css/custom.css`, carregado depois dela.

### Build e deploy

O Docusaurus lê a pasta `docs` e escreve o site pronto na pasta `build`. Se algum link interno estiver quebrado, o build falha, e isso impede a publicação de páginas com defeito.

A publicação é automática. Um push na branch `main` (ou um disparo manual) aciona o workflow `deploy.yml`, do GitHub Actions, com três jobs. O primeiro faz o build do site. O segundo roda a suíte do Playwright, que abre o site em um navegador e confere rotas, links, imagens, os temas claro e escuro e a acessibilidade. Os dois rodam em paralelo. O terceiro só começa depois que os dois passam, e publica o resultado no GitHub Pages, em [gabrioliv.github.io/garden](https://gabrioliv.github.io/garden/).

## Rodar, testar e publicar o seu

O passo a passo para rodar o site na sua máquina, executar os testes, publicar e fazer um fork está em [DEVELOPMENT.md](DEVELOPMENT.md).

## Licença

MIT. O texto completo está em [LICENSE](LICENSE).
