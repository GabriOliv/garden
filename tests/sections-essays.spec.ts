import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { DOCS } from "./support/site";

const ESSAYS = [
  "peltzman_effect",
  "hawthorne_effect_on_documentation",
  "software_ongoing_manual_testing",
  "e2e_useful",
  "efeito_cobra_lei_goodhart",
  "flakiness_efeito_nocebo",
];

/** Título e descrição do front matter do ensaio. */
function frontMatter(id: string) {
  const src = readFileSync(`docs/essays/${id}.mdx`, "utf8");
  const field = (name: string) =>
    src.match(new RegExp(`^${name}:\\s*(.+)$`, "m"))![1].trim().replace(/^["']|["']$/g, "");
  return { title: field("title"), description: field("description") };
}

test("SEC-01 os 6 ensaios abrem em essays, e a pasta notes não existe", async ({ request }) => {
  for (const id of ESSAYS) {
    const res = await request.get(`${DOCS}essays/${id}`);
    expect(res.status(), id).toBe(200);
    expect(await res.text(), id).toContain("<h1");
  }
  expect(existsSync(join("docs", "notes"))).toBe(false);
  expect((await request.get(`${DOCS}notes`)).status()).toBe(404);
});

test("SEC-06 a navbar mostra Sobre, Conceitos, Ensaios, Estudos, Exemplos e GitHub, nessa ordem", async ({ page }) => {
  await page.goto(`${DOCS}essays`);
  await expect(page.locator(".navbar__items > a.navbar__item, .navbar__items--right > a.navbar__item")).toHaveText([
    "Sobre",
    "Conceitos",
    "Ensaios",
    "Estudos",
    "Exemplos",
    "GitHub",
  ]);
});

test("SEC-11 essays lista os 6 ensaios numa lista só, com título e descrição", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto(`${DOCS}essays`);
  await expect(page.locator("main h2")).toHaveCount(0);
  await expect(page.locator("ol.ds-contents")).toHaveCount(1);
  const rows = page.locator("ol.ds-contents > li.ds-toc-item");
  await expect(rows).toHaveCount(ESSAYS.length);
  for (const [i, id] of ESSAYS.entries()) {
    const fm = frontMatter(id);
    await expect(rows.nth(i).locator(".ds-toc-title")).toHaveText(fm.title);
    await expect(rows.nth(i).locator(".ds-toc-desc")).toHaveText(fm.description);
    await expect(rows.nth(i).locator("a.ds-toc-title")).toHaveAttribute("href", `./essays/${id}`);
  }
  for (const id of ESSAYS) {
    await page.goto(`${DOCS}essays`);
    await page.locator("a.ds-toc-title", { hasText: frontMatter(id).title }).click();
    await expect(page).toHaveURL(new RegExp(`/garden/${DOCS}essays/${id}$`));
    await expect(page.locator("h1").first()).toContainText(frontMatter(id).title);
  }
});

test("SEC-13 overview tem cards para Conceitos e Ensaios e os três cards do ISTQB nos caminhos novos", async ({ page }) => {
  await page.goto(`${DOCS}overview`);
  const href = (key: string) => page.locator(`main [data-item="${key}"] :is(h2, h3) a`);
  await expect(href("Conceitos")).toHaveAttribute("href", `/garden/${DOCS}concepts`);
  await expect(href("Ensaios")).toHaveAttribute("href", `/garden/${DOCS}essays`);
  await expect(href("CTFL")).toHaveAttribute("href", `/garden/${DOCS}studies/istqb/ctfl`);
  await expect(href("CT-TAS")).toHaveAttribute("href", `/garden/${DOCS}studies/istqb/cttas`);
  await expect(href("CTAL-TM")).toHaveAttribute("href", `/garden/${DOCS}studies/istqb/ctal-tm`);
});

test("SEC-14 a 404 tem links Sobre, Conceitos, Ensaios e Estudos para as quatro seções", async ({ page }) => {
  await page.goto("nao-existe");
  const nav = page.locator('main nav[aria-label="Seções do Garden"]');
  await expect(nav.getByRole("link")).toHaveText(["Sobre", "Conceitos", "Ensaios", "Estudos"]);
  for (const [name, path] of [
    ["Sobre", "overview"],
    ["Conceitos", "concepts"],
    ["Ensaios", "essays"],
    ["Estudos", "studies"],
  ]) {
    await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute("href", `/garden/${DOCS}${path}`);
  }
});

test("SEC-15 as sidebars de Conceitos e Ensaios listam o índice e os textos no primeiro nível, sem grupo", async ({ page }) => {
  for (const [section, count] of [["concepts", 14], ["essays", 6]] as const) {
    await page.goto(`${DOCS}${section}`);
    const menu = page.locator(".theme-doc-sidebar-menu");
    await expect(menu.locator(".theme-doc-sidebar-item-category")).toHaveCount(0);
    await expect(menu.locator("> li.theme-doc-sidebar-item-link-level-1")).toHaveCount(count + 1);
    await expect(menu.locator("> li").first().locator("a.menu__link")).toHaveAttribute("href", `/garden/${DOCS}${section}`);
  }
});
