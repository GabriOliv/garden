import type { ReactNode } from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";
import Link from "@docusaurus/Link";
import { Grid, Icon, Stack } from "@gabrioliv/dossier";
import styles from "./styles.module.css";

type FeatureItem = {
  title: string;
  image: string;
  to: string;
  section: string;
  description: ReactNode;
};

const FeatureList: FeatureItem[] = [
  {
    title: "Notas",
    image: "/img/dossier/banner-notas-dossier.svg",
    to: "/concepts",
    section: "Conceitos",
    description: <>Teorias e artigos sobre diversos tópicos de Garantia de Qualidade.</>,
  },
  {
    title: "Estudos de Certificações",
    image: "/img/dossier/banner-niveis-dossier.svg",
    to: "/studies",
    section: "Estudos",
    description: <>Resumos e materiais de estudo usados para fazer certificações.</>,
  },
  {
    title: "Evolução",
    image: "/img/dossier/banner-evolucao-dossier.svg",
    to: "/essays",
    section: "Ensaios",
    description: <>Documentação separada em níveis de evolução e experiência.</>,
  },
];

function Feature({ title, image, to, section, description }: FeatureItem) {
  const src = useBaseUrl(image);
  return (
    <Stack align="center" gap={3} className={styles.feature}>
      <div className={styles.plate}>
        <img className={styles.featureSvg} src={src} alt="" />
      </div>
      <h2 className="ds-t-heading">{title}</h2>
      <p className="ds-t-body">{description}</p>
      <Link to={to} className={`ds-t-label ds-btn ds-btn-outline ${styles.cta}`}>
        Ver {section}
        <Icon name="arrow-right" className="link-arrow" />
      </Link>
    </Stack>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <Grid columns={3} gap={6}>
        {FeatureList.map((props) => (
          <Feature key={props.title} {...props} />
        ))}
      </Grid>
    </section>
  );
}
