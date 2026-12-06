---
title: ISTQB / BSTQB
sidebar_position: 0
description: Diagrama do fluxo de certificações da BSTQB
tags: [stageB, studies, istqb]
draft: false
---

Fluxo de certificações da BSTQB:

Revisão de `15/09/2024`.

```mermaid
	%%{init:{'flowchart':{'useMaxWidth':'true'}}}%%
	flowchart LR


		S1:::hidden

		subgraph S0["Fundamental"]
			A[CTFL]
		end

		R1[CTAL]:::signal

		subgraph S1[" "]
			subgraph S2["Avançado"]
				B[CTAL-TTA]
				C[CTAL-TM]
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
					I[CT-TAS]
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

---