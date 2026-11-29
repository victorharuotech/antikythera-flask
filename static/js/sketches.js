// Ilustrações no estilo das figuras negras da cerâmica grega: fundo laranja, silhuetas
// pretas cheias, detalhes "incisos" em laranja por dentro do preto, vermelho de retoque
// e uma faixa de meandro embaixo. Cada função devolve uma string <svg>.

const BK = 'var(--bf-black)', OR = 'var(--bf-ground)', RD = 'var(--bf-red)';
let uid = 0;

const fill = (d, c = BK) => `<path d="${d}" fill="${c}"/>`;
const dot = (x, y, r, c = BK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const line = (d, w = 2.2, c = BK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const cut = (d, w = 1.1) => line(d, w, OR);            // incisão: risco laranja sobre o preto
const ring = (x, y, r, w = 1.1, c = OR) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;

function plate(body, label) {
  const id = `mq${++uid}`;
  return `<svg viewBox="0 0 160 120" role="img" aria-label="${label}" class="sketch">
    <defs><pattern id="${id}" width="16" height="10" patternUnits="userSpaceOnUse">
      <path d="M1 9 V1 H13 V7 H5 V4 H9" fill="none" stroke="${BK}" stroke-width="1.6"/><path d="M13 9 H17" stroke="${BK}" stroke-width="1.6"/></pattern></defs>
    <rect width="160" height="120" fill="${OR}"/>${body}
    <rect y="108" width="160" height="12" fill="url(#${id})"/><path d="M0 107 H160" stroke="${BK}" stroke-width="1.4"/></svg>`;
}
// raios de sol pretos em volta de um disco
const sunDisc = (x, y, r, rays = true) => `${rays ? Array.from({ length: 12 }, (_, i) => {
  const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a);
  return line(`M${x + c * (r + 3)} ${y + s * (r + 3)} L${x + c * (r + 8)} ${y + s * (r + 8)}`, 1.8);
}).join('') : ''}${dot(x, y, r)}${ring(x, y, r * 0.62, 1)}`;
const star = (x, y, r = 5, c = BK) => line(`M${x} ${y - r} V${y + r} M${x - r} ${y} H${x + r} M${x - r * .65} ${y - r * .65} L${x + r * .65} ${y + r * .65} M${x + r * .65} ${y - r * .65} L${x - r * .65} ${y + r * .65}`, 1.6, c);
const water = (y) => `${fill(`M0 ${y} Q20 ${y - 6} 40 ${y} T80 ${y} T120 ${y} T160 ${y} V107 H0Z`)}${cut(`M0 ${y + 8} Q20 ${y + 3} 40 ${y + 8} T80 ${y + 8} T120 ${y + 8} T160 ${y + 8} M0 ${y + 16} Q20 ${y + 11} 40 ${y + 16} T80 ${y + 16} T120 ${y + 16} T160 ${y + 16}`)}`;
const reed = (x, base, h) => `${line(`M${x} ${base} Q${x + 2} ${base - h / 2} ${x - 2} ${base - h}`, 1.8)}${fill(`M${x - 2} ${base - h} l-6 -9 l5 2 l1 -10 l3 9 l5 -6 l-2 9Z`)}`;
const wheat = (x, base, s = 1) => `${line(`M${x} ${base} Q${x + 2 * s} ${base - 26 * s} ${x} ${base - 42 * s}`, 1.6)}${Array.from({ length: 5 }, (_, i) =>
  `<ellipse cx="${x - 3 * s}" cy="${base - (28 + i * 4) * s}" rx="${2.4 * s}" ry="${1.3 * s}" transform="rotate(-35 ${x - 3 * s} ${base - (28 + i * 4) * s})" fill="${BK}"/><ellipse cx="${x + 3 * s}" cy="${base - (28 + i * 4) * s}" rx="${2.4 * s}" ry="${1.3 * s}" transform="rotate(35 ${x + 3 * s} ${base - (28 + i * 4) * s})" fill="${BK}"/>`).join('')}`;

/* ---------- Planetas ---------- */
export const PLANET_SKETCH = {
  saturn: () => plate(`
    ${line('M14 74 Q80 52 146 34', 7)}${dot(80, 56, 28)}
    ${cut('M55 44 Q80 38 105 44 M53 56 Q80 50 107 56 M56 68 Q80 63 104 68')}
    ${line('M18 80 Q80 64 142 40', 7)}${cut('M20 79 Q80 63 140 41', .9)}
    ${star(132, 18, 4)}${star(22, 22, 3)}`, 'Saturno em figuras negras, com os anéis'),
  jupiter: () => plate(`
    ${dot(72, 56, 36)}
    ${cut('M39 42 Q72 34 105 42 M37 52 Q72 46 107 52 M37 63 Q72 57 107 63 M41 74 Q72 69 103 74')}
    <ellipse cx="86" cy="68" rx="8" ry="4.5" fill="${RD}"/>
    ${dot(124, 52, 2.6)}${dot(134, 56, 2.2)}${dot(144, 51, 2.4)}${dot(20, 60, 2.4)}`, 'Júpiter em figuras negras, com faixas, a Grande Mancha em vermelho e quatro luas'),
  mars: () => plate(`
    ${dot(80, 56, 32)}
    ${cut('M68 30 Q80 25 92 30 Q80 36 68 30Z')}${fill('M54 54 Q70 46 90 52 Q104 56 100 62 Q80 60 58 64Z', RD)}
    ${cut('M60 74 Q80 70 100 76', .9)}
    ${dot(130, 34, 2.6)}${dot(140, 72, 1.8)}`, 'Marte em figuras negras, com a calota polar e as luas Fobos e Deimos'),
  venus: () => plate(`
    <circle cx="80" cy="56" r="32" fill="none" stroke="${BK}" stroke-width="1.4" stroke-dasharray="3 4"/>
    ${fill('M80 24 A32 32 0 0 0 80 88 A18 32 0 0 1 80 24Z')}${cut('M64 40 Q70 46 66 54 M60 64 Q68 70 64 78')}
    ${star(130, 30, 8)}${dot(130, 30, 2.4)}`, 'Vênus em figuras negras, em fase crescente, como estrela da manhã'),
  mercury: () => plate(`
    ${dot(96, 56, 24)}${ring(88, 48, 4)}${ring(104, 62, 3)}${ring(86, 66, 2.2)}${ring(106, 44, 1.8)}
    ${sunDisc(30, 56, 10)}${line('M48 56 H66', 1.4, BK)}`, 'Mercúrio em figuras negras, cheio de crateras e sempre perto do Sol'),
};

/* ---------- Egito: as três estações ---------- */
export const SEASON_SKETCH = {
  akhet: () => plate(`${water(80)}${reed(16, 82, 34)}${reed(26, 82, 26)}${reed(146, 82, 32)}
    ${fill('M54 70 Q80 80 106 70 L100 78 Q80 86 60 78Z')}${line('M80 70 V40', 1.8)}${fill('M80 42 L100 64 H80Z')}${cut('M84 50 L94 62', .9)}
    ${star(120, 18, 7)}${dot(120, 18, 2)}`, 'A cheia do Nilo, com Sírius no céu e um barco a vela'),
  peret: () => plate(`${fill('M0 82 L160 74 V107 H0Z')}${cut('M0 90 L160 82 M0 98 L160 90')}
    ${[22, 46, 70, 94, 118, 142].map((x, i) => line(`M${x} ${80 - i * 1.3} q-2 -7 -6 -9 M${x} ${80 - i * 1.3} q2 -8 7 -10 M${x} ${80 - i * 1.3} v-7`, 1.6)).join('')}
    ${dot(42, 24, 6)}${fill('M36 32 Q42 30 48 32 L52 56 L46 56 L44 72 L40 72 L38 56 L32 56Z')}${line('M48 36 L62 44', 2.4)}${line('M36 36 L26 44', 2.4)}${cut('M38 40 L46 40 M37 48 L47 48', .8)}
    ${[66, 70, 74].map(x => dot(x, 50 + (x - 66), 1.2)).join('')}${sunDisc(128, 24, 9)}`, 'Um lavrador semeia os campos de lama fértil'),
  shemu: () => plate(`${sunDisc(132, 22, 10)}
    ${wheat(28, 100, 1.4)}${wheat(40, 100, 1.2)}${wheat(52, 100, 1.4)}${fill('M22 82 Q40 76 58 82 L58 86 Q40 80 22 86Z', RD)}
    ${line('M86 100 L116 52', 3)}${fill('M116 52 Q140 44 148 64 Q136 56 120 60Z')}
    ${line('M66 102 H150', 1.6)}`, 'Feixes de trigo e uma foice sob o sol da colheita'),
};

/* ---------- Egito: um emblema por mês ---------- */
export const MONTH_SKETCH = [
  // Tote: o íbis de Thoth, a lua e a paleta de escriba
  () => plate(`${fill('M126 14 A14 14 0 1 0 126 42 A9 14 0 1 1 126 14Z')}
    ${fill('M44 96 Q36 70 50 56 Q62 44 76 50 Q84 56 78 66 Q70 74 58 72 Q54 84 56 96Z')}${line('M76 52 Q96 54 108 76 Q112 84 114 94', 2.4)}
    ${dot(68, 56, 1.6, OR)}${cut('M50 64 Q56 70 62 68 M52 80 Q54 88 54 94')}${line('M50 96 L48 104 M54 96 L58 104', 1.8)}
    ${fill('M14 92 H40 V100 H14Z')}${ring(20, 96, 2)}${ring(28, 96, 2)}`, 'O íbis de Thoth com a lua e a paleta de escriba'),
  // Faofi: a barca de Amon na festa de Opet
  () => plate(`${water(86)}${fill('M22 70 Q80 88 138 70 L130 82 Q80 94 30 82Z')}${fill('M66 50 H94 V72 H66Z')}${fill('M64 50 L80 40 L96 50Z')}
    ${cut('M70 56 H90 M70 64 H90 M36 78 Q80 88 124 78')}${line('M22 70 L14 58 M138 70 L146 58', 2.2)}${dot(14, 54, 4.5)}${dot(146, 54, 4.5)}`, 'A barca sagrada de Amon na festa de Opet'),
  // Atir: os chifres de Hathor com o disco solar
  () => plate(`${dot(80, 40, 17, RD)}${ring(80, 40, 17, 1.6, BK)}
    ${fill('M48 72 Q32 46 50 18 Q46 46 64 64Z M112 72 Q128 46 110 18 Q114 46 96 64Z')}
    ${fill('M58 74 Q80 88 102 74 Q104 96 88 104 Q80 108 72 104 Q56 96 58 74Z')}${dot(72, 88, 2, OR)}${dot(88, 88, 2, OR)}${cut('M74 98 Q80 101 86 98')}`, 'Os chifres de Hathor envolvendo o disco solar'),
  // Coiaque: o cajado e o mangual de Osíris sobre grãos que brotam
  () => plate(`${fill('M44 96 Q80 84 116 96 V106 H44Z')}${[56, 68, 80, 92, 104].map(x => line(`M${x} 92 q-2 -9 -6 -11 M${x} 92 q2 -10 6 -12`, 1.6)).join('')}
    ${line('M54 18 Q42 18 44 30 Q46 36 52 34 L98 76', 4)}${line('M104 18 L60 76', 4)}${line('M104 18 L112 34 M104 18 L118 26 M104 18 L118 18', 2.2)}${cut('M62 46 L66 42 M74 58 L78 54', 1)}`, 'O cajado e o mangual de Osíris sobre grãos que brotam'),
  // Tibi: a mesa de oferendas
  () => plate(`${fill('M38 66 H122 V73 H38Z M58 73 H64 V100 H58Z M96 73 H102 V100 H96Z M50 100 H110 V104 H50Z')}
    ${fill('M50 66 Q50 50 60 50 Q70 50 70 66Z M76 66 L82 40 L88 66Z M92 66 Q92 54 102 54 Q112 54 112 66Z')}${cut('M54 60 H66 M96 60 H108')}
    ${line('M82 34 Q78 26 84 20 M88 34 Q92 26 88 18', 1.6)}`, 'A mesa de oferendas com pães e incenso'),
  // Mequir: os campos verdejam
  () => plate(`${fill('M0 76 Q80 66 160 76 V107 H0Z')}${cut('M0 86 Q80 76 160 86 M0 96 Q80 86 160 96')}
    ${Array.from({ length: 8 }, (_, i) => wheat(12 + i * 19, 74 - (i % 2) * 3, .6)).join('')}${sunDisc(30, 24, 8)}`, 'Os campos verdes no meio da estação de crescer'),
  // Famenote: o cartucho com o ankh (Amenófis I divinizado)
  () => plate(`${fill('M56 14 H104 A24 24 0 0 1 104 14 V78 A24 24 0 0 1 56 78Z')}<rect x="56" y="12" width="48" height="88" rx="24" fill="${BK}"/>
    ${cut('M80 50 Q68 38 80 26 Q92 38 80 50 M70 50 H90 M80 50 V86', 2)}${line('M48 104 H112', 2.4)}`, 'O cartucho real com o ankh, o sinal da vida'),
  // Farmuti: Renenutet, a naja da colheita
  () => plate(`${wheat(120, 104, 1.2)}${wheat(134, 104, 1)}
    ${fill('M54 30 Q72 26 76 42 Q78 56 66 60 Q54 56 54 30Z')}${cut('M60 42 Q66 46 72 42 M62 50 Q66 52 70 50')}${dot(66, 38, 1.5, OR)}
    ${line('M64 60 Q60 80 74 90 Q92 100 82 104 Q60 108 40 102 Q30 98 44 94', 5)}`, 'Renenutet, a naja que protege a colheita, entre espigas'),
  // Pacom: o disco e o crescente de Khonsu
  () => plate(`${dot(80, 42, 17)}${ring(80, 42, 11, 1)}${fill('M48 48 Q80 96 112 48 Q80 80 48 48Z')}${line('M80 84 V102 M68 102 H92', 2.4)}
    ${star(28, 22, 5)}${star(134, 28, 4)}`, 'O disco e o crescente de Khonsu, deus da Lua'),
  // Paini: a Bela Festa do Vale, nas colinas de Tebas
  () => plate(`${fill('M0 84 L40 40 L66 60 L96 28 L160 84Z')}${fill('M88 60 H100 V76 H88Z', OR)}${cut('M30 62 L50 62 M100 52 L120 60')}${water(88)}${sunDisc(134, 20, 7)}`, 'As colinas de Tebas na Bela Festa do Vale'),
  // Epifi: o grão na eira e o forcado de joeirar
  () => plate(`${fill('M36 100 Q80 46 124 100Z')}${cut('M50 92 Q80 60 110 92 M64 96 Q80 74 96 96')}${line('M20 102 H140', 2)}
    ${line('M132 20 L110 92', 3)}${line('M132 20 l-6 -10 M132 20 l2 -12 M132 20 l9 -8', 2)}${[56, 70, 86, 100].map(x => dot(x, 44 - (x % 3), 1.4)).join('')}`, 'O monte de grão na eira e o forcado de joeirar'),
  // Mesori: o disco solar alado, nascimento de Rá
  () => plate(`${dot(80, 50, 13, RD)}${ring(80, 50, 13, 1.6, BK)}
    ${fill('M66 48 Q40 32 10 38 Q34 46 38 56 Q54 60 66 56Z M94 48 Q120 32 150 38 Q126 46 122 56 Q106 60 94 56Z')}
    ${cut('M20 42 Q36 46 44 52 M30 40 Q44 46 50 52 M140 42 Q124 46 116 52 M130 40 Q116 46 110 52')}
    ${fill('M70 62 Q80 72 90 62 Q86 78 80 80 Q74 78 70 62Z')}${line('M0 96 H160', 1.6)}`, 'O disco solar alado: o nascimento de Rá'),
  // Epagômenos: o arco de Nut e cinco estrelas para os cinco dias extras
  () => plate(`${line('M14 100 Q14 26 80 20 Q146 26 146 100', 7)}${cut('M14 96 Q16 30 80 24 Q144 30 146 96', .9)}
    ${[30, 55, 80, 105, 130].map((x, i) => star(x, 70 - (i === 2 ? 14 : i % 2 ? 6 : 0), 6, i === 2 ? RD : BK)).join('')}`, 'O arco de Nut e cinco estrelas para os cinco dias extras'),
];

/* ---------- Selene: a Lua na fase real do dia ---------- */
// elong: distância Lua–Sol em graus (0 = nova, 180 = cheia). A parte iluminada é a silhueta preta.
export function MOON_SKETCH(elong) {
  const cx = 80, cy = 54, r = 34, id = `lua${++uid}`;
  const k = Math.cos(elong * Math.PI / 180), rx = Math.abs(r * k).toFixed(2);
  const lit = `M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} A${rx} ${r} 0 0 ${k > 0 ? 0 : 1} ${cx} ${cy - r}Z`;
  const flip = elong > 180 ? `transform="translate(${cx * 2} 0) scale(-1 1)"` : '';
  return plate(`
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${BK}" stroke-width="1.4" stroke-dasharray="3 4"/>
    <clipPath id="${id}"><path d="${lit}" ${flip}/></clipPath>
    <path d="${lit}" fill="${BK}" ${flip}/>
    <g clip-path="url(#${id})">${ring(70, 42, 6)}${ring(92, 62, 4)}${ring(74, 70, 3)}${ring(96, 40, 2.4)}${ring(84, 52, 1.8)}${ring(60, 58, 2.2)}</g>
    ${star(26, 22, 5)}${star(136, 26, 4)}${star(142, 84, 3)}${star(18, 80, 3)}`, 'Selene, a Lua, desenhada na fase do dia');
}
