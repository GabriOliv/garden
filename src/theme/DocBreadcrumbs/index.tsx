import type { ReactNode } from "react";
import clsx from "clsx";
import { ThemeClassNames } from "@docusaurus/theme-common";
import { useDocsSidebar, useSidebarBreadcrumbs } from "@docusaurus/plugin-content-docs/client";
import { useHomePageRoute } from "@docusaurus/theme-common/internal";
import { useLocation } from "@docusaurus/router";
import useBaseUrl from "@docusaurus/useBaseUrl";
import Link from "@docusaurus/Link";
import { translate } from "@docusaurus/Translate";
import HomeBreadcrumbItem from "@theme/DocBreadcrumbs/Items/Home";
import DocBreadcrumbsStructuredData from "@theme/DocBreadcrumbs/StructuredData";
import { canonicalCrumbs, visibleCrumbs } from "@site/src/lib/sections";
import styles from "./styles.module.css";

/**
 * Breadcrumb ejetado: casinha, seção da sidebar e categorias, sem o título da página.
 * O JSON-LD recebe o caminho original do Docusaurus, ainda com o título e com a URL canônica (sem barra final).
 */
export default function DocBreadcrumbs(): ReactNode {
  const breadcrumbs = useSidebarBreadcrumbs();
  const sidebar = useDocsSidebar();
  const homePageRoute = useHomePageRoute();
  const { pathname } = useLocation();
  const baseUrl = useBaseUrl("/");
  if (!breadcrumbs) {
    return null;
  }
  const crumbs = visibleCrumbs(breadcrumbs, sidebar?.name, pathname, baseUrl);
  return (
    <>
      <DocBreadcrumbsStructuredData breadcrumbs={canonicalCrumbs(breadcrumbs, baseUrl)} />
      <nav
        className={clsx(ThemeClassNames.docs.docBreadcrumbs, styles.breadcrumbsContainer)}
        aria-label={translate({
          id: "theme.docs.breadcrumbs.navAriaLabel",
          message: "Breadcrumbs",
          description: "The ARIA label for the breadcrumbs",
        })}
      >
        <ul className="breadcrumbs">
          {homePageRoute && <HomeBreadcrumbItem />}
          {crumbs.map((item, idx) => (
            <li key={idx} className="breadcrumbs__item">
              {item.href ? (
                <Link className="breadcrumbs__link" href={item.href}>
                  <span>{item.label}</span>
                </Link>
              ) : (
                <span className="breadcrumbs__link">{item.label}</span>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
