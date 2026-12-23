---
title: ISTQB / BSTQB
sidebar_position: 0
description: Diagrama do fluxo de certificações da BSTQB
tags: [stageB, studies, istqb]
draft: false
---

import Link from '@docusaurus/Link';
import { DataTable } from '@gabrioliv/dossier';

Resumos de estudo:

<DataTable
  caption="Certificações com resumo de estudo"
  columns={[
    { key: "cert", label: "Certificação" },
    { key: "nome", label: "Nome" },
    { key: "syllabus", label: "Syllabus", numeric: true },
    { key: "data", label: "Certificação em", numeric: true },
  ]}
  rows={[
    { cert: <Link to="/studies/istqb/ctfl">CTFL</Link>, nome: "Certified Tester Foundation Level", syllabus: "4.0", data: "30/08/2024" },
    { cert: <Link to="/studies/istqb/cttas">CT-TAS</Link>, nome: "Certified Tester, Test Automation Strategy", syllabus: "1.0", data: "16/12/2024" },
    { cert: <Link to="/studies/istqb/ctal-tm">CTAL-TM</Link>, nome: "Certified Tester Advanced Level, Test Management", syllabus: "3.0", data: "14/09/2026" },
  ]}
/>

<Figure title="FLUXO DE CERTIFICAÇÕES DA BSTQB" meta="REV · 15/09/2024" full>

```mermaid
	%%{init:{'flowchart':{'useMaxWidth':'true'}}}%%
	flowchart LR


		S1:::hidden

		subgraph S0["Fundamental"]
			A[CTFL]:::signal
		end

		R1[CTAL]:::signal

		subgraph S1[" "]
			subgraph S2["Avançado"]
				B[CTAL-TTA]
				C[CTAL-TM]:::signal
				D[CTAL-TA]
				E[CTAL-TAE]
			end
			subgraph S3["Especializações"]
				subgraph S4["Tecnologias"]
					R2[CTAL]:::signal
					R3[CTAL]:::signal
					F[CTFL-AT]
					G[CTAL-ATT]
					H[CTAL-ATLaS]
					I[CT-TAS]:::signal
					J[CT-MBT]
					K[CT-MAT]
					L[CT-AI]
				end
				subgraph S5["Domínios"]
					M[CT-GaMe]
				end
				subgraph S6["Características"]
					R4[CTAL]:::signal
					N[CT-AcT]
					O[CT-PT]
					P[CT-SEC]
					Q[CT-UT]
				end
			end
		end

		A --> R1 --> S2;
		R2 --> H & I;
		F --> R3 --> G;
		R4 --> P;
		A --> S4 & S5 & S6;
```

<figcaption>
  Fluxo de certificações da BSTQB: do nível Fundamental (CTFL) ao Avançado (CTAL) e às especializações. Revisão de 15/09/2024.
</figcaption>
</Figure>

---
