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
	items={["few_hiccupps_heuristica", "testes_mutacao", "independencia_teste_afastamento", "evals_testes_metamorficos", "test_coverage_sdlc", "testes_em_producao", "testes_guiados_observabilidade"].map((id) => ({
		title: notes[id].title,
		description: notes[id].description,
		href: `./concepts/${id}`,
	}))}
/>

---
