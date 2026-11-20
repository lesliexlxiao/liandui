// 人体肌群示意图（SVG，正面 + 背面）
import { MUSCLE_NAMES } from './data/meta.js';
const E = (cx, cy, rx, ry, r = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${r ? ` transform="rotate(${r} ${cx} ${cy})"` : ''}`;
const RR = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"`;
const BASE = [E(60, 18, 10, 12), RR(55, 28, 10, 10, 3), E(60, 76, 23, 40), E(60, 110, 17, 9), E(24, 122, 4, 6), E(96, 122, 4, 6), E(49, 172, 6, 5), E(71, 172, 6, 5), E(47, 229, 7, 4), E(73, 229, 7, 4)];
const FRONT = [
  ['delt-side', E(31, 51, 5, 9, -15)], ['delt-side', E(89, 51, 5, 9, 15)], ['delt-front', E(40, 47, 8, 8)], ['delt-front', E(80, 47, 8, 8)],
  ['chest', E(49, 57, 11, 9)], ['chest', E(71, 57, 11, 9)], ['biceps', E(29, 74, 5.5, 12, 8)], ['biceps', E(91, 74, 5.5, 12, -8)],
  ['forearms', E(25, 100, 5, 14, 8)], ['forearms', E(95, 100, 5, 14, -8)], ['abs', RR(51, 67, 18, 38, 5)], ['obliques', E(43, 84, 4.5, 13)], ['obliques', E(77, 84, 4.5, 13)],
  ['hip-flexors', E(50, 112, 6, 5, 30)], ['hip-flexors', E(70, 112, 6, 5, -30)], ['quads', E(49, 144, 10, 25, 4)], ['quads', E(71, 144, 10, 25, -4)], ['adductors', E(57, 134, 3, 13, -4)], ['adductors', E(63, 134, 3, 13, 4)], ['calves', E(48, 200, 5.5, 20)], ['calves', E(72, 200, 5.5, 20)],
];
const BACK = [
  ['upperback', '<path d="M60 30 L80 44 L72 70 L60 76 L48 70 L40 44 Z"'], ['delt-side', E(31, 51, 5, 9, -15)], ['delt-side', E(89, 51, 5, 9, 15)], ['delt-rear', E(38, 48, 8, 8)], ['delt-rear', E(82, 48, 8, 8)],
  ['triceps', E(29, 74, 5.5, 12, 8)], ['triceps', E(91, 74, 5.5, 12, -8)], ['forearms', E(25, 100, 5, 14, 8)], ['forearms', E(95, 100, 5, 14, -8)], ['lats', E(46, 83, 8, 18, -12)], ['lats', E(74, 83, 8, 18, 12)],
  ['rotator', E(48, 52, 6, 5, -20)], ['rotator', E(72, 52, 6, 5, 20)], ['lowerback', RR(52, 92, 16, 18, 4)], ['abductors', E(41, 110, 4.5, 6, 15)], ['abductors', E(79, 110, 4.5, 6, -15)], ['glutes', E(51, 120, 10, 10)], ['glutes', E(69, 120, 10, 10)], ['hamstrings', E(49, 152, 9, 22, 3)], ['hamstrings', E(71, 152, 9, 22, -3)], ['calves', E(48, 197, 7, 18)], ['calves', E(72, 197, 7, 18)],
];
export const BACKSIDE = new Set(['abductors', 'rotator', 'delt-rear', 'lats', 'upperback', 'triceps', 'lowerback', 'glutes', 'hamstrings']);
export function bodyMap({ main = [], aux = [], sel = [], views = 'fb', interactive = false } = {}) {
  const fill = (k) => (main.includes(k) ? 'var(--mus)' : aux.includes(k) ? 'var(--mus-soft)' : 'var(--base)');
  const tag = (s) => (s.startsWith('<path') ? 'path' : s.startsWith('<rect') ? 'rect' : 'ellipse');
  const reg = (list) => list.map(([k, s]) => `${s} class="m" data-m="${k}" fill="${fill(k)}" stroke="${sel.includes(k) ? 'var(--gold)' : 'var(--base-line)'}" stroke-width="${sel.includes(k) ? 2 : 1}"${interactive ? ` tabindex="0" role="button" aria-label="${MUSCLE_NAMES[k]}"` : ''}><title>${MUSCLE_NAMES[k]}</title></${tag(s)}>`).join('');
  const base = BASE.map((s) => `${s} fill="var(--base-dim)"/>`).join('');
  const two = views.length > 1;
  const one = (v, dx) => `<g transform="translate(${dx} 0)">${base}${reg(v === 'f' ? FRONT : BACK)}${two ? `<text x="60" y="246" text-anchor="middle" font-size="10" fill="var(--muted)">${v === 'f' ? '正面' : '背面'}</text>` : ''}</g>`;
  return `<svg viewBox="0 0 ${two ? 250 : 120} ${two ? 250 : 238}" class="${interactive ? 'map-i' : ''}" role="img" aria-label="肌群示意图">${[...views].map((v, i) => one(v, i * 130)).join('')}</svg>`;
}
