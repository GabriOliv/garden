import { expect, test } from "@playwright/test";

test("LAY-01 em 1280 px as portas dividem a linha e as etapas de Certificações também", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("overview");
  const boxes = (items: string[]) =>
    Promise.all(items.map(async (i) => (await page.locator(`main [data-item="${i}"]`).boundingBox())!));
  for (const row of [
    ["Ensaios", "Conceitos"],
    ["CTFL", "CT-TAS", "CTAL-TM"],
  ]) {
    const [first, ...others] = await boxes(row);
    let right = first.x + first.width;
    for (const [k, box] of others.entries()) {
      expect(Math.abs(box.y - first.y), row[k + 1]).toBeLessThanOrEqual(1);
      expect(Math.abs(box.width - first.width), row[k + 1]).toBeLessThanOrEqual(1);
      expect(box.x, row[k + 1]).toBeGreaterThanOrEqual(right - 1);
      right = box.x + box.width;
    }
  }
});

test("LAY-02 o chip de estágio fica na mesma linha de base dos outros chips do rodapé", async ({ page }) => {
  for (const width of [1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("essays/hawthorne_effect_on_documentation");
    const chips = page.locator('.theme-doc-footer a[rel="tag"]');
    const stage = chips.filter({ has: page.locator("svg") }).first();
    const other = chips.filter({ hasNot: page.locator("svg") }).first();
    // A base do texto de cada chip: o fim da caixa do primeiro texto visível (o nome).
    const bottom = (chip: typeof stage) =>
      chip.evaluate((el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node: Node | null;
        while ((node = walker.nextNode()) && !node.textContent!.trim());
        const range = document.createRange();
        range.selectNodeContents(node!);
        return range.getBoundingClientRect().bottom;
      });
    const [s, o] = [await stage.boundingBox(), await other.boundingBox()];
    // Só compara chips da mesma linha do rodapé.
    expect(Math.abs(s!.y - o!.y), `${width} mesma linha`).toBeLessThan(s!.height);
    expect(Math.abs((await bottom(stage)) - (await bottom(other))), `${width} linha de base`).toBeLessThanOrEqual(1);
  }
});
