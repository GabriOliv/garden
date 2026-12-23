import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl, { useBaseUrlUtils } from "@docusaurus/useBaseUrl";
import { useAllDocsData } from "@docusaurus/plugin-content-docs/client";
import { Icon } from "@gabrioliv/dossier";
import shared from "@site/src/css/styles.module.css";
import styles from "./styles.module.css";

/** Quantos documentos publicados existem abaixo da rota `to`, sem contar o índice dela. */
function useDocCount(to: string): number {
  const base = useBaseUrl(to);
  const docs = useAllDocsData().default.versions[0].docs;
  const index = `${base}/`;
  return docs.filter((d) => d.path.startsWith(index) && d.path !== index).length;
}

/**
 * `size` títulos sorteados de `pool`. O HTML estático leva os primeiros, e o
 * sorteio só roda no navegador, depois da hidratação, para não divergir dele.
 */
function useSample(pool: readonly string[], size: number): readonly string[] {
  const [sample, setSample] = useState(() => pool.slice(0, size));
  useEffect(() => {
    const shuffled = [...pool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setSample(shuffled.slice(0, size));
  }, [pool, size]);
  return sample;
}

function plural(count: number, [one, many]: readonly [string, string]): string {
  return `${count} ${count === 1 ? one : many}`;
}

/**
 * Página com canto dobrado, no desenho dos ícones do Dossier (grade de 16 px,
 * traço de 1 px, ponta quadrada): o conjunto não tem ícone de documento.
 */
function PageIcon(): ReactNode {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      className={clsx("ds-icon", styles.pageIcon)}
      aria-hidden
    >
      <path
        d="M3.5 1.5H9.5L12.5 4.5V14.5H3.5Z M9.5 1.5V4.5H12.5 M5.5 8.5H10.5 M5.5 11.5H10.5"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="square"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

type Drawing = { src: string; alt: string };

/** Sorteia uma opção com chance proporcional ao peso dela. */
function draw<T>(options: readonly T[], weightOf: (option: T) => number): T {
  let left = Math.random() * options.reduce((sum, o) => sum + weightOf(o), 0);
  return options.find((o) => (left -= weightOf(o)) < 0) ?? options[options.length - 1];
}

/**
 * Item sorteado a cada visita. Fica vazio no HTML estático: a escolha é do
 * navegador, para a página não trocar de imagem depois de aberta.
 */
function useDraw<T>(options: readonly T[], weightOf: (option: T) => number = () => 1): T | undefined {
  const [drawn, setDrawn] = useState<T>();
  useEffect(() => setDrawn(draw(options, weightOf)), []);
  return drawn;
}

/**
 * Desenho sorteado, com o espaço já reservado na proporção final. Sem
 * JavaScript aparece `fallback`. Com movimento reduzido, `#parado` mostra o
 * desenho completo sem animação, porque o SVG dentro de `img` não recebe essa
 * preferência em todo navegador.
 */
function DrawnImage({ drawing, fallback, width, height }: { drawing?: Drawing; fallback: Drawing; width: number; height: number }): ReactNode {
  const { withBaseUrl } = useBaseUrlUtils();
  return (
    <div className={styles.drawing} style={{ aspectRatio: `${width} / ${height}` }}>
      {drawing && (
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={`${withBaseUrl(drawing.src)}#parado`} />
          <img src={withBaseUrl(drawing.src)} alt={drawing.alt} width={width} height={height} loading="lazy" />
        </picture>
      )}
      <noscript>
        <img src={withBaseUrl(fallback.src)} alt={fallback.alt} width={width} height={height} />
      </noscript>
    </div>
  );
}

/** Banner 3:1 sorteado a cada visita. `weight` é a chance relativa de cada um; sem ele, vale 1. */
export function RandomBanner({ banners }: { banners: readonly (Drawing & { weight?: number })[] }): ReactNode {
  return <DrawnImage drawing={useDraw(banners, (b) => b.weight ?? 1)} fallback={banners[0]} width={960} height={320} />;
}

/** Figuras que aparecem juntas: uma por porta, na chave `item` dela. */
type FigureSet = Readonly<Record<string, Drawing>>;

const FigureContext = createContext<{ drawn?: FigureSet; fallback?: FigureSet }>({});

/** Grade das portas de entrada. O sorteio é do conjunto, então as portas nunca misturam figuras. */
export function Doors({ figures, children }: { figures: readonly FigureSet[]; children: ReactNode }): ReactNode {
  const drawn = useDraw(figures);
  return (
    <FigureContext.Provider value={{ drawn, fallback: figures[0] }}>
      <div className={styles.doors}>{children}</div>
    </FigureContext.Provider>
  );
}

type DoorProps = {
  /** Chave estável do card (`data-item`) e da figura dele no conjunto sorteado. */
  item: string;
  /** Intenção de leitura, que vira o título e o link. */
  title: string;
  /** Índice da seção. */
  to: string;
  /** Substantivo da contagem, singular e plural (ex.: ensaio, ensaios). */
  noun: readonly [string, string];
  /** frontMatter das notas da seção; a amostra sorteia entre as publicadas. */
  notes: readonly { title: string; draft?: boolean }[];
  /** Quantos títulos a amostra mostra. */
  sample?: number;
  children: ReactNode;
};

/** Porta de uma seção: figura, intenção, descrição, amostra sorteada de títulos e contagem. */
export function Door({ item, title, to, noun, notes, sample = 3, children }: DoorProps): ReactNode {
  const count = useDocCount(to);
  const [pool] = useState(() => notes.filter((n) => !n.draft).map((n) => n.title));
  const previews = useSample(pool, sample);
  const rest = count - previews.length;
  const { drawn, fallback } = useContext(FigureContext);
  return (
    <div className={clsx(shared.linkCard, styles.door)} data-item={item}>
      {fallback?.[item] && <DrawnImage drawing={drawn?.[item]} fallback={fallback[item]} width={480} height={240} />}
      <h2 className={clsx("ds-t-title", styles.doorTitle)}>
        <Link to={to} className="ds-link">
          {title}
        </Link>
      </h2>
      {/* `div` porque o MDX já embrulha o texto em `p`. */}
      <div className="ds-t-body">{children}</div>
      <ul className={styles.previews}>
        {previews.map((t) => (
          <li key={t} className={clsx("ds-t-body", styles.note)}>
            <PageIcon />
            <span>{t}</span>
          </li>
        ))}
        {rest > 0 && <li className={clsx("ds-t-body", styles.more)}>e mais {plural(rest, noun)}</li>}
      </ul>
      <div className={styles.foot}>
        <span className="ds-t-label">{count === 1 ? `Ver o ${noun[0]}` : `Ver os ${plural(count, noun)}`}</span>
        <Icon name="arrow-right" size={24} className="link-arrow" />
      </div>
    </div>
  );
}

/** Trilha de etapas em sequência. */
export function Trail({ children }: { children: ReactNode }): ReactNode {
  return <ol className={styles.trail}>{children}</ol>;
}

type StepProps = {
  /** Sigla da certificação; também a chave `data-item`. */
  item: string;
  /** Nível dentro do emissor (ex.: Fundação). */
  level: string;
  name: string;
  to: string;
};

/** Emissor da certificação: a pasta logo abaixo de `studies` (ex.: `/studies/istqb/ctfl` → `istqb`). */
function issuerOf(to: string): string | undefined {
  const parts = to.split("/").filter(Boolean);
  const i = parts.indexOf("studies");
  return i >= 0 && i + 2 < parts.length ? parts[i + 1] : undefined;
}

/** Etapa da trilha: nível, sigla com o emissor, nome e quantos capítulos tem. */
export function TrailStep({ item, level, name, to }: StepProps): ReactNode {
  const count = useDocCount(to);
  const issuer = issuerOf(to);
  return (
    <li className={clsx(shared.linkCard, styles.step)} data-item={item}>
      <span className={clsx("ds-t-label", styles.level)}>{level}</span>
      <div className={styles.codeRow}>
        <h3 className={clsx("ds-t-title", styles.code)}>
          <Link to={to} className="ds-link">
            {item}
          </Link>
        </h3>
        {issuer && <span className={clsx("ds-t-label", styles.issuer)}>{issuer}</span>}
      </div>
      <p className="ds-t-body">{name}</p>
      <div className={styles.foot}>
        <span className="ds-t-label">{plural(count, ["capítulo", "capítulos"])}</span>
        <Icon name="arrow-right" size={24} className="link-arrow" />
      </div>
    </li>
  );
}
