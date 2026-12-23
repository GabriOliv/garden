import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { DOCS, PAGES } from "./support/site";

const SIDEBAR = ".theme-doc-sidebar-menu a.menu__link";

test("SEC-04 Comece a Leitura abre em overview e Sobre o Projeto em overview/about", async ({ page }) => {
  await page.goto(PAGES.start);
  await expect(page.locator("h1").first()).toContainText("Comece a Leitura");
  await page.goto(PAGES.about);
  await expect(page.locator("h1").first()).toContainText("Sobre o Projeto");
});

test("SEC-07 Sobre na navbar abre overview", async ({ page }) => {
  await page.goto(PAGES.home);
  const sobre = page.locator(".navbar").getByRole("link", { name: "Sobre", exact: true });
  await expect(sobre).toHaveAttribute("href", `/garden/${DOCS}overview`);
  await sobre.click();
  await expect(page).toHaveURL(new RegExp(`/garden/${DOCS}overview/?$`));
});

test("SEC-08 LVL-08 a sidebar de Sobre lista Comece a Leitura, Sobre o Projeto e Níveis de Evolução, nessa ordem", async ({ page }) => {
  await page.goto(PAGES.start);
  await expect(page.locator(SIDEBAR)).toHaveText(["Comece a Leitura", "Sobre o Projeto", "Níveis de Evolução"]);
});

test("SEC-18 overview/getting_started mostra a 404", async ({ page }) => {
  await page.goto(`${DOCS}overview/getting_started`);
  await expect(page.locator("main section.ds-errnote .ds-errnote-code")).toContainText("404");
});

test("DEV-12 docs não tem getting_started.mdx", () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name)) : [e.name],
    );
  expect(existsSync("docs")).toBe(true);
  expect(walk("docs")).not.toContain("getting_started.mdx");
});
