---
title: Conceitos
sidebar_position: 0
description: Termos e técnicas de teste explicados, com exemplos e referências.
tags: [stageB, concepts, readme]
draft: false
---

import { Contents } from '@gabrioliv/dossier';
import { ptBR } from '@gabrioliv/dossier/locales/pt-BR';
import notes from './data.ts';

{frontMatter.description}<br />

---

<Contents
	labels={ptBR.Contents}
	items={["few_hiccupps_heuristica", "testes_mutacao", "independencia_teste_afastamento", "ia_agentica_testes", "mcp_protocolo_contexto_modelo", "evals_testes_metamorficos", "red_teaming_ia", "testes_baseados_propriedades", "trofeu_testes_contrato", "test_coverage_sdlc", "testes_em_producao", "testes_guiados_observabilidade", "engenharia_caos_continua", "ambientes_efemeros"].map((id) => ({
		title: notes[id].title,
		description: notes[id].description,
		href: `./concepts/${id}`,
	}))}
/>

---
