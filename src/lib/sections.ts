/** Um item do breadcrumb: rótulo e, quando tem página, o caminho dela. */
export type Crumb = { label: string; href?: string };

export type Section = { label: string; href: string };

/** Item de `useSidebarBreadcrumbs()`: categoria ou página, com rótulo e caminho. */
export type SidebarCrumb = Crumb & { type?: string; linkUnlisted?: boolean };

/** Seção de cada sidebar de `sidebars.ts`: rótulo da navbar e caminho do índice, sem o `baseUrl`. */
export const SECTIONS: Record<string, Section> = {
  overview: { label: "Sobre", href: "/overview" },
  concepts: { label: "Conceitos", href: "/concepts" },
  essays: { label: "Ensaios", href: "/essays" },
  studies: { label: "Estudos", href: "/studies" },
};

/**
 * Os mesmos itens com a barra final tirada do `href`, que é a URL canônica com `trailingSlash: false`.
 * O Docusaurus gera `.../concepts/` para categorias; no GitHub Pages esse endereço não existe.
 * A raiz (`/` ou o `baseUrl`) fica como está.
 */
export function canonicalCrumbs<T extends { href?: string }>(crumbs: readonly T[], baseUrl = "/"): T[] {
  return crumbs.map((c) =>
    !c.href || c.href === "/" || c.href === baseUrl ? c : { ...c, href: c.href.replace(/\/+$/, "") },
  );
}

/**
 * Itens visíveis do breadcrumb, depois da casinha: tira o último item (a página atual)
 * e, quando a sidebar tem seção e a página não é o índice dela, põe a seção na frente.
 * Categoria com link não listado (`linkUnlisted`) fica sem `href`, como no tema original.
 * `pathname` é o caminho da página; `baseUrl` (`/garden/`) sai dele antes da comparação.
 */
export function visibleCrumbs(
  crumbs: readonly SidebarCrumb[],
  sidebarName: string | undefined,
  pathname: string,
  baseUrl = "/",
): Crumb[] {
  const categories = crumbs.slice(0, -1).map(({ label, href, type, linkUnlisted }) => ({
    label,
    href: type === "category" && linkUnlisted ? undefined : href,
  }));
  const section = sidebarName ? SECTIONS[sidebarName] : undefined;
  const relative = pathname.startsWith(baseUrl) ? pathname.slice(baseUrl.length) : pathname.replace(/^\//, "");
  const path = `/${relative}`.replace(/\/+$/, "") || "/";
  if (!section || path === section.href) return categories;
  return [section, ...categories];
}
