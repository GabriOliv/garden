import type { Stage } from "@gabrioliv/dossier";
import { ptBR } from "@gabrioliv/dossier/locales/pt-BR";

export type StageInfo = {
  stage: Stage;
  /** Chave da tag em `docs/tags.yml`. */
  tag: `stage${Stage}`;
  /** `label` da tag e nome acessível do ícone. */
  label: string;
  name: string;
  reading: string;
  definition: string;
  /** Âncora da seção do nível em "Níveis de Evolução". */
  anchor: `estagio-${Lowercase<Stage>}`;
  /** Desenho de construção do nível, em `static/`. */
  art: string;
  /** Critérios: frases de "Uma nota está aqui quando". */
  criteria: readonly string[];
};

/** Os quatro estágios de maturidade, de A a D. */
export const STAGES: readonly StageInfo[] = [
  {
    stage: "A",
    tag: "stageA",
    label: ptBR.StageIcon.A,
    name: "Semente",
    reading: "Iniciais",
    definition: "Artigos em construção que começam a explorar um tema.",
    anchor: "estagio-a",
    art: "/img/dossier/stages/estagio-a-semente-dossier.svg",
    criteria: [
      "Tem tema e esboço.",
      "Pode ter tópicos soltos, frases incompletas e lacunas.",
      "As referências podem faltar.",
      "Ainda não passou por revisão.",
    ],
  },
  {
    stage: "B",
    tag: "stageB",
    label: ptBR.StageIcon.B,
    name: "Broto",
    reading: "Melhorados",
    definition: "Artigos que foram revisados e melhorados.",
    anchor: "estagio-b",
    art: "/img/dossier/stages/estagio-b-broto-dossier.svg",
    criteria: [
      "Todas as seções têm texto corrido.",
      "O autor revisou a nota ao menos uma vez.",
      "As fontes principais estão citadas.",
    ],
  },
  {
    stage: "C",
    tag: "stageC",
    label: ptBR.StageIcon.C,
    name: "Árvore",
    reading: "Intermediários",
    definition: "Artigos que estão em um nível intermediário de revisão.",
    anchor: "estagio-c",
    art: "/img/dossier/stages/estagio-c-arvore-dossier.svg",
    criteria: [
      "Foi revisada mais de uma vez.",
      "Tem exemplo, diagrama ou figura que explica a ideia.",
      "Liga a outras notas do garden.",
      "As referências estão completas.",
    ],
  },
  {
    stage: "D",
    tag: "stageD",
    label: ptBR.StageIcon.D,
    name: "Fruto",
    reading: "Completos",
    definition: "Artigos que estão maduros e completos.",
    anchor: "estagio-d",
    art: "/img/dossier/stages/estagio-d-fruto-dossier.svg",
    criteria: [
      "Não tem lacuna conhecida.",
      "Texto, figuras e referências foram conferidos numa revisão final.",
      "Só muda com correção ou fonte nova.",
    ],
  },
];

/** Estágio cujo `label` é exatamente `label`; `undefined` para qualquer outro texto. */
export function stageOfLabel(label: string): Stage | undefined {
  return STAGES.find((s) => s.label === label)?.stage;
}
