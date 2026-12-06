import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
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

/**
 * Toda página com breadcrumb, lida das fontes em `docs/` e `exemplos/`: rota relativa ao `baseURL`
 * e rótulo na sidebar. O rótulo é o `label` do `_category_.json` no índice de uma pasta que o tem;
 * senão, o `title` do front matter; sem `title`, o primeiro `# `.
 */
function sourcePages() {
  const root = join(__dirname, "..");
  const pages: { path: string; label: string }[] = [];
  const walk = (dir: string, route: string) => {
    for (const name of readdirSync(join(root, dir))) {
      if (name.startsWith("_") || name === "assets") continue;
      const file = join(root, dir, name);
      if (statSync(file).isDirectory()) {
        walk(join(dir, name), `${route}${name}/`);
        continue;
      }
      if (!/\.mdx?$/.test(name)) continue;
      const stem = name.replace(/\.mdx?$/, "");
      const index = stem === "README" || stem === "index";
      const path = (index ? route : `${route}${stem}`).replace(/\/$/, "");
      const category = join(root, dir, "_category_.json");
      const source = readFileSync(file, "utf-8");
      const front = source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
      const title = front.match(/^title:\s*(.+)$/m)?.[1].trim().replace(/^"(.*)"$/, "$1");
      const label =
        index && existsSync(category)
          ? (JSON.parse(readFileSync(category, "utf-8")) as { label: string }).label
          : (title ?? source.match(/^# (.+)$/m)![1].trim());
      pages.push({ path, label });
    }
  };
  walk("docs", "");
  walk("exemplos", "exemplos/");
  return pages;
}

/** Último item do `BreadcrumbList` no código-fonte da página, como um buscador o lê. */
function lastLdItem(html: string) {
  const blocks = Array.from(html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)).map(
    (m) => m[1],
  );
  const list = blocks.map((b) => JSON.parse(b)).find((j) => j["@type"] === "BreadcrumbList");
  expect(list, "BreadcrumbList").toBeTruthy();
  const items = list.itemListElement as { position: number; name: string; item: string }[];
  return items.reduce((a, b) => (b.position > a.position ? b : a));
}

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
    const last = lastLdItem(await (await page.goto(path))!.text());
    const h1 = (await page.locator("article h1").first().textContent())!.trim();
    const title = await docTitle(page);
    const texts = (await crumbs(page)).map((c) => c.text);
    const visible = (await page.locator(BREADCRUMB).innerText()).trim();
    for (const t of [h1, title, last.name]) {
      expect(t, path).not.toBe("");
      expect(texts, `${path}: ${t}`).not.toContain(t);
      expect(visible, `${path}: ${t}`).not.toContain(t);
    }
  }
});

test("CRUMB-07 a 360 px o breadcrumb cabe em uma linha", async ({ page }) => {
  // Percorre dezenas de páginas; o prazo padrão de 30 s é por teste.
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["studies/istqb/ctal-tm/ctaltm_01", ...CONCEPTS, ...ESSAYS]) {
    await page.goto(path);
    const nav = page.locator(BREADCRUMB);
    await expect(nav).toBeVisible();
    const { navHeight, tops, itemHeight, scrollWidth, clientWidth, right } = await nav.evaluate((el) => {
      const items = Array.from(el.querySelectorAll("li.breadcrumbs__item")).map((li) => li.getBoundingClientRect());
      return {
        navHeight: el.getBoundingClientRect().height,
        tops: items.map((r) => Math.round(r.top)),
        itemHeight: Math.max(...items.map((r) => r.height)),
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        right: el.getBoundingClientRect().right,
      };
    });
    // A casinha é um ícone e assenta alguns px acima do texto; uma quebra desce uma linha inteira.
    expect(tops.length, path).toBeGreaterThan(1);
    expect(Math.max(...tops) - Math.min(...tops), `${path}: ${tops}`).toBeLessThan(itemHeight / 2);
    expect(navHeight, path).toBeLessThan(itemHeight * 1.5);
    // Sem quebra, mas também sem transbordar para o lado.
    expect(scrollWidth, path).toBeLessThanOrEqual(clientWidth);
    expect(right, path).toBeLessThanOrEqual(360);
  }
});

test("CRUMB-08 JSON-LD BreadcrumbList termina na página atual, com URL e rótulo da sidebar", async ({ page }) => {
  // Percorre dezenas de páginas; o prazo padrão de 30 s é por teste.
  test.setTimeout(120_000);
  const pages = sourcePages();
  expect(pages.map((p) => p.path)).toEqual(expect.arrayContaining(["studies/istqb", "concepts/testes_mutacao", "exemplos"]));
  expect(pages.find((p) => p.path === "studies/istqb")!.label).toBe("ISTQB");
  for (const { path, label } of pages) {
    const response = await page.goto(path);
    expect(response!.status(), path).toBe(200);
    await expect(page.locator(BREADCRUMB), path).toBeVisible();
    const last = lastLdItem(await response!.text());
    const url = new URL(page.url()).pathname;
    expect(url, path).toBe(`/garden/${path}`);
    // A URL do JSON-LD é a da página, sem barra a mais: `/garden/concepts`, não `/garden/concepts/`.
    expect(new URL(last.item).pathname, path).toBe(url);
    expect(last.name, path).toBe(label);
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
