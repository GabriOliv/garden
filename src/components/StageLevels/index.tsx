import type { ReactNode } from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";
import Heading from "@theme/Heading";
import { StageIcon } from "@gabrioliv/dossier";
import { ptBR } from "@gabrioliv/dossier/locales/pt-BR";
import { STAGES, type StageInfo } from "@site/src/lib/stages";
import styles from "./styles.module.css";

/** Seção de um nível: título com âncora, ícone de 48 px, leitura, definição, critérios e desenho. */
function Level({ stage, label, reading, definition, anchor, art, criteria }: StageInfo): ReactNode {
  const src = useBaseUrl(art);
  return (
    <section data-level={stage} className={styles.level}>
      <Heading as="h2" id={anchor}>
        {label}
      </Heading>
      <div className={styles.body}>
        <div>
          <div className={styles.summary}>
            <StageIcon stage={stage} size="lg" labels={ptBR.StageIcon} />
            <div>
              <p className="ds-t-label">{reading}</p>
              <p className="ds-t-body">{definition}</p>
            </div>
          </div>
          <p className="ds-t-body">Uma nota está aqui quando:</p>
          <ul>
            {criteria.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <img className={styles.art} src={src} alt={`Construção do ícone do ${label}`} />
      </div>
    </section>
  );
}

/** Os quatro níveis, de A a D, lidos de `STAGES`. */
export default function StageLevels(): ReactNode {
  return (
    <>
      {STAGES.map((s) => (
        <Level key={s.stage} {...s} />
      ))}
    </>
  );
}
