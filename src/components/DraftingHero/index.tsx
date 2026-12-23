import {useEffect, useRef, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import ThemedImage from '@theme/ThemedImage';
import {Icon} from '@gabrioliv/dossier';
import {createSheet, type Variant} from './sheet';

import styles from './styles.module.css';

/*
 * Topo da home como folha de desenho técnico (A, B ou C).
 * O desenho é decoração; título, frase, frasco e botão seguem no HTML.
 */
export default function DraftingHero({variant}: {variant: Variant}): ReactNode {
	const {siteConfig} = useDocusaurusContext();
	const flask = {
		light: useBaseUrl('/img/dossier/flask-garden-001-dossier-paper.svg'),
		dark: useBaseUrl('/img/dossier/flask-garden-001-dossier-void.svg'),
	};
	const root = useRef<HTMLElement>(null);
	const svg = useRef<SVGSVGElement>(null);
	const title = useRef<HTMLHeadingElement>(null);
	const tagline = useRef<HTMLParagraphElement>(null);
	const img = useRef<HTMLDivElement>(null);
	const cta = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const sheet = createSheet({
			root: root.current!,
			svg: svg.current!,
			title: title.current!,
			tagline: tagline.current!,
			flask: img.current!,
			cta: cta.current!,
			knock: styles.knock,
		});
		let alive = true;
		// A cota do título mede o texto: espera a fonte.
		document.fonts.ready.then(() => {
			if (!alive) return;
			sheet.build(variant);
			root.current!.dataset.ready = '';
		});
		return () => {
			alive = false;
			sheet.dispose();
		};
	}, [variant]);

	return (
		<header ref={root} className={styles.sheet} data-hero={variant}>
			<svg ref={svg} className={styles.svg} aria-hidden="true" focusable="false" />
			<h1 ref={title} className={styles.title}>
				QA {siteConfig.title}
			</h1>
			<p ref={tagline} className={styles.tagline}>
				{siteConfig.tagline}
			</p>
			<div ref={img} className={styles.flask}>
				<ThemedImage sources={flask} alt="Site Logo" onDragStart={(e) => e.preventDefault()} />
			</div>
			<div ref={cta} className={styles.cta}>
				<Link className="ds-t-label ds-btn ds-btn-solid" to="/overview">
					Comece a Leitura
					<Icon name="arrow-right" className="link-arrow" />
				</Link>
			</div>
		</header>
	);
}
