import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, test } from "@playwright/test";
import { PAGES } from "./support/site";

/** Arquivos `.md` e `.mdx` publicados (sem `draft: true`) sob `dir`. */
const docFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = join(dir, e.name);
    if (e.isDirectory()) return docFiles(full);
    if (!/\.mdx?$/.test(e.name)) return [];
    return /^draft:\s*true\s*$/m.test(readFileSync(full, "utf8")) ? [] : [full];
  });

/** Rota de um arquivo de `docs/`, sem o prefixo `/docs`. */
const route = (file: string) =>
  relative("docs", file)
    .replace(/\.mdx?$/, "")
    .replace(/(^|\/)README$/, "");

test("SEC-05 URLs sob /garden/docs mostram a 404", async ({ page }) => {
  for (const path of ["docs/overview", "docs/concepts", "docs/concepts/testes_mutacao", "docs/essays/peltzman_effect", "docs/studies/istqb/ctfl", "docs/tags/stageB", "docs/notes"]) {
    await page.goto(path);
    await expect(page.locator("main section.ds-errnote .ds-errnote-code"), path).toContainText("404");
  }
});

test("SEC-09 o botão Comece a Leitura da home abre overview", async ({ page }) => {
  await page.goto(PAGES.home);
  await page.locator("main").getByRole("link", { name: "Comece a Leitura" }).click();
  await expect(page).toHaveURL(/\/garden\/overview\/?$/);
  await expect(page.locator("h1").first()).toContainText("Comece a Leitura");
});

test("SEC-17 o build usa onBrokenLinks throw e nenhuma página tem imagem quebrada", async ({ page }) => {
  test.setTimeout(240_000);
  expect(readFileSync("docusaurus.config.ts", "utf8")).toMatch(/onBrokenLinks:\s*"throw"/);
  const routes = ["", ...docFiles("docs").map(route)];
  expect(routes.length).toBeGreaterThan(30);
  for (const path of routes) {
    await page.goto(path);
    await page.waitForLoadState("load");
    // As imagens do Docusaurus são `loading="lazy"`: força o carregamento das visíveis (as `mobileOnly` ficam ocultas).
    const broken = await page.locator("img").evaluateAll(async (imgs) => {
      const shown = (imgs as HTMLImageElement[]).filter((i) => i.getClientRects().length > 0);
      await Promise.all(
        shown.map((i) => {
          i.loading = "eager";
          return i.complete
            ? undefined
            : new Promise((done) => {
                i.addEventListener("load", done, { once: true });
                i.addEventListener("error", done, { once: true });
                setTimeout(done, 8000);
              });
        }),
      );
      return shown.filter((i) => i.naturalWidth === 0).map((i) => i.src);
    });
    expect(broken, path).toEqual([]);
  }
});
