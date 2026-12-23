---
title: Ensaios
sidebar_position: 0
description: Teorias e especulações sobre qualidade de software.
tags: [stageB, essays, readme]
draft: false
---

import { Contents } from '@gabrioliv/dossier';
import { ptBR } from '@gabrioliv/dossier/locales/pt-BR';
import notes from './data.ts';

{frontMatter.description}<br />

---

<Contents
	labels={ptBR.Contents}
	items={["peltzman_effect", "hawthorne_effect_on_documentation", "software_ongoing_manual_testing", "e2e_useful", "efeito_cobra_lei_goodhart", "flakiness_efeito_nocebo"].map((id) => ({
		title: notes[id].title,
		description: notes[id].description,
		href: `./essays/${id}`,
	}))}
/>

---
