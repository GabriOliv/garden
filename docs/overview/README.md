---
sidebar_position: 0
title: Comece a Leitura
description: Notas sobre teste e qualidade de software que crescem com o tempo. Escolha por onde começar a leitura.
custom_edit_url: null
tags: [stageB, projeto, garden, readme]
draft: false
hide_table_of_contents: true
---

import {Doors, Door, RandomBanner, Trail, TrailStep} from '@site/src/components/ReadingIndex';
import essays from '../essays/data.ts';
import concepts from '../concepts/data.ts';

import styles from '@site/src/css/styles.module.css';

<div className={styles.mobileOnly}>
	<div className="img-center">
		![Banner](/img/dossier/banner-acervo-dossier.svg)
	</div>
</div>
<div className={styles.desktopOnly} style={{margin: "var(--ds-space-6) 0"}}>
	<RandomBanner
		banners={[
			{weight: 80, src: "/img/dossier/banner-planta-jardim-dossier.svg", alt: "Planta de um jardim que se inclina e mostra o jardim em perspectiva"},
			{weight: 20, src: "/img/dossier/banner-planta-predio-dossier.svg", alt: "Planta de uma quadra que se inclina e mostra um prédio de blocos com jardins nas coberturas"},
		]}
	/>
</div>

{frontMatter.description}<br />

---

<Doors
	figures={[
		{
			Ensaios: {src: "/img/dossier/figura-prisma-dossier.svg", alt: "Prisma que abre um raio em vários, um deles azul"},
			Conceitos: {src: "/img/dossier/figura-lente-dossier.svg", alt: "Lente que junta cinco raios paralelos num ponto azul"},
		},
		{
			Ensaios: {src: "/img/dossier/figura-novelo-dossier.svg", alt: "Fio emaranhado que se desfaz e enche um carretel azul"},
			Conceitos: {src: "/img/dossier/figura-talha-dossier.svg", alt: "Talha de duas roldanas erguendo um peso azul"},
		},
		{
			Ensaios: {src: "/img/dossier/figura-balanca-dossier.svg", alt: "Balança de braços pesando duas formas"},
			Conceitos: {src: "/img/dossier/figura-paquimetro-dossier.svg", alt: "Paquímetro medindo uma porca sextavada"},
		},
		{
			Ensaios: {src: "/img/dossier/figura-newton-dossier.svg", alt: "Pêndulo de Newton: uma esfera bate e a do outro lado responde"},
			Conceitos: {src: "/img/dossier/figura-explodida-dossier.svg", alt: "Vista explodida de um mecanismo ao longo do eixo"},
		},
	]}
>
	<Door
		item="Ensaios"
		title="Pensar sobre qualidade"
		to="/essays"
		noun={["ensaio", "ensaios"]}
		notes={Object.values(essays)}
	>
		Teorias e especulações sobre qualidade de software.
	</Door>
	<Door
		item="Conceitos"
		title="Entender uma técnica"
		to="/concepts"
		noun={["conceito", "conceitos"]}
		notes={Object.values(concepts)}
	>
		Termos e técnicas de teste explicados, com exemplos e referências.
	</Door>
</Doors>

## Certificações

Resumos de estudo da ISTQB. A CTFL é a base exigida pelas outras duas.

<Trail>
	<TrailStep item="CTFL" level="Fundação" name="Certified Tester Foundation Level" to="/studies/istqb/ctfl" />
	<TrailStep item="CT-TAS" level="Especialista" name="Test Automation Strategy" to="/studies/istqb/cttas" />
	<TrailStep item="CTAL-TM" level="Avançado" name="Test Management" to="/studies/istqb/ctal-tm" />
</Trail>
