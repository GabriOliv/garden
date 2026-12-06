import { expect, test } from "@playwright/test";
import { visibleCrumbs } from "../src/lib/sections";

/** Caminho de crumbs do Docusaurus para `studies/istqb/ctfl/ctfl_01`. */
const CTFL_01 = [
  { label: "ISTQB", href: "/garden/studies/istqb" },
  { label: "CTFL", href: "/garden/studies/istqb/ctfl" },
  { label: "Capítulo 1", href: "/garden/studies/istqb/ctfl/ctfl_01" },
];

test("LIB-01 tira o último item, que é a página atual", () => {
  const visible = visibleCrumbs(CTFL_01, "defaultSidebar", "/exemplos/x");
  expect(visible).toEqual(CTFL_01.slice(0, 2));
  expect(visible.map((c) => c.label)).not.toContain("Capítulo 1");
});

test("LIB-02 põe a seção antes das categorias", () => {
  expect(visibleCrumbs(CTFL_01, "studies", "/studies/istqb/ctfl/ctfl_01")).toEqual([
    { label: "Estudos", href: "/studies" },
    ...CTFL_01.slice(0, 2),
  ]);
  const page = [{ label: "Título", href: "/garden/x" }];
  expect(visibleCrumbs(page, "concepts", "/concepts/testes_mutacao")).toEqual([{ label: "Conceitos", href: "/concepts" }]);
  expect(visibleCrumbs(page, "essays", "/essays/peltzman_effect")).toEqual([{ label: "Ensaios", href: "/essays" }]);
  expect(visibleCrumbs(page, "overview", "/overview/about")).toEqual([{ label: "Sobre", href: "/overview" }]);
  expect(visibleCrumbs([CTFL_01[0]], "studies", "/studies/istqb")).toEqual([{ label: "Estudos", href: "/studies" }]);
});

test("LIB-03 não põe a seção no índice dela", () => {
  for (const [sidebar, path] of [
    ["overview", "/overview"],
    ["concepts", "/concepts"],
    ["essays", "/essays"],
    ["studies", "/studies"],
    ["concepts", "/concepts/"],
  ]) {
    expect(visibleCrumbs([{ label: "Índice", href: `/garden${path}` }], sidebar, path)).toEqual([]);
  }
});

test("LIB-04 sidebar fora do mapa fica sem seção", () => {
  const crumbs = [{ label: "Grupo", href: "/garden/exemplos/grupo" }, { label: "Página" }];
  expect(visibleCrumbs(crumbs, "defaultSidebar", "/exemplos/grupo/pagina")).toEqual([crumbs[0]]);
  expect(visibleCrumbs(crumbs, undefined, "/exemplos/grupo/pagina")).toEqual([crumbs[0]]);
});

test("LIB-05 lista de um item só vira lista vazia", () => {
  expect(visibleCrumbs([{ label: "Exemplos", href: "/garden/exemplos" }], "defaultSidebar", "/exemplos/chrome")).toEqual([]);
});
