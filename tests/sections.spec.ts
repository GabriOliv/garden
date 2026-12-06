import { expect, test } from "@playwright/test";
import { canonicalCrumbs, visibleCrumbs } from "../src/lib/sections";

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

test("LIB-06 tira o baseUrl do caminho atual", () => {
  const page = [{ label: "Título", href: "/garden/concepts/testes_mutacao" }];
  expect(visibleCrumbs(page, "concepts", "/garden/concepts/testes_mutacao", "/garden/")).toEqual([
    { label: "Conceitos", href: "/concepts" },
  ]);
  expect(visibleCrumbs([{ label: "Conceitos", href: "/garden/concepts" }], "concepts", "/garden/concepts", "/garden/")).toEqual([]);
});

test("LIB-07 índice de seção com e sem barra no fim", () => {
  const index = [{ label: "Estudos", href: "/garden/studies" }];
  for (const path of ["/garden/studies", "/garden/studies/"]) {
    expect(visibleCrumbs(index, "studies", path, "/garden/"), path).toEqual([]);
  }
});

test("LIB-08 categoria com link não listado fica sem href", () => {
  const crumbs = [
    { type: "category", label: "Oculta", href: "/garden/studies/oculta", linkUnlisted: true },
    { type: "category", label: "CTFL", href: "/garden/studies/istqb/ctfl" },
    { type: "link", label: "Capítulo 1", href: "/garden/studies/istqb/ctfl/ctfl_01" },
  ];
  const visible = visibleCrumbs(crumbs, "studies", "/garden/studies/oculta/ctfl/ctfl_01", "/garden/");
  expect(visible.map((c) => c.label)).toEqual(["Estudos", "Oculta", "CTFL"]);
  expect(visible[1].href).toBeUndefined();
  expect(visible[2].href).toBe("/garden/studies/istqb/ctfl");
});

test("LIB-09 JSON-LD usa a URL canônica: tira a barra final, menos na raiz", () => {
  const crumbs = [
    { label: "Conceitos", href: "/garden/concepts/" },
    { label: "Capítulo 1", href: "/garden/studies/istqb/ctfl/ctfl_01" },
    { label: "Início", href: "/garden/" },
    { label: "Sem link" },
  ];
  const out = canonicalCrumbs(crumbs, "/garden/");
  expect(out.map((c) => c.href)).toEqual([
    "/garden/concepts",
    "/garden/studies/istqb/ctfl/ctfl_01",
    "/garden/",
    undefined,
  ]);
  expect(canonicalCrumbs([{ label: "Raiz", href: "/" }])[0].href).toBe("/");
  // Não muda a lista de entrada, que o breadcrumb visível ainda usa.
  expect(crumbs[0].href).toBe("/garden/concepts/");
});
