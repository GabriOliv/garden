---
title: Notas
sidebar_position: 0
description: Notas sobre QA, Teste e Computação em geral.
tags: [stageB, notes, readme]
draft: false
---

import { Contents } from '@gabrioliv/dossier';
import { ptBR } from '@gabrioliv/dossier/locales/pt-BR';
import notes from './data.ts';

{frontMatter.description}<br />

---

## Teorias

<Contents
	labels={ptBR.Contents}
	items={["peltzman_effect", "hawthorne_effect_on_documentation", "software_ongoing_manual_testing", "e2e_useful", "few_hiccupps_heuristica", "testes_mutacao", "efeito_cobra_lei_goodhart", "flakiness_efeito_nocebo", "independencia_teste_afastamento", "ia_agentica_testes", "mcp_protocolo_contexto_modelo", "evals_testes_metamorficos", "red_teaming_ia", "testes_baseados_propriedades", "trofeu_testes_contrato"].map((id) => ({
		title: notes[id].title,
		description: notes[id].description,
		href: `./notes/${id}`,
	}))}
/>

## Processos

<Contents
	labels={ptBR.Contents}
	items={["test_coverage_sdlc", "testes_em_producao", "testes_guiados_observabilidade", "engenharia_caos_continua", "ambientes_efemeros"].map((id) => ({
		title: notes[id].title,
		description: notes[id].description,
		href: `./notes/${id}`,
	}))}
/>

---
