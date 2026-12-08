import {useEffect, useLayoutEffect, useState} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import ThemedImage from '@theme/ThemedImage';
import {Icon, Stack} from '@gabrioliv/dossier';
import HomepageFeatures from '@site/src/components/HomepageFeatures';
import DraftingHero from '@site/src/components/DraftingHero';

import styles from './index.module.css';

import type {ReactNode} from 'react';

// a, b e c são as folhas de desenho; d é o topo padrão, sem desenho.
const HEROES = ['a', 'b', 'c', 'd'] as const;
type Hero = (typeof HEROES)[number];
const isHero = (v: unknown): v is Hero => HEROES.includes(v as Hero);

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/*
 * `?hero=a` fixa a variante. Sem ele, vale o sorteio que o script do <head>
 * fez antes da primeira pintura (docusaurus.config.ts); na navegação interna, sorteia aqui.
 */
function pickHero(): Hero {
	const html = document.documentElement;
	const asked = new URLSearchParams(window.location.search).get('hero') ?? html.dataset.hero;
	delete html.dataset.hero;
	return isHero(asked) ? asked : HEROES[Math.floor(Math.random() * HEROES.length)];
}

function DefaultHeader() {
	const {siteConfig} = useDocusaurusContext();
	const flask = {
		light: useBaseUrl('/img/dossier/flask-garden-001-dossier-paper.svg'),
		dark: useBaseUrl('/img/dossier/flask-garden-001-dossier-void.svg'),
	};
	return (
		<header className={styles.header} data-hero="d">
			<Stack align="center" gap={4} className={styles.hero}>
				<h1 className="ds-t-display">QA {siteConfig.title}</h1>
				<p className="ds-t-body">{siteConfig.tagline}</p>
				<ThemedImage
					className={styles.flask}
					sources={flask}
					alt="Site Logo"
					onDragStart={(e) => e.preventDefault()}
				/>
				<Link className="ds-t-label ds-btn ds-btn-solid" to="/overview">
					Comece a Leitura
					<Icon name="arrow-right" className="link-arrow" />
				</Link>
			</Stack>
		</header>
	);
}

function HomepageHeader() {
	// O HTML estático sai com o padrão; a variante entra antes da pintura.
	const [hero, setHero] = useState<Hero>('d');
	useClientLayoutEffect(() => setHero(pickHero()), []);
	return hero === 'd' ? <DefaultHeader /> : <DraftingHero variant={hero} />;
}

export default function Home(): ReactNode {
	const {siteConfig} = useDocusaurusContext();
	return (
		<Layout
			title={`${siteConfig.title}`}
			description={`${siteConfig.tagline}`}>
			<main>
				<HomepageHeader />
				<HomepageFeatures />
			</main>
		</Layout>
	);
}
