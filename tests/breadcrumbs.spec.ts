import { readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const BREADCRUMB = "nav.theme-doc-breadcrumbs";

/** Slugs dos `.mdx` de uma seção de `docs/`. */
const slugs = (section: string) =>
  readdirSync(join(__dirname, "..", "docs", section))
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => `${section}/${f.replace(/\.mdx$/, "")}`);

const CONCEPTS = slugs("concepts");
const ESSAYS = slugs("essays");

/** Itens do breadcrumb depois da casinha, com texto e `href`; confere que o primeiro é a casinha. */
async function crumbs(page: Page) {
  const nav = page.locator(BREADCRUMB);
  await expect(nav).toBeVisible();
  const items = nav.locator("li.breadcrumbs__item");
  await expect(items.first().locator("a.breadcrumbs__link")).toHaveAttribute("href", "/garden/");
  const rest = await items.evaluateAll((lis) =>
    lis.slice(1).map((li) => ({
      text: (li.textContent ?? "").trim(),
      href: li.querySelector("a")?.getAttribute("href") ?? null,
    })),
  );
  return rest;
}

/** Título da página: o da aba, sem o nome do site. Espera a aba sair do "Garden" da hidratação. */
async function docTitle(page: Page) {
  await expect(page).toHaveTitle(/^.+ \| Garden$/);
  return (await page.title()).replace(/ \| Garden$/, "").trim();
}

test("CRUMB-01 conceito: casinha e Conceitos", async ({ page }) => {
  expect(CONCEPTS).toHaveLength(14);
  for (const path of CONCEPTS) {
    await page.goto(path);
    expect(await crumbs(page), path).toEqual([{ text: "Conceitos", href: "/garden/concepts" }]);
  }
  await page.locator(BREADCRUMB).getByRole("link", { name: "Conceitos" }).click();
  await expect(page).toHaveURL(/\/garden\/concepts$/);
});

test("CRUMB-02 ensaio: casinha e Ensaios", async ({ page }) => {
  expect(ESSAYS).toHaveLength(6);
  for (const path of ESSAYS) {
    await page.goto(path);
    expect(await crumbs(page), path).toEqual([{ text: "Ensaios", href: "/garden/essays" }]);
  }
  await page.locator(BREADCRUMB).getByRole("link", { name: "Ensaios" }).click();
  await expect(page).toHaveURL(/\/garden\/essays$/);
});

test("CRUMB-03 ctfl_01: casinha, Estudos, ISTQB e CTFL, cada um com link", async ({ page }) => {
  const expected = [
    { text: "Estudos", href: "/garden/studies" },
    { text: "ISTQB", href: "/garden/studies/istqb" },
    { text: "CTFL", href: "/garden/studies/istqb/ctfl" },
  ];
  for (const { text, href } of expected) {
    await page.goto("studies/istqb/ctfl/ctfl_01");
    expect(await crumbs(page)).toEqual(expected);
    await page.locator(BREADCRUMB).getByRole("link", { name: text, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  }
});

test("CRUMB-04 Sobre o Projeto: casinha e Sobre", async ({ page }) => {
  await page.goto("overview/about");
  expect(await crumbs(page)).toEqual([{ text: "Sobre", href: "/garden/overview" }]);
  await page.locator(BREADCRUMB).getByRole("link", { name: "Sobre", exact: true }).click();
  await expect(page).toHaveURL(/\/garden\/overview$/);
});

test("CRUMB-05 índices de seção: só a casinha", async ({ page }) => {
  for (const path of ["concepts", "essays", "studies", "overview"]) {
    await page.goto(path);
    expect(await crumbs(page), path).toEqual([]);
  }
});

test("CRUMB-06 o breadcrumb nunca mostra o título da página", async ({ page }) => {
  const paths = [
    "concepts/testes_mutacao",
    "essays/peltzman_effect",
    "studies/istqb/ctfl/ctfl_01",
    "studies/istqb/ctal-tm/ctaltm_01",
    "studies/istqb/ctfl",
    "studies/istqb",
    "overview/about",
    "concepts",
    "studies",
  ];
  for (const path of paths) {
    await page.goto(path);
    const h1 = (await page.locator("article h1").first().textContent())!.trim();
    const title = await docTitle(page);
    const texts = (await crumbs(page)).map((c) => c.text);
    const visible = (await page.locator(BREADCRUMB).innerText()).trim();
    for (const t of [h1, title]) {
      expect(t, path).not.toBe("");
      expect(texts, `${path}: ${t}`).not.toContain(t);
      expect(visible, `${path}: ${t}`).not.toContain(t);
    }
  }
});

test("CRUMB-07 a 360 px o breadcrumb cabe em uma linha", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["studies/istqb/ctal-tm/ctaltm_01", ...CONCEPTS, ...ESSAYS]) {
    await page.goto(path);
    const nav = page.locator(BREADCRUMB);
    await expect(nav).toBeVisible();
    const { navHeight, tops, itemHeight } = await nav.evaluate((el) => {
      const items = Array.from(el.querySelectorAll("li.breadcrumbs__item")).map((li) => li.getBoundingClientRect());
      return {
        navHeight: el.getBoundingClientRect().height,
        tops: items.map((r) => Math.round(r.top)),
        itemHeight: Math.max(...items.map((r) => r.height)),
      };
    });
    // A casinha é um ícone e assenta alguns px acima do texto; uma quebra desce uma linha inteira.
    expect(tops.length, path).toBeGreaterThan(1);
    expect(Math.max(...tops) - Math.min(...tops), `${path}: ${tops}`).toBeLessThan(itemHeight / 2);
    expect(navHeight, path).toBeLessThan(itemHeight * 1.5);
  }
});

test("CRUMB-08 JSON-LD BreadcrumbList termina no título da página", async ({ page }) => {
  for (const path of [
    "concepts/testes_mutacao",
    "essays/peltzman_effect",
    "studies/istqb/ctfl/ctfl_01",
    "overview/about",
    "concepts",
  ]) {
    // O código-fonte da página, como um buscador o lê.
    const html = await (await page.goto(path))!.text();
    const blocks = Array.from(html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)).map((m) => m[1]);
    const list = blocks.map((b) => JSON.parse(b)).find((j) => j["@type"] === "BreadcrumbList");
    expect(list, path).toBeTruthy();
    const items = list.itemListElement as { position: number; name: string }[];
    const last = items.reduce((a, b) => (b.position > a.position ? b : a));
    expect(last.name, path).toBe(await docTitle(page));
  }
});

test("CRUMB-09 páginas de Exemplos também omitem o título", async ({ page }) => {
  for (const path of ["exemplos", "exemplos/chrome", "exemplos/diagramas"]) {
    await page.goto(path);
    const h1 = (await page.locator("article h1").first().textContent())!.trim();
    const title = await docTitle(page);
    const visible = (await page.locator(BREADCRUMB).innerText()).trim();
    await crumbs(page);
    for (const t of [h1, title]) {
      expect(t, path).not.toBe("");
      expect(visible, `${path}: ${t}`).not.toContain(t);
    }
  }
});
