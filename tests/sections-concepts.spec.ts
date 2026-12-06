import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { DOCS } from "./support/site";

/** Os 14 conceitos na ordem do índice (a ordem em que apareciam no índice de Notas). */
const CONCEPTS = [
  "few_hiccupps_heuristica",
  "testes_mutacao",
  "independencia_teste_afastamento",
  "ia_agentica_testes",
  "mcp_protocolo_contexto_modelo",
  "evals_testes_metamorficos",
  "red_teaming_ia",
  "testes_baseados_propriedades",
  "trofeu_testes_contrato",
  "test_coverage_sdlc",
  "testes_em_producao",
  "testes_guiados_observabilidade",
  "engenharia_caos_continua",
  "ambientes_efemeros",
];

/** Título e descrição do front matter do conceito. */
function frontMatter(id: string) {
  const src = readFileSync(`docs/concepts/${id}.mdx`, "utf8");
  const field = (name: string) =>
    src.match(new RegExp(`^${name}:\\s*(.+)$`, "m"))![1].trim().replace(/^["']|["']$/g, "");
  return { title: field("title"), description: field("description") };
}

test("SEC-02 os 14 conceitos abrem em concepts", async ({ request }) => {
  for (const id of CONCEPTS) {
    const res = await request.get(`${DOCS}concepts/${id}`);
    expect(res.status(), id).toBe(200);
    expect(await res.text(), id).toContain("<h1");
  }
});

test("SEC-10 concepts lista os 14 conceitos numa lista só, na ordem, com título e descrição", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto(`${DOCS}concepts`);
  await expect(page.locator("main h2")).toHaveCount(0);
  await expect(page.locator("ol.ds-contents")).toHaveCount(1);
  const rows = page.locator("ol.ds-contents > li.ds-toc-item");
  await expect(rows).toHaveCount(CONCEPTS.length);
  for (const [i, id] of CONCEPTS.entries()) {
    const fm = frontMatter(id);
    const row = rows.nth(i);
    await expect(row.locator(".ds-toc-title")).toHaveText(fm.title);
    await expect(row.locator(".ds-toc-desc")).toHaveText(fm.description);
    await expect(row.locator("a.ds-toc-title")).toHaveAttribute("href", `./concepts/${id}`);
  }
  for (const id of CONCEPTS) {
    await page.goto(`${DOCS}concepts`);
    await page.locator("a.ds-toc-title", { hasText: frontMatter(id).title }).click();
    await expect(page).toHaveURL(new RegExp(`/garden/${DOCS}concepts/${id}$`));
    await expect(page.locator("h1").first()).toContainText(frontMatter(id).title);
  }
});
