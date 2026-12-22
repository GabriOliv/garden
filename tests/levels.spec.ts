import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

/** Os quatro níveis, com os textos e o desenho da spec `niveis-evolucao`. */
const LEVELS = [
  {
    stage: "A",
    tag: "stageA",
    name: "Semente",
    label: "Estágio A · Semente",
    reading: "Iniciais",
    definition: "Artigos em construção que começam a explorar um tema.",
    anchor: "estagio-a",
    art: "/img/dossier/stages/estagio-a-semente-dossier.svg",
    criteria: [
      "Tem tema e esboço.",
      "Pode ter tópicos soltos, frases incompletas e lacunas.",
      "As referências podem faltar.",
      "Ainda não passou por revisão.",
    ],
  },
  {
    stage: "B",
    tag: "stageB",
    name: "Broto",
    label: "Estágio B · Broto",
    reading: "Melhorados",
    definition: "Artigos que foram revisados e melhorados.",
    anchor: "estagio-b",
    art: "/img/dossier/stages/estagio-b-broto-dossier.svg",
    criteria: [
      "Todas as seções têm texto corrido.",
      "O autor revisou a nota ao menos uma vez.",
      "As fontes principais estão citadas.",
    ],
  },
  {
    stage: "C",
    tag: "stageC",
    name: "Árvore",
    label: "Estágio C · Árvore",
    reading: "Intermediários",
    definition: "Artigos que estão em um nível intermediário de revisão.",
    anchor: "estagio-c",
    art: "/img/dossier/stages/estagio-c-arvore-dossier.svg",
    criteria: [
      "Foi revisada mais de uma vez.",
      "Tem exemplo, diagrama ou figura que explica a ideia.",
      "Liga a outras notas do garden.",
      "As referências estão completas.",
    ],
  },
  {
    stage: "D",
    tag: "stageD",
    name: "Fruto",
    label: "Estágio D · Fruto",
    reading: "Completos",
    definition: "Artigos que estão maduros e completos.",
    anchor: "estagio-d",
    art: "/img/dossier/stages/estagio-d-fruto-dossier.svg",
    criteria: [
      "Não tem lacuna conhecida.",
      "Texto, figuras e referências foram conferidos numa revisão final.",
      "Só muda com correção ou fonte nova.",
    ],
  },
] as const;

/** Níveis com página de tag: nenhuma nota usa `stageC` hoje. */
const PUBLISHED = LEVELS.filter((l) => l.tag !== "stageC");

const source = (path: string) => readFileSync(path, "utf8");

test("SRC-01 STAGES guarda o desenho e os critérios de cada nível", () => {
  const stages = source("src/lib/stages.ts");
  for (const { art, criteria } of LEVELS) {
    expect(stages).toContain(`"${art}"`);
    for (const c of criteria) expect(stages).toContain(`"${c}"`);
  }
});

test("SRC-02 DocTagDocListPage não tem caminho próprio de desenho", () => {
  const theme = source("src/theme/DocTagDocListPage/index.tsx");
  expect(theme).not.toContain("/img/dossier/stages/");
  expect(theme).not.toMatch(/estagio-[a-d]-/);
  expect(theme).toContain("STAGES");
});

test("SRC-05 Como funcionam os níveis leva à seção do nível", async ({ page }) => {
  for (const { tag, anchor, label } of PUBLISHED) {
    await page.goto(`tags/${tag}`);
    await page.getByRole("link", { name: "Como funcionam os níveis", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/garden/overview/niveis#${anchor}$`));
    await expect(page.locator(`h2#${anchor}`)).toHaveText(label);
    await expect(page.locator(`h2#${anchor}`)).toBeInViewport();
  }
});

test("SRC-04 a página da tag stageB mostra o desenho do Broto sob o título", async ({ page }) => {
  await page.goto("tags/stageB");
  const h1 = page.locator("main header h1");
  const art = page.locator('main header img[src$="/img/dossier/stages/estagio-b-broto-dossier.svg"]');
  await expect(art).toBeVisible();
  const [title, image] = [await h1.boundingBox(), await art.boundingBox()];
  expect(image!.y).toBeGreaterThanOrEqual(title!.y + title!.height);
});

const LEVELS_PAGE = "overview/niveis";
const EMOJI = /\p{Extended_Pictographic}/u;
/** Banner do topo: o `alt` é o `<title>` do SVG; o `src` leva hash do webpack ou vira `data:` URI. */
const BANNER = "banner-niveis-evolucao-dossier";
const BANNER_TITLE = "Os quatro níveis de evolução com os riscos de construção";
const banner = (page: Page) => page.locator("article").getByRole("img", { name: BANNER_TITLE, exact: true });

/** O `src` é o arquivo do banner: o nome com hash, ou um `data:` URI com o `<title>` dele. */
const expectBannerFile = async (page: Page) => {
  const src = (await banner(page).getAttribute("src"))!;
  const svg = src.startsWith("data:image/svg+xml;base64,") ? Buffer.from(src.split(",")[1], "base64").toString("utf8") : src;
  expect(svg.includes(`/${BANNER}`) || svg.includes(`>${BANNER_TITLE} — estilo Dossier</title>`), src.slice(0, 80)).toBe(true);
};

/** Imagens visíveis do `article` acima da legenda. */
const topImages = (page: Page) =>
  page.evaluate(() => {
    const legend = document.querySelector("main [data-stage]")!.getBoundingClientRect().top;
    return Array.from(document.querySelectorAll("article img"))
      .filter((i) => i.getClientRects().length > 0 && i.getBoundingClientRect().bottom <= legend)
      .map((i) => i.getAttribute("alt"));
  });

test("LVL-10 LVL-11 o alt do banner é o <title> do SVG", () => {
  expect(source(`static/img/dossier/${BANNER}.svg`)).toContain(`>${BANNER_TITLE} — estilo Dossier</title>`);
});

/** Seção cujo h2 tem a âncora do nível. */
const section = (page: Page, anchor: string) =>
  page.locator("article section", { has: page.locator(`h2#${anchor}`) });

test("LVL-01 overview/niveis mostra o título Níveis de Evolução", async ({ page }) => {
  await page.goto(LEVELS_PAGE);
  await expect(page.locator("article h1")).toHaveText("Níveis de Evolução");
});

for (const [id, width] of [["LVL-10", 1280], ["LVL-11", 360]] as const) {
  test(`${id} a ${width} px, só o banner-niveis-evolucao no topo, inteiro e sem distorção`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(LEVELS_PAGE);
    await expect(banner(page)).toBeVisible();
    await expect.poll(() => banner(page).evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    await expectBannerFile(page);
    expect(await topImages(page)).toEqual([BANNER_TITLE]);
    const box = (await banner(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    const [, , vw, vh] = source(`static/img/dossier/${BANNER}.svg`).match(/viewBox="([^"]+)"/)![1].split(" ").map(Number);
    expect(box.width / box.height).toBeCloseTo(vw / vh, 1);
  });
}

test("LVL-04 legenda com A, B, C, D: ícone de 48 px, nome com link para a tag, leitura e definição", async ({ page }) => {
  await page.goto(LEVELS_PAGE);
  const items = page.locator("main [data-stage]");
  await expect(items).toHaveCount(4);
  for (const [i, { stage, tag, name, reading, definition }] of LEVELS.entries()) {
    const item = items.nth(i);
    await expect(item).toHaveAttribute("data-stage", stage);
    await expect(item.getByRole("link", { name, exact: true })).toHaveAttribute("href", `/garden/tags/${tag}`);
    await expect(item.getByText(reading, { exact: true })).toBeVisible();
    await expect(item.getByText(definition, { exact: true })).toBeVisible();
    const box = await item.locator("svg").first().boundingBox();
    expect([box?.width, box?.height]).toEqual([48, 48]);
  }
});

test("LVL-05 quatro seções em ordem, com o label da tag no título e âncora estagio-a a estagio-d", async ({ page }) => {
  await page.goto(LEVELS_PAGE);
  await expect(page.locator("article h2")).toHaveText(LEVELS.map((l) => l.label));
  for (const [i, { anchor }] of LEVELS.entries()) {
    await expect(page.locator("article h2").nth(i)).toHaveAttribute("id", anchor);
  }
});

test("LVL-06 cada seção: ícone de 48 px com o nome do nível, leitura, definição e critérios", async ({ page }) => {
  await page.goto(LEVELS_PAGE);
  for (const { anchor, label, reading, definition, criteria } of LEVELS) {
    const s = section(page, anchor);
    const icon = s.getByRole("img", { name: label, exact: true });
    await expect(icon).toBeVisible();
    const box = await icon.boundingBox();
    expect([box?.width, box?.height]).toEqual([48, 48]);
    await expect(s.getByText(reading, { exact: true })).toBeVisible();
    await expect(s.getByText(definition, { exact: true })).toBeVisible();
    await expect(s.locator("li")).toHaveText([...criteria]);
  }
});

test("LVL-07 cada seção mostra o desenho de construção do nível", async ({ page }) => {
  await page.goto(LEVELS_PAGE);
  for (const { anchor, art } of LEVELS) {
    const img = section(page, anchor).locator(`img[src$="${art}"]`);
    await expect(img).toBeVisible();
    expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  }
});

test("LVL-09 a página Níveis de Evolução não tem emoji", async ({ page }) => {
  await page.goto(LEVELS_PAGE);
  expect(await page.locator("article").evaluate((a) => a.outerHTML)).not.toMatch(EMOJI);
  expect(await page.title()).not.toMatch(EMOJI);
});

test("SRC-03 niveis.mdx não repete nome, leitura, definição, critérios nem desenho", () => {
  const mdx = source("docs/overview/niveis.mdx");
  expect(mdx).toContain("<StageLevels />");
  expect(mdx).not.toContain("/img/dossier/stages/");
  for (const { name, reading, definition, criteria } of LEVELS) {
    for (const text of [name, reading, definition, ...criteria]) expect(mdx).not.toContain(text);
  }
});

/** StageIcon no texto do documento, fora da linha de meta do título e do rodapé de tags (STAGE-12). */
const bodyStageIcons = (page: Page) =>
  page
    .locator("article svg.ds-stage")
    .evaluateAll((svgs) => svgs.filter((s) => !s.closest("header.ds-header, footer")).length);

/** Texto do documento, sem a linha de meta do título e o rodapé de tags, que mostram o nível do próprio documento. */
const bodyText = (page: Page) =>
  page.locator("article").evaluate((a) => {
    const copy = a.cloneNode(true) as Element;
    copy.querySelectorAll("header.ds-header, footer").forEach((el) => el.remove());
    return copy.textContent ?? "";
  });

test("ORIG-01 o Sobre não tem Organização dos Conteúdos, tabela de níveis, StageIcon nem link para a página nova", async ({ page }) => {
  await page.goto("overview/about");
  await expect(page.locator("article h1")).toHaveText("Sobre o Projeto");
  await expect(page.locator("article h2", { hasText: "Organização dos Conteúdos" })).toHaveCount(0);
  const text = await bodyText(page);
  for (const { label, reading, definition } of LEVELS) {
    await expect(page.locator("article table", { hasText: reading })).toHaveCount(0);
    expect(text).not.toContain(label);
    expect(text).not.toContain(definition);
  }
  expect(await bodyStageIcons(page)).toBe(0);
  await expect(page.locator('article a[href*="/overview/niveis"]')).toHaveCount(0);
});

test("ORIG-02 o Next do Sobre abre Níveis de Evolução", async ({ page }) => {
  await page.goto("overview/about");
  await page.locator("nav.pagination-nav a.pagination-nav__link--next").click();
  await expect(page).toHaveURL(/\/garden\/overview\/niveis$/);
  await expect(page.locator("article h1")).toHaveText("Níveis de Evolução");
});

test("ORIG-03 Comece a Leitura não tem Organização por Evolução, legenda, StageIcon nem link para a página nova", async ({ page }) => {
  await page.goto("overview");
  await expect(page.locator("article h2", { hasText: "Organização por Evolução" })).toHaveCount(0);
  await expect(page.locator("main [data-stage]")).toHaveCount(0);
  const text = await bodyText(page);
  for (const { label, definition } of LEVELS) {
    expect(text).not.toContain(label);
    expect(text).not.toContain(definition);
  }
  expect(await bodyStageIcons(page)).toBe(0);
  await expect(page.locator('article a[href*="/overview/niveis"]')).toHaveCount(0);
});
