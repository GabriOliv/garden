/** Um item do breadcrumb: rótulo e, quando tem página, o caminho dela. */
export type Crumb = { label: string; href?: string };

export type Section = { label: string; href: string };

/** Seção de cada sidebar de `sidebars.ts`: rótulo da navbar e caminho do índice, sem o `baseUrl`. */
export const SECTIONS: Record<string, Section> = {
  overview: { label: "Sobre", href: "/overview" },
  concepts: { label: "Conceitos", href: "/concepts" },
  essays: { label: "Ensaios", href: "/essays" },
  studies: { label: "Estudos", href: "/studies" },
};

/**
 * Itens visíveis do breadcrumb, depois da casinha: tira o último item (a página atual)
 * e, quando a sidebar tem seção e a página não é o índice dela, põe a seção na frente.
 * `currentPath` é o caminho da página sem o `baseUrl`, como `/concepts/testes_mutacao`.
 */
export function visibleCrumbs(
  crumbs: readonly Crumb[],
  sidebarName: string | undefined,
  currentPath: string,
): Crumb[] {
  const categories = crumbs.slice(0, -1);
  const section = sidebarName ? SECTIONS[sidebarName] : undefined;
  const path = currentPath.replace(/\/+$/, "") || "/";
  if (!section || path === section.href) return categories;
  return [section, ...categories];
}
