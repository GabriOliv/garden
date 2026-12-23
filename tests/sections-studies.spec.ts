import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, test } from "@playwright/test";
import { DOCS } from "./support/site";

const ISTQB = join("docs", "studies", "istqb");

/** Arquivos `.md` e `.mdx` publicados (sem `draft: true`) sob `dir`. */
function pages(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = join(dir, e.name);
    if (e.isDirectory()) return pages(full);
    if (!/\.mdx?$/.test(e.name)) return [];
    return /^draft:\s*true\s*$/m.test(readFileSync(full, "utf8")) ? [] : [full];
  });
}

/** Rota de um arquivo de `docs/`, relativa ao `baseURL`. */
const route = (file: string) =>
  `${DOCS}${relative("docs", file)
    .replace(/\.mdx?$/, "")
    .replace(/\/README$/, "")}`;

test("SEC-03 toda página do ISTQB abre em studies/istqb", async ({ request }) => {
  const files = pages(ISTQB);
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) {
    const res = await request.get(route(file));
    expect(res.status(), route(file)).toBe(200);
    expect(await res.text(), route(file)).toContain("<h1");
  }
  expect((await request.get(`${DOCS}istqb`)).status()).toBe(404);
});

test("SEC-12 studies tem link para studies/istqb", async ({ page }) => {
  await page.goto(`${DOCS}studies`);
  const link = page.locator("article").getByRole("link", { name: /ISTQB/ });
  await expect(link).toHaveAttribute("href", `/garden/${DOCS}studies/istqb`);
  await link.click();
  await expect(page).toHaveURL(new RegExp(`/garden/${DOCS}studies/istqb/?$`));
});
