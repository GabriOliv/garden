/*
 * Folha de desenho do topo da home, em três composições:
 * A (folha oficial), B (prancheta viva) e C (relatório de inspeção).
 * O SVG só desenha; título, frase, frasco e botão são o HTML da página,
 * posicionado por cima nas coordenadas da folha.
 */

export type Variant = 'a' | 'b' | 'c';

export type SheetParts = {
  root: HTMLElement;
  svg: SVGSVGElement;
  title: HTMLElement;
  tagline: HTMLElement;
  flask: HTMLElement;
  cta: HTMLElement;
  /** Classe que recorta as linhas guia em volta do texto (B). */
  knock: string;
};

// Valores lúdicos e fixos de uma peça de mentira: não acompanham o conteúdo do site.
const PART = {h: 240, w: 190, title: 320, drawing: 'GARDEN-001', rev: 'C', material: 'VIDRO BOROSSILICATO', lot: 'GARDEN-001'};
const NS = 'http://www.w3.org/2000/svg';
const EASE = 'cubic-bezier(.16,1,.3,1)';
// Proporção do viewBox do frasco (667/839).
const RATIO = 0.795;
// Linha de base do texto em line-height 1, em em: ascendente 1.025 menos meia entrelinha 0.15.
const BASE = 0.875;
const ID = 'dh';

type Attrs = Record<string, string | number>;
type Dim = {g: SVGGElement; ln: SVGLineElement};

const r = Math.round;

export function createSheet(el: SheetParts) {
  const {root, svg} = el;
  const html = [el.title, el.tagline, el.flask, el.cta];
  let anim = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Escala de tempo da entrada: 1 no A e no C; o B roda em metade do tempo.
  let speed = 1;
  // Abaixo do breakpoint de desktop do Docusaurus, só o componente principal fica no topo.
  let mobile = false;
  let timers: number[] = [];
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

  /* ---------- SVG ---------- */
  function S<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, p?: Element): SVGElementTagNameMap[K] {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, String(attrs[k]));
    if (p) p.appendChild(n);
    return n;
  }
  const G = (p: Element, a: Attrs = {}) => S('g', a, p);
  const L = (p: Element, x1: number, y1: number, x2: number, y2: number, c = 'hair') => S('line', {x1, y1, x2, y2, class: c}, p);
  const Rc = (p: Element, x: number, y: number, width: number, height: number, c = 'hair') => S('rect', {x, y, width, height, class: c}, p);
  const P = (p: Element, d: string, c = 'hair') => S('path', {d, class: c}, p);
  const T = (p: Element, x: number, y: number, s: string, c: string, a = 'start', size?: number) => {
    const t = S('text', {x, y, class: c, 'text-anchor': a}, p);
    t.textContent = s;
    if (size) t.style.fontSize = `${size}px`;
    return t;
  };

  /* ---------- movimento ---------- */
  const draw = (n: SVGElement, delay = 0, dur = 700) => {
    if (!anim) return;
    n.setAttribute('pathLength', '1');
    n.style.strokeDasharray = '1 1';
    const an = n.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}], {duration: dur * speed, delay: delay * speed, easing: EASE, fill: 'backwards'});
    an.onfinish = () => {
      n.style.strokeDasharray = '';
      n.removeAttribute('pathLength');
    };
  };
  const fade = (n: Element, delay = 0, dur = 500) => {
    if (!anim) return;
    n.animate([{opacity: 0}, {opacity: 1}], {duration: dur * speed, delay: delay * speed, easing: 'ease-out', fill: 'backwards'});
  };
  const wipe = (n: Element, delay = 0, dur = 700, dir: 'right' | 'down' | 'up' = 'right') => {
    if (!anim) return;
    const from = {right: 'inset(0 100% 0 0)', down: 'inset(0 0 100% 0)', up: 'inset(100% 0 0 0)'}[dir];
    n.animate([{clipPath: from}, {clipPath: 'inset(0 0 0 0)'}], {duration: dur * speed, delay: delay * speed, easing: EASE, fill: 'backwards'});
  };
  const type = (t: SVGTextElement, str: string, delay: number, per = 60) => {
    if (!anim) {
      t.textContent = str;
      return;
    }
    t.textContent = '';
    [...str].forEach((ch, i) => later(() => (t.textContent += ch), delay + i * per));
  };

  function setup(w: number, h: number) {
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.style.height = `${h}px`;
    root.style.height = `${h}px`;
    const d = S('defs', {}, svg);
    const m = S('marker', {id: `${ID}-arw`, viewBox: '0 0 10 10', refX: 10, refY: 5, markerWidth: 9, markerHeight: 9, orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse'}, d);
    P(m, 'M0 1.5 L10 5 L0 8.5 Z', 'ink-f');
    for (const name of ['hatch', 'hatch-sig']) {
      const pt = S('pattern', {id: `${ID}-${name}`, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)'}, d);
      L(pt, 0, 0, 0, 6, name);
    }
    return G(svg);
  }

  /* ---------- peças de desenho ---------- */
  const arrowEnd = (n: Element) => n.setAttribute('marker-end', `url(#${ID}-arw)`);
  const arrows = (n: Element) => {
    n.setAttribute('marker-start', `url(#${ID}-arw)`);
    arrowEnd(n);
  };
  function dimH(p: Element, xa: number, xb: number, yRef: number, yd: number, label: string): Dim {
    const g = G(p), dir = yd < yRef ? -1 : 1;
    L(g, xa, yRef + dir * 4, xa, yd + dir * 6);
    L(g, xb, yRef + dir * 4, xb, yd + dir * 6);
    const ln = L(g, xa, yd, xb, yd);
    arrows(ln);
    T(g, (xa + xb) / 2, yd - 6, label, 't-val', 'middle');
    return {g, ln};
  }
  function dimV(p: Element, ya: number, yb: number, xRef: number, xd: number, label: string): Dim {
    const g = G(p), dir = xd < xRef ? -1 : 1;
    L(g, xRef + dir * 4, ya, xd + dir * 6, ya);
    L(g, xRef + dir * 4, yb, xd + dir * 6, yb);
    const ln = L(g, xd, ya, xd, yb);
    arrows(ln);
    const cy = (ya + yb) / 2, tx = T(g, xd - 6, cy, label, 't-val', 'middle');
    tx.setAttribute('transform', `rotate(-90 ${xd - 6} ${cy})`);
    return {g, ln};
  }
  const animDim = (d: Dim, delay: number) => {
    fade(d.g, delay, 300);
    draw(d.ln, delay, 700);
  };
  function balloon(p: Element, x: number, y: number, n: number) {
    const g = G(p);
    S('circle', {cx: x, cy: y, r: 14, class: 'hair paper-f'}, g);
    T(g, x, y + 4.5, String(n), 't-val', 'middle');
    return g;
  }
  function leader(p: Element, x1: number, y1: number, x2: number, y2: number) {
    const g = G(p);
    const ln = L(g, x1, y1, x2, y2);
    S('circle', {cx: x2, cy: y2, r: 2.5, class: 'ink-f'}, g);
    return {g, ln};
  }

  /* ---------- HTML por cima da folha ---------- */
  const place = (n: HTMLElement, x: number, y: number) => {
    n.style.left = `${x}px`;
    n.style.top = `${y}px`;
  };
  const dispSize = (w: number) => (w < 520 ? 44 : w < 900 ? 56 : 64);
  // Título e frase centrados em x = cx; y é a linha de base do título.
  const titleBlock = (cx: number, y: number, size: number, knock = false) => {
    const ts = size < 56 ? 15 : 16;
    for (const n of [el.title, el.tagline]) n.classList.toggle(el.knock, knock);
    el.title.style.fontSize = `${size}px`;
    el.tagline.style.fontSize = `${ts}px`;
    place(el.title, cx, y - BASE * size);
    place(el.tagline, cx, y + 32 - BASE * ts);
    return [el.title, el.tagline];
  };
  const flask = (x: number, y: number, h: number) => {
    el.flask.style.width = `${h * RATIO}px`;
    place(el.flask, x, y);
    return el.flask;
  };
  // O botão tem 200 × 40, como o retângulo que a folha reserva para ele.
  const cta = (x: number, y: number) => {
    place(el.cta, x, y);
    return el.cta;
  };
  // Caixa do texto do título, nas coordenadas da folha.
  const box = (n: HTMLElement) => {
    const range = document.createRange();
    range.selectNodeContents(n);
    const a = range.getBoundingClientRect(), o = root.getBoundingClientRect();
    return {x: a.left - o.left, y: a.top - o.top, width: a.width};
  };

  // Só as duas cotas do frasco: o desenho que fica no mobile.
  const flaskDims = (g: Element, fx: number, fy: number, fh: number, gap: number, delay: number, tol = '') => {
    const fw = fh * RATIO;
    animDim(dimH(g, fx, fx + fw, fy + fh, fy + fh + gap, PART.w + tol), delay);
    animDim(dimV(g, fy, fy + fh, fx + fw, fx + fw + gap + 12, PART.h + tol), delay + 200);
  };

  /* ---------- A. Folha de desenho oficial ---------- */
  function buildA(w: number, avail: number) {
    const small = w < 520;
    const m1 = small ? 8 : 16, m2 = small ? 24 : 40;
    const ds = dispSize(w), titleY = r(m2 + (mobile ? 24 : 40) + ds * 0.72 + 4), fy0 = titleY + 32 + 30, cx = w / 2;
    const PL = 96, TB = 120, tw = w < 1100 ? 280 : 320, x0 = w - m2 - tw;
    const h = Math.max(avail, fy0 + 200 + 46 + 40 + 18 + m2), ctaY = h - m2 - 58, room = ctaY - 46 - fy0;
    const fh = mobile ? Math.min(420, room, (w - 2 * m2 - 110) / RATIO) : Math.min(520, room, (2 * (x0 - cx - 70)) / RATIO);
    const fy = mobile ? fy0 + (room - fh) / 2 : fy0, fw = fh * RATIO, fx = cx - fw / 2;
    const g = setup(w, h);

    const outer = Rc(g, m1, m1, w - 2 * m1, h - 2 * m1), inner = Rc(g, m2, m2, w - 2 * m2, h - 2 * m2, 'hair rule');
    draw(outer, 0, 1000);
    draw(inner, 150, 1000);
    const zones = G(g), ncol = small ? 3 : w < 900 ? 4 : 6, nrow = Math.max(2, r((h - 2 * m2) / 170));
    const cw = (w - 2 * m2) / ncol, rh = (h - 2 * m2) / nrow, band = (m1 + m2) / 2;
    for (let i = 0; i < ncol; i++) {
      const zx = m2 + cw * (i + 0.5);
      T(zones, zx, band + 3, String(i + 1), 't-lbl t-s', 'middle');
      T(zones, zx, h - band + 3, String(i + 1), 't-lbl t-s', 'middle');
      if (i) {
        const x = m2 + cw * i;
        L(zones, x, m1, x, m2);
        L(zones, x, h - m2, x, h - m1);
      }
    }
    for (let j = 0; j < nrow; j++) {
      const zy = m2 + rh * (j + 0.5) + 3, ch = 'ABCDEFGH'[j];
      T(zones, band, zy, ch, 't-lbl t-s', 'middle');
      T(zones, w - band, zy, ch, 't-lbl t-s', 'middle');
      if (j) {
        const y = m2 + rh * j;
        L(zones, m1, y, m2, y);
        L(zones, w - m2, y, w - m1, y);
      }
    }
    fade(zones, 500, 700);

    fade(L(g, cx, fy - 12, cx, fy + fh + 14, 'center'), 700);
    const [title, tag] = titleBlock(cx, titleY, ds);
    wipe(title, 500, 900);
    wipe(tag, 750, 800);
    fade(flask(fx, fy, fh), 900, 1000);
    fade(cta(cx - 100, ctaY), 1100);
    flaskDims(g, fx, fy, fh, small ? 24 : 28, 1500);
    if (mobile) return;

    const tb = box(title);
    animDim(dimH(g, tb.x, tb.x + tb.width, tb.y + 10, m2 + 26, String(PART.title)), 1300);

    const parts = [
      {n: 1, part: 'TAMPA', sec: 'CONCEITOS', t: [0.46, 0.09], dy: 0},
      {n: 2, part: 'GARGALO', sec: 'ENSAIOS', t: [0.49, 0.27], dy: 16},
      {n: 3, part: 'CORPO', sec: 'ESTUDOS', t: [0.24, 0.68], dy: 0},
    ];
    const bx = Math.max(m2 + 22, fx - 110);
    parts.forEach((pt, i) => {
      const tx = fx + pt.t[0] * fw, ty = fy + pt.t[1] * fh, by = ty + pt.dy;
      const ld = leader(g, bx + 14, by, tx, ty), b = balloon(g, bx, by, pt.n);
      draw(ld.ln, 1700 + i * 180, 600);
      fade(ld.g, 1700 + i * 180, 200);
      fade(b, 1650 + i * 180, 300);
    });

    const tbY = h - m2 - TB, plY = tbY - 12 - PL;
    const pl = G(g), cols = [x0, x0 + 40, x0 + 40 + (tw - 90) * 0.42, x0 + tw - 50, x0 + tw];
    T(pl, x0, plY - 8, 'LISTA DE PEÇAS', 't-lbl t-s');
    Rc(pl, x0, plY, tw, 24, 'hair panel-f');
    ['ITEM', 'PEÇA', 'SEÇÃO', 'QTD'].forEach((hd, i) => T(pl, cols[i] + 8, plY + 16, hd, 't-lbl t-s'));
    parts.forEach((pt, i) => {
      const y = plY + 24 + i * 24;
      Rc(pl, x0, y, tw, 24);
      [String(pt.n), pt.part, pt.sec].forEach((v, k) => T(pl, cols[k] + 8, y + 16, v, 't-val'));
      T(pl, cols[4] - 8, y + 16, '1', 't-val', 'end');
    });
    cols.slice(1, 4).forEach((x) => L(pl, x, plY, x, plY + PL));
    wipe(pl, 2100, 900, 'down');

    const lb = G(g), c1 = x0 + tw * 0.375, c2 = x0 + tw * 0.75;
    Rc(lb, x0, tbY, tw, TB, 'hair rule');
    L(lb, x0, tbY + 40, x0 + tw, tbY + 40);
    L(lb, x0, tbY + 80, x0 + tw, tbY + 80);
    L(lb, c1, tbY + 40, c1, tbY + 80);
    L(lb, c2, tbY + 40, c2, tbY + TB);
    const cell = (x: number, y: number, k: string, v: string) => {
      T(lb, x + 8, y + 13, k, 't-lbl t-s');
      T(lb, x + 8, y + 31, v, 't-val');
    };
    cell(x0, tbY, 'TÍTULO', 'QA GARDEN · FRASCO 001');
    cell(x0, tbY + 40, 'DESENHO', PART.drawing);
    cell(c1, tbY + 40, 'REVISÃO', PART.rev);
    cell(c2, tbY + 40, 'ESCALA', '1:1 MM');
    cell(x0, tbY + 80, 'MATERIAL', PART.material);
    const px = c2 + 12, py = tbY + 92;
    P(lb, `M${px} ${py} L${px + 18} ${py + 4} L${px + 18} ${py + 16} L${px} ${py + 20} Z`);
    S('circle', {cx: px + 42, cy: py + 10, r: 10, class: 'hair'}, lb);
    S('circle', {cx: px + 42, cy: py + 10, r: 5, class: 'hair'}, lb);
    wipe(lb, 2400, 900, 'down');
  }

  /* ---------- B. Prancheta viva ---------- */
  function buildB(w: number, avail: number) {
    speed = 0.5;
    const small = w < 520;
    const m2 = small ? 16 : 40, cx = w / 2;
    const ds = dispSize(w), titleY = r(m2 + 34 + ds * 0.72), fy0 = titleY + 32 + 44;
    const fixedB = 30 + 40 + 18 + m2;
    const h = Math.max(avail, fy0 + 180 + fixedB), ctaY = h - m2 - 58, room = ctaY - 30 - fy0;
    const fh = Math.min(mobile ? 420 : 480, room, (mobile ? w - 2 * m2 - 40 : 600) / RATIO);
    const fy = mobile ? fy0 + (room - fh) / 2 : fy0, fw = fh * RATIO, fx = cx - fw / 2;
    const cxS = Math.min(cx + 400, w - m2 - 110), cxL = Math.max(cx - 400, m2 + 110);
    const s = Math.min((fh * 0.78) / 282, (w * 0.25) / 170, 1.2), cyS = fy + fh / 2;
    const sx = (X: number) => cxS + (X - 1000) * s, sy = (Y: number) => cyS + (Y - 371) * s;
    const g = setup(w, h);

    Rc(g, m2, m2, w - 2 * m2, h - 2 * m2);
    const con = G(g);
    const R0 = m2 - 16, R1 = h - m2 - 16, RT = 1800;
    const ys = [titleY, titleY + 32, fy, fy + fh, ctaY, ctaY + 40, ...(mobile ? [] : [sy(230), sy(400), sy(512), cyS - 80 * s, cyS + 80 * s])];
    ys.forEach((y) => draw(L(con, m2, y, w - m2, y, 'con'), Math.max(0, (RT * (y - R0)) / (R1 - R0)), 500));
    const tri = small ? 70 : 120, T0 = 1900, TT = 1600, X0 = m2 + 4, X1 = w - m2 - tri - 4;
    const xs = [...new Set([fx, cx, fx + fw, cx - 100, cx + 100, ...(mobile ? [] : [sx(920), sx(1000), sx(1080), cxL - 80 * s, cxL, cxL + 80 * s])].map(r))];
    xs.forEach((x) => draw(L(con, x, h - m2, x, m2, 'con'), Math.max(T0, T0 + (TT * (x - X0)) / (X1 - X0)), 500));

    // Régua paralela e esquadro: passam uma vez e somem.
    const tools = G(g), rule = G(tools), sq = G(tools);
    Rc(rule, m2, 0, w - 2 * m2, 16, 'hair panel-f');
    for (let x = m2 + 24, i = 1; x < w - m2; x += 24, i++) L(rule, x, 0, x, i % 5 ? 4 : 8);
    P(sq, `M0 0 V${-tri} L${tri} 0 Z`, 'hair panel-f').style.fillOpacity = '0.85';
    const k = tri * 0.15;
    P(sq, `M${k} ${-k} V${-tri + 3.4 * k} L${tri - 3.4 * k} ${-k} Z`, 'hair');
    if (anim) {
      rule.animate([{transform: `translate(0, ${R0}px)`}, {transform: `translate(0, ${R1}px)`}], {duration: RT * speed, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'both'});
      sq.animate([{transform: `translate(${X0}px, ${R1}px)`}, {transform: `translate(${X1}px, ${R1}px)`}], {duration: TT * speed, delay: T0 * speed, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'both'});
      fade(sq, T0 - 200, 300);
      tools.animate([{opacity: 1}, {opacity: 0}], {duration: 400 * speed, delay: (T0 + TT + 200) * speed, fill: 'forwards'});
    } else tools.remove();

    const ink = T0 + TT + 300;
    const [title, tag] = titleBlock(cx, titleY, ds, true);
    wipe(title, ink, 900);
    wipe(tag, ink + 250, 800);
    wipe(flask(fx, fy, fh), ink + 450, 1400, 'down');
    fade(L(g, cx, fy - 12, cx, fy + fh + 14, 'center'), ink + 700);
    fade(cta(cx - 100, ctaY), ink + 1300);
    if (mobile) return;

    const cut = ink + 1800, cp = G(g), al = 36;
    for (const [y0, y1] of [[fy - 14, fy + 4], [fy + fh - 4, fy + fh + 14]]) L(cp, cx, y0, cx, y1, 'hair thick');
    for (const y of [fy - 14, fy + fh + 14]) {
      arrowEnd(L(cp, cx, y, cx + al, y));
      T(cp, cx + al + 10, y + 4, 'A', 't-val');
    }
    fade(cp, cut, 400);

    const lab = G(g);
    T(lab, cxS, sy(230) - 26, 'SEÇÃO A-A', 't-lbl', 'middle');
    T(lab, cxS, sy(230) - 12, 'ESC. 1:2', 't-lbl t-s', 'middle');
    T(lab, cxS, sy(512) + 28, 'NÍVEL: EM EVOLUÇÃO', 't-lbl t-s', 'middle');
    fade(lab, cut + 100);

    const sec = G(g, {transform: `translate(${cxS - 1000 * s} ${cyS - 371 * s}) scale(${s})`});
    const O = 'M988 250 H1012 V300 L1080 470 L1000 512 L920 470 L988 300 Z';
    const I = 'M994 250 H1006 V304 L1068 467 L1000 500 L932 467 L994 304 Z';
    const CAP = 'M975 230 H1025 L1015 250 H985 Z';
    const wall = S('path', {d: `${O} ${I}`, 'fill-rule': 'evenodd', fill: `url(#${ID}-hatch)`}, sec);
    const capF = S('path', {d: CAP, fill: `url(#${ID}-hatch)`}, sec);
    fade(wall, cut + 900, 500);
    fade(capF, cut + 900, 500);
    draw(P(sec, O), cut + 200, 900);
    draw(P(sec, I), cut + 400, 900);
    draw(P(sec, CAP), cut + 300, 600);
    const clip = S('clipPath', {id: `${ID}-liq`}, svg.querySelector('defs')!);
    Rc(clip, 920, 400, 160, 120, '');
    // Dois grupos: a animação de clip-path não pode trocar o recorte do líquido.
    const liq = G(G(sec, {'clip-path': `url(#${ID}-liq)`}));
    S('path', {d: I, fill: `url(#${ID}-hatch-sig)`}, liq);
    wipe(liq, cut + 1300, 1500, 'up');
    fade(L(sec, 958, 400, 1042, 400, 'hair sig-s dash'), cut + 2600);

    // Vista superior à esquerda, espelhando a seção: equilibra a folha.
    const tv = G(g), a = 80 * s, c = 25 * s, n = 12 * s;
    const square = (q: number) => `M${cxL - q} ${cyS - q} H${cxL + q} V${cyS + q} H${cxL - q} Z`;
    T(tv, cxL, sy(230) - 26, 'VISTA SUPERIOR', 't-lbl', 'middle');
    T(tv, cxL, sy(230) - 12, 'ESC. 1:2', 't-lbl t-s', 'middle');
    fade(tv, cut + 100);
    const face = P(g, `M${cxL + a} ${cyS - a} L${cxL + a} ${cyS + a} L${cxL + c} ${cyS + c} L${cxL + c} ${cyS - c} Z`, '');
    face.setAttribute('fill', `url(#${ID}-hatch-sig)`);
    fade(face, cut + 1300, 600);
    draw(P(g, square(a)), cut + 200, 900);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v], i) => draw(L(g, cxL + u * a, cyS + v * a, cxL + u * c, cyS + v * c), cut + 500 + i * 80, 500));
    draw(P(g, square(c)), cut + 300, 600);
    fade(P(g, square(n), 'hair dash'), cut + 900);
    const cl = G(g);
    L(cl, cxL - a - 14, cyS, cxL + a + 14, cyS, 'center');
    L(cl, cxL, cyS - a - 14, cxL, cyS + a + 14, 'center');
    fade(cl, cut + 700);
    animDim(dimH(g, cxL - a, cxL + a, cyS + a, cyS + a + 36, String(PART.w)), cut + 1000);
  }

  /* ---------- C. Relatório de inspeção ---------- */
  function flaskPart(g: Element, fx: number, fy: number, fh: number, bx: number) {
    const fw = fh * RATIO;
    fade(flask(fx, fy, fh), 300, 900);
    animDim(dimV(g, fy, fy + fh, fx - 4, fx - 36, `${PART.h} ±0,5`), 700);
    animDim(dimH(g, fx, fx + fw, fy + fh, fy + fh + 80, `${PART.w} ±0,5`), 900);

    const bpX = fx + 0.6 * fw, bpY = fy + fh, dat = G(g);
    P(dat, `M${bpX - 8} ${bpY + 14} L${bpX + 8} ${bpY + 14} L${bpX} ${bpY + 2} Z`, 'ink-f');
    L(dat, bpX, bpY + 14, bpX, bpY + 30);
    Rc(dat, bpX - 12, bpY + 30, 24, 24);
    T(dat, bpX, bpY + 47, 'A', 't-val', 'middle');
    fade(dat, 1100);

    const gx = fx + fw + 8, gy = fy + 0.9 * fh, gd = G(g);
    arrowEnd(L(gd, gx, gy + 12, fx + 0.68 * fw, fy + 0.8 * fh));
    Rc(gd, gx, gy, 106, 24);
    L(gd, gx + 30, gy, gx + 30, gy + 24);
    L(gd, gx + 76, gy, gx + 76, gy + 24);
    P(gd, `M${gx + 7} ${gy + 18} L${gx + 12} ${gy + 6} L${gx + 23} ${gy + 6} L${gx + 18} ${gy + 18} Z`);
    T(gd, gx + 53, gy + 17, '0,1', 't-val', 'middle');
    T(gd, gx + 91, gy + 17, 'A', 't-val', 'middle');
    fade(gd, 1300);

    [[0.5, 0.09, 0], [0.51, 0.27, 0], [0.61, 0.73, 10]].forEach(([u, v, dy], i) => {
      const tx = fx + u * fw, ty = fy + v * fh, ld = leader(g, bx - 14, ty + dy, tx, ty), b = balloon(g, bx, ty + dy, i + 1);
      fade(ld.g, 1500 + i * 150, 300);
      fade(b, 1500 + i * 150, 300);
    });
  }

  function report(g: Element, x0: number, y0: number, tw: number) {
    const rp = G(g);
    T(rp, x0, y0, 'RELATÓRIO DE INSPEÇÃO Nº 001', 't-title');
    T(rp, x0, y0 + 28, `PEÇA FRASCO ${PART.drawing} · REV. ${PART.rev} · ${PART.material}`, 't-lbl t-s');
    const top = y0 + 60, rowH = 40;
    const cols = [x0, x0 + 36, x0 + tw - 300, x0 + tw - 200, x0 + tw - 104, x0 + tw];
    Rc(rp, x0, top, tw, 30, 'hair panel-f');
    ['Nº', 'CARACTERÍSTICA', 'ESPECIFICAÇÃO', 'MEDIDO', 'RESULTADO'].forEach((hd, i) => T(rp, cols[i] + 8, top + 19, hd, 't-lbl t-s'));
    L(rp, x0, top, x0 + tw, top, 'hair rule');
    wipe(rp, 1800, 700, 'down');

    const rows = [
      ['ALTURA TOTAL', '240 ±0,5', '240,2', 'CONFORME'],
      ['LARGURA', '190 ±0,5', '189,9', 'CONFORME'],
      ['PLANEZA DA BASE', '0,1', '0,04', 'CONFORME'],
      ['VEDAÇÃO DA TAMPA', 'ESTANQUE', 'ESTANQUE', 'CONFORME'],
      ['LOTE', '—', PART.lot, 'REGISTRADO'],
    ];
    const R0 = 2400, RS = 600;
    rows.forEach((row, i) => {
      const y = top + 30 + i * rowH, rg = G(g), d = R0 + i * RS, by = y + rowH / 2 + 4;
      L(rg, x0, y + rowH, x0 + tw, y + rowH);
      T(rg, cols[0] + 8, by, String(i + 1), 't-val', 'start', 12);
      T(rg, cols[1] + 8, by, row[0], 't-val', 'start', 12);
      T(rg, cols[2] + 8, by, row[1], 't-val', 'start', 12);
      const m = T(rg, cols[4] - 8, by, '', 't-val', 'end', 12);
      const res = T(rg, cols[4] + 8, by, row[3], 't-lbl sigtxt');
      fade(rg, d, 300);
      type(m, row[2], d + 100, 45);
      fade(res, d + 550, 200);
    });
    const bottom = top + 30 + rows.length * rowH;
    cols.slice(1, -1).forEach((x) => fade(L(g, x, top, x, bottom), 1900));
    return {bottom, done: R0 + rows.length * RS + 300};
  }

  function stamp(g: Element, x: number, y: number, delay: number) {
    const st = G(g, {transform: `translate(${x} ${y}) rotate(-6)`}), si = G(st);
    Rc(si, -140, -50, 280, 100, 'hair rule sig-s');
    Rc(si, -132, -42, 264, 84, 'hair sig-s');
    T(si, 0, 2, 'INSPECIONADO', 't-title sigtxt', 'middle');
    T(si, 0, 28, `LOTE ${PART.lot}`, 't-lbl sigtxt', 'middle');
    if (anim) {
      si.style.transformBox = 'fill-box';
      si.style.transformOrigin = 'center';
      si.animate([{transform: 'scale(1.5)', opacity: 0}, {transform: 'scale(1)', opacity: 1}], {duration: 240, delay, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'backwards'});
    }
  }

  function buildC(w: number, avail: number) {
    const small = w < 520, cx = w / 2, ds = dispSize(w);
    const top = small ? 16 : 40, titleY = r(top + ds * 0.72 + 16), ctaY = titleY + 32 + 24;
    if (mobile) {
      // Mesma ordem da home: título, subtítulo, frasco, botão.
      const fy0 = titleY + 32 + 36, h = Math.max(avail, fy0 + 200 + 46 + 40 + 24 + top);
      const ctaM = h - top - 40 - 24, room = ctaM - 46 - fy0;
      const fh = Math.min(380, room, (w - 2 * top - 110) / RATIO), fy = fy0 + (room - fh) / 2, fx = cx - (fh * RATIO) / 2;
      const g = setup(w, h);
      const [title, tag] = titleBlock(cx, titleY, ds);
      wipe(title, 0, 800);
      wipe(tag, 200, 700);
      fade(flask(fx, fy, fh), 300, 900);
      flaskDims(g, fx, fy, fh, 28, 700, ' ±0,5');
      fade(cta(cx - 100, ctaM), 1100);
      return;
    }
    const cw = Math.min(w, 1240), ox = (w - cw) / 2, below = ctaY + 40 + 56;
    const colL = cw * 0.45, x0 = ox + colL + 20, tw = cw - colL - 60;
    const fhMax = Math.min(340, (colL - 40 - 36 - 76) / RATIO);
    const h = Math.max(avail, below + 530), g = setup(w, h);
    const fh = Math.min(fhMax, h - below - 150), fw = fh * RATIO, fx = ox + 40 + 36 + (colL - 40 - 36 - 76 - fw) / 2, fy = below + 20;

    const [title, tag] = titleBlock(cx, titleY, ds);
    wipe(title, 0, 800);
    wipe(tag, 200, 700);
    fade(cta(cx - 100, ctaY), 400);
    flaskPart(g, fx, fy, fh, fx + fw + 60);
    const rep = report(g, x0, below + 30, tw);
    stamp(g, x0 + tw / 2, rep.bottom + 100, rep.done);
  }

  /* ---------- montagem ---------- */
  const builders = {a: buildA, b: buildB, c: buildC};

  const reset = () => {
    timers.forEach(clearTimeout);
    timers = [];
    for (const n of html) n.getAnimations().forEach((a) => a.cancel());
  };

  // Espaço abaixo da navbar, como a dobra do topo da home.
  const avail = () => Math.max(480, window.innerHeight - (document.querySelector('.navbar')?.clientHeight ?? 60));

  let lastW = 0;
  let lastH = 0;
  let current: Variant = 'a';

  const build = (variant: Variant) => {
    reset();
    current = variant;
    speed = 1;
    mobile = !matchMedia('(min-width: 997px)').matches;
    lastW = root.clientWidth;
    lastH = avail();
    builders[variant](lastW, lastH);
  };

  // Redimensionar refaz a folha sem animação; a barra do navegador no celular não conta.
  let pending = 0;
  const onResize = () => {
    clearTimeout(pending);
    pending = window.setTimeout(() => {
      if (root.clientWidth === lastW && Math.abs(avail() - lastH) < 80) return;
      anim = false;
      build(current);
    }, 150);
  };
  window.addEventListener('resize', onResize);

  return {
    build,
    dispose() {
      clearTimeout(pending);
      window.removeEventListener('resize', onResize);
      reset();
    },
  };
}
