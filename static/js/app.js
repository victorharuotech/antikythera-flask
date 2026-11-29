// Manivela, reprodução, controles e leituras. As posições vêm da API Flask via Ephemeris;
// os textos do painel e das seções do diário vêm de /api/state.
import { createPainter, readColors, backLayout } from './dials.js';
import { Ephemeris } from './ephemeris.js';
import { PLANET_SKETCH, SEASON_SKETCH, MONTH_SKETCH, MOON_SKETCH } from './sketches.js';

const SYN = 29.530588861, YEAR = 365.2422;
const MONTHS = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const SPEEDS = [
  { label: '1 dia por segundo', v: 1 }, { label: '1 semana por segundo', v: 7 }, { label: '1 mês lunar por segundo', v: SYN },
  { label: '1 ano por segundo', v: YEAR }, { label: '1 Saros a cada 10 segundos', v: 223 * SYN / 10 },
];
const $ = id => document.getElementById(id);
const wideBox = () => dial.parentElement.clientWidth >= 700;
const RATIO = {
  front: () => 1,
  back: () => wideBox() ? 2 / 1.12 : 1 / 2.1,
  gears: () => dial.parentElement.clientWidth < 560 ? 3 / 4.4 : 4 / 3,
  planta: () => wideBox() ? 16 / 10.5 : 3 / 5.9,
};

/* ---------- Dados das seções do diário ---------- */
// ︎ pede a forma de texto do símbolo, não o emoji colorido
const GLYPH = { mercury: '☿︎', venus: '♀︎', mars: '♂︎', jupiter: '♃︎', saturn: '♄︎' };
const GLYPH_MEANING = {
  saturn: 'a foice de Cronos', jupiter: 'o raio de Zeus, ou a inicial Ζ', mars: 'o escudo e a lança de Ares',
  venus: 'o espelho de Afrodite', mercury: 'o caduceu de Hermes',
};

/* ---------- Calendário egípcio ---------- */
const SEASONS = {
  akhet: { name: 'Akhet', pt: 'Inundação', text: 'O Nilo transborda e cobre os campos de lama fértil. O ano ideal começa quando Sírius (Sothis) reaparece antes do Sol.' },
  peret: { name: 'Peret', pt: 'Emergência', text: 'As águas baixam e a terra "sai" da cheia. Hora de arar, semear e ver os campos verdejarem.' },
  shemu: { name: 'Shemu', pt: 'Colheita', text: 'Ceifa, eira e celeiros cheios, antes de o rio voltar a subir.' },
};
// [português, grego do mecanismo, origem egípcia, estação, deus ou festa, no campo]
const EG = [
  ['Tote', 'ΘΩΘ', 'Djehuty (Thoth)', 'akhet', 'Thoth, deus da escrita, da Lua e do cálculo, patrono dos escribas.', 'Abre o ano. O rio sobe, e os escribas medem a cheia nos nilômetros.'],
  ['Faofi', 'ΦΑΩΦΙ', 'Pa-en-Ipet, "o de Opet"', 'akhet', 'A festa de Opet: Amon viaja de barca de Karnak a Luxor.', 'Cheia no auge: os campos viram um lago.'],
  ['Atir', 'ΑΘΥΡ', 'Hut-Hor, "casa de Hórus", ou seja, Hathor', 'akhet', 'Hathor, deusa da alegria, da música e do amor.', 'As águas começam a baixar.'],
  ['Coiaque', 'ΧΟΙΑΚ', 'Ka-her-ka, "ka sobre ka"', 'akhet', 'Os Mistérios de Osíris: figuras de lama com grãos eram plantadas e brotavam como o deus renascido.', 'Fim da cheia: a terra está pronta.'],
  ['Tibi', 'ΤΥΒΙ', 'Ta-aabet, "a oferenda"', 'peret', 'Oferendas aos deuses e aos mortos.', 'Arar e semear na lama ainda úmida.'],
  ['Mequir', 'ΜΕΧΕΙΡ', 'Mekhir; a origem é discutida', 'peret', 'Associação incerta: as fontes divergem.', 'Os campos verdejam.'],
  ['Famenote', 'ΦΑΜΕΝΩΘ', 'Pa-en-Amenhotep', 'peret', 'Amenófis I, faraó divinizado, patrono dos artesãos de Tebas.', 'O trigo e a cevada crescem.'],
  ['Farmuti', 'ΦΑΡΜΟΥΘΙ', 'Pa-en-Renenutet', 'peret', 'Renenutet, a naja que nutre e protege a colheita.', 'Começa a ceifa.'],
  ['Pacom', 'ΠΑΧΩΝ', 'Pa-en-Khonsu', 'shemu', 'Khonsu, deus da Lua, filho de Amon e Mut.', 'Ceifa e transporte dos feixes.'],
  ['Paini', 'ΠΑΥΝΙ', 'Pa-en-Inet, "o do vale"', 'shemu', 'A Bela Festa do Vale: Amon visita os templos funerários de Tebas.', 'Debulha na eira.'],
  ['Epifi', 'ΕΠΙΦΙ', 'Ipip; a origem é discutida', 'shemu', 'Associação incerta.', 'Joeirar o grão e guardar nos celeiros; o calor aperta.'],
  ['Mesori', 'ΜΕΣΟΡΗ', 'Mesut-Ra, "nascimento de Rá"', 'shemu', 'Rá, o Sol que renasce no Ano Novo.', 'Fim do ano: todos esperam a nova cheia.'],
  ['Epagômenos', 'ΕΠΑΓΟΜΕΝΑΙ', 'heriu-renpet, "os que estão sobre o ano"', 'fora', 'Nascem Osíris, Hórus, Seth, Ísis e Néftis, filhos de Nut (segundo Plutarco).', 'Cinco dias de festa, fora dos meses.'],
];
const EG_SEASON_LABEL = { akhet: 'Akhet · Inundação', peret: 'Peret · Emergência', shemu: 'Shemu · Colheita', fora: 'Fora das estações' };
const egState = { sel: null, today: null, userPicked: false };

function buildEgito() {
  $('egito-seasons').innerHTML = Object.entries(SEASONS).map(([k, s]) => `
    <button class="season" data-season="${k}" type="button">
      ${SEASON_SKETCH[k]()}
      <em>${k === 'akhet' ? 'meses 1–4' : k === 'peret' ? 'meses 5–8' : 'meses 9–12'}</em>
      <strong>${s.name} · ${s.pt}</strong><span>${s.text}</span>
    </button>`).join('');
  $('egito-seasons').querySelectorAll('.season').forEach(b => b.onclick = () => pickMonth({ akhet: 0, peret: 4, shemu: 8 }[b.dataset.season], true));
  $('egito-strip').innerHTML = EG.map(([pt, gr, , season], i) => `
    <button class="mbtn" role="tab" type="button" data-i="${i}" data-season="${season}" aria-selected="false" tabindex="-1">
      <span class="s"></span><span class="g">${gr.length > 8 ? gr.slice(0, 5) + '.' : gr}</span><span class="p">${pt}</span><span class="today" hidden>hoje</span>
    </button>`).join('');
  $('egito-strip').querySelectorAll('.mbtn').forEach(b => b.onclick = () => pickMonth(+b.dataset.i, true));
  $('egito-strip').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault(); pickMonth((egState.sel + (e.key === 'ArrowRight' ? 1 : 12)) % 13, true, true);
  });
  pickMonth(0, false);
}
function pickMonth(i, byUser, focus) {
  egState.sel = i; if (byUser) egState.userPicked = true;
  const [pt, gr, origin, season, god, field] = EG[i];
  $('egito-strip').querySelectorAll('.mbtn').forEach(b => {
    const on = +b.dataset.i === i; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  });
  $('egito-seasons').querySelectorAll('.season').forEach(b => b.classList.toggle('on', b.dataset.season === season));
  const days = i < 12 ? `dias ${i * 30 + 1} a ${i * 30 + 30} do ano` : 'dias 361 a 365 do ano';
  $('egito-page').innerHTML = `
    <div>${MONTH_SKETCH[i]()}</div>
    <div>
      <span class="num">mês ${i < 12 ? i + 1 : '+5 dias'} · ${EG_SEASON_LABEL[season]}</span>
      <div class="greek">${gr}</div>
      <h3>${pt}</h3>
      <dl>
        <div><dt>Nome egípcio</dt><dd>${origin}</dd></div>
        <div><dt>Deus e festa</dt><dd>${god}</dd></div>
        <div><dt>No campo</dt><dd>${field}</dd></div>
        <div><dt>Quando</dt><dd>${days}</dd></div>
      </dl>
      <div class="pager">
        <button type="button" data-go="-1">← ${EG[(i + 12) % 13][0]}</button>
        <button type="button" data-go="1">${EG[(i + 1) % 13][0]} →</button>
        ${egState.today !== null && egState.today !== i ? '<button type="button" data-go="today">Ir para o mês de hoje</button>' : ''}
      </div>
    </div>
    ${egState.today === i ? '<span class="stamp">estamos aqui!</span>' : ''}`;
  $('egito-page').querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
    const g = b.dataset.go;
    pickMonth(g === 'today' ? egState.today : (i + +g + 13) % 13, true);
  });
}
function markEgyptToday(month) {
  if (egState.today === month) return;
  egState.today = month;
  $('egito-strip').querySelectorAll('.mbtn').forEach(b => { b.querySelector('.today').hidden = +b.dataset.i !== month; });
  pickMonth(egState.userPicked ? egState.sel : month, false);
}
const ASTRA = [
  { key: 'saturn', greek: 'Φαίνων', tr: 'Phainôn', pt: 'o Brilhante', roman: 'Stella Saturni', god: 'Cronos · Saturno', period: 'cerca de 30 anos para percorrer o zodíaco' },
  { key: 'jupiter', greek: 'Φαέθων', tr: 'Phaethôn', pt: 'o Resplandecente', roman: 'Stella Iovis', god: 'Zeus · Júpiter', period: '12 anos' },
  { key: 'mars', greek: 'Πυρόεις', tr: 'Pyroeis', pt: 'o Ígneo', roman: 'Stella Martis', god: 'Ares · Marte', period: '24 meses menos uns 6 dias' },
  { key: 'venus', greek: 'Ἑωσφόρος · Ἕσπερος', tr: 'Eôsphoros · Hesperos', pt: 'o que traz a Aurora · a estrela da tarde', roman: 'Lucifer · Vesper', god: 'Afrodite · Vênus', period: 'cerca de 1 ano; nunca a mais de dois signos do Sol' },
  { key: 'mercury', greek: 'Στίλβων', tr: 'Stilbôn', pt: 'o Cintilante', roman: 'Stella Mercurii', god: 'Hermes · Mercúrio', period: 'cerca de 1 ano; nunca a mais de um signo do Sol' },
];
const CASAS = [
  ['Áries', 'ΚΡΙΟΣ', 'Krios', 'o Carneiro', 'Abre o círculo: o Sol entra aqui no equinócio da primavera do hemisfério norte.'],
  ['Touro', 'ΤΑΥΡΟΣ', 'Tauros', 'o Touro', 'Traz as Plêiades, cujo nascer ao amanhecer marcava a colheita nos almanaques.'],
  ['Gêmeos', 'ΔΙΔΥΜΟΙ', 'Didymoi', 'os Gêmeos', 'Castor e Pólux, protetores dos marinheiros.'],
  ['Câncer', 'ΚΑΡΚΙΝΟΣ', 'Karkinos', 'o Caranguejo', 'O Sol chega ao ponto mais alto: solstício de verão.'],
  ['Leão', 'ΛΕΩΝ', 'Leôn', 'o Leão', 'O auge do calor, quando Sírius volta a nascer antes do Sol.'],
  ['Virgem', 'ΠΑΡΘΕΝΟΣ', 'Parthenos', 'a Virgem', 'Segura a espiga de trigo, a estrela Spica.'],
  ['Libra', 'ΧΗΛΑΙ', 'Chêlai', 'as Garras', 'No mecanismo são as garras do Escorpião. O nome Balança (ΖΥΓΟΣ) veio depois. Equinócio de outono.'],
  ['Escorpião', 'ΣΚΟΡΠΙΟΣ', 'Skorpios', 'o Escorpião', 'Antares, o rival de Ares, brilha vermelho no coração.'],
  ['Sagitário', 'ΤΟΞΟΤΗΣ', 'Toxotês', 'o Arqueiro', 'Aponta o arco para o centro da Via Láctea.'],
  ['Capricórnio', 'ΑΙΓΟΚΕΡΩΣ', 'Aigokerôs', 'o de chifres de cabra', 'O Sol no ponto mais baixo: solstício de inverno.'],
  ['Aquário', 'ΥΔΡΟΧΟΟΣ', 'Hydrochoos', 'o que derrama água', 'A estação das chuvas no Mediterrâneo.'],
  ['Peixes', 'ΙΧΘΥΕΣ', 'Ichthyes', 'os Peixes', 'Fecha o círculo antes de o Sol voltar a Áries.'],
];

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = { jd: Date.now() / 86400000 + 2440587.5, playing: !reduce, dir: 1, speed: 0, view: 'front', anomaly: true };
let presets = null, lastState = null, formFilled = false;

/* ---------- Canvas ---------- */
const cv = $('cv'), ctx = cv.getContext('2d'), dial = $('dial');
const C = readColors();
const painter = createPainter(ctx, C);
const eph = new Ephemeris();
let W = 0, H = 0, DPR = 1, dirty = true;

function resize() {
  dial.style.setProperty('--ratio', RATIO[S.view]());
  const r = cv.getBoundingClientRect();
  DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  W = r.width; H = r.height;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  painter.setSize(W, H);
  dirty = true;
}
new ResizeObserver(resize).observe(dial);
window.addEventListener('resize', () => dial.style.setProperty('--ratio', RATIO[S.view]()));

/* ---------- Glifos de Saros, um pedido por ciclo ---------- */
const glyphCache = new Map(), glyphPending = new Set();
function glyphsFor(cycle) {
  if (glyphCache.has(cycle)) return glyphCache.get(cycle);
  if (!glyphPending.has(cycle)) {
    glyphPending.add(cycle);
    fetch(`/api/saros/${cycle}`).then(r => r.json()).then(b => { glyphCache.set(cycle, b.glyphs); dirty = true; })
      .catch(showError).finally(() => glyphPending.delete(cycle));
  }
  return null;
}

/* ---------- Erros ---------- */
const errBox = $('e-go');
function showError(err) {
  errBox.textContent = `Não foi possível falar com o servidor Flask (${err.message}). Confira se o app.py está rodando e recarregue a página.`;
  errBox.hidden = false;
}
eph.onError = showError;

/* ---------- Leituras ---------- */
const row = (dt, dd) => `<div class="row"><dt>${dt}</dt><dd>${dd}</dd></div>`;
const sw = color => `<span class="sw" style="background:${color}"></span>`;
function renderState(st) {
  lastState = st;
  $('r-date').textContent = st.date;
  $('r-datesub').textContent = `calendário ${st.calendar} · DJ ${st.jd.toFixed(2)}`;
  let sky = row(`${sw(C.solar)}Sol <span class="gr-name">Ἥλιος</span>`, st.sun.text);
  sky += row(`${sw('#e6e6e0')}Lua <span class="gr-name">Σελήνη</span>`, `${st.moon.sign.text}<small>${st.moon.phase} · ${st.moon.illum}% iluminada</small>`);
  st.planets.forEach(p => {
    sky += row(`${sw(C['p-' + p.key])}${p.name} <span class="gr-name">${p.gr}</span>`, `${p.sign.text}${p.retro ? '<span class="chip">RETRÓGRADO</span>' : ''}`);
  });
  $('r-sky').innerHTML = sky;
  $('r-egy').textContent = `${st.egyptian.text} · ${st.egyptian.gr}`;
  $('r-cyc').innerHTML = st.cycles.map(c => `
    <div class="cyc">
      <div class="cyc-head"><span>${c.name} <span class="gr-name">${c.gr}</span></span><span class="mono">${c.value} / ${c.of}</span></div>
      <div class="bar" role="img" aria-label="${c.name}: ${Math.round(c.frac * 100)}% do ciclo"><i style="width:${(c.frac * 100).toFixed(2)}%"></i>${c.of <= 4 ? `<span class="ticks" style="--n:${100 / c.of}%"></span>` : ''}</div>
      <small>${c.detail}</small>
    </div>`).join('');
  const ne = st.nextEclipse;
  if (ne) {
    const solar = ne.type === 'solar';
    $('r-ecl').innerHTML = `<strong class="${solar ? 'sol' : 'lun'}">${solar ? 'Η · Eclipse solar' : 'Σ · Eclipse lunar'}</strong>
      <span class="date-sub">${ne.date} · ${ne.days < 1 ? 'em menos de um dia' : 'em ' + Math.round(ne.days) + ' dias'} · casa ${ne.sarosCell} do Saros</span>`;
  }
  renderJournal(st);
  if ((!formFilled || !S.playing) && !drag && !document.querySelector('#f-go :focus')) { syncForm(); formFilled = true; }
}

// Selene: o cartão muda todo dia, porque a fase muda todo dia
let seleneKey = '';
function renderSelene(m) {
  const key = `${m.sign.text}|${Math.round(m.elong / 3)}`;
  if (key === seleneKey) return;
  seleneKey = key;
  const waxing = m.elong < 180;
  $('selene-card').innerHTML = `
    <span class="tape"></span>
    <div>${MOON_SKETCH(m.elong)}</div>
    <div>
      <div class="glyph"><b aria-hidden="true">☽︎</b><span>glifo da Lua: o crescente</span></div>
      <div class="greek">Σελήνη</div>
      <div class="translit">Selênê · “a Luminosa”, de <em>selas</em>, brilho</div>
      <dl>
        <div><dt>Deusa</dt><dd>Selene, irmã de Hélio, o Sol, e de Eos, a Aurora. Cruza o céu numa carruagem puxada por dois cavalos.</dd></div>
        <div><dt>Em Roma</dt><dd><em>Luna</em></dd></div>
        <div><dt>Dois meses</dt><dd>27,3 dias para dar a volta no zodíaco e 29,5 dias de uma lua nova à outra. O mecanismo calcula os dois.</dd></div>
        <div><dt>No mecanismo</dt><dd>A bola meio prateada mostra a fase; o pino e ranhura imita sua pressa e sua preguiça; os nodos mostram quando pode haver eclipse.</dd></div>
      </dl>
      <span class="hand now">hoje: ${m.phase.toLowerCase()}, ${m.illum}% iluminada, ${m.age} dias desde a lua nova, em ${m.sign.text} (${m.sign.gr}). ${waxing ? 'Está crescendo!' : 'Está minguando.'}</span>
    </div>`;
}

let journalKey = '';
function renderJournal(st) {
  markEgyptToday(st.egyptian.month);
  renderSelene(st.moon);
  // Só redesenha os cartões quando algum signo ou retrogradação muda (os SVGs são pesados)
  const key = [st.sun.text, st.moon.sign.name, ...st.planets.map(p => p.sign.text + p.retro)].join('|');
  if (key === journalKey) return;
  journalKey = key;
  const byKey = Object.fromEntries(st.planets.map(p => [p.key, p]));
  $('astra-grid').innerHTML = ASTRA.map(a => {
    const p = byKey[a.key];
    return `<article class="pcard" style="--pc:${C['p-' + a.key]}">
      <span class="tape"></span>
      ${PLANET_SKETCH[a.key]()}
      <div class="glyph"><b aria-hidden="true">${GLYPH[a.key]}</b><span>glifo de ${p.name}: ${GLYPH_MEANING[a.key]}</span></div>
      <div class="greek">${a.greek}</div>
      <div class="translit">${a.tr} · “${a.pt}”</div>
      <dl>
        <div><dt>Planeta</dt><dd>${p.name}</dd></div>
        <div><dt>Deus</dt><dd>${a.god}</dd></div>
        <div><dt>Em Roma</dt><dd><em>${a.roman}</em></dd></div>
        <div><dt>Cícero</dt><dd>${a.period}</dd></div>
      </dl>
      <span class="hand now">agora: ${p.sign.text}${p.retro ? ', andando para trás!' : ''}</span>
    </article>`;
  }).join('');
  const occupants = Array.from({ length: 12 }, () => []);
  const idx = name => CASAS.findIndex(c => c[0] === name);
  occupants[idx(st.moon.sign.name)].push(['Lua', '#e6e6e0']);
  st.planets.forEach(p => occupants[idx(p.sign.name)].push([p.name, C['p-' + p.key]]));
  const sunIdx = idx(st.sun.name);
  $('casas-grid').innerHTML = CASAS.map(([pt, gr, tr, mean, note], i) => `
    <article class="casa${i === sunIdx ? ' sol' : ''}">
      <span class="n">${String(i * 30).padStart(3, '0')}°–${String(i * 30 + 30).padStart(3, '0')}°</span>
      <span class="greek">${gr}</span>
      <span class="pt">${pt}</span>
      <span class="mean">${tr}, “${mean}”</span>
      <p>${note}</p>
      ${occupants[i].length ? `<div class="dots">${occupants[i].map(([n, c]) => `<span class="dot" style="--pc:${c}"><i></i>${n}</span>`).join('')}</div>` : ''}
    </article>`).join('');
}

let stateBusy = false, stateJd = null, lastStateAt = 0;
async function refreshState(force) {
  const now = performance.now();
  if (stateBusy || (!force && now - lastStateAt < 250) || (!force && stateJd !== null && Math.abs(stateJd - S.jd) < 0.005)) return;
  stateBusy = true; lastStateAt = now;
  const jd = S.jd;
  try {
    const res = await fetch(`/api/state?jd=${jd}&anomaly=${S.anomaly ? 1 : 0}`);
    const body = await res.json();
    if (!res.ok) throw new Error(body.error);
    stateJd = jd; renderState(body);
  } catch (err) { showError(err); }
  finally { stateBusy = false; }
}

/* ---------- Laço ---------- */
let last = performance.now(), drag = null, drawError = null;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const rate = S.playing && !drag ? S.dir * SPEEDS[S.speed].v : 0;
  if (rate) { S.jd += rate * dt; dirty = true; }
  eph.ensure(S.jd, rate);
  if (dirty && W > 0) {
    const sample = eph.at(S.jd);
    if (sample) {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      try {
        painter.draw(S.view, sample, S.view === 'back' ? glyphsFor(Math.floor(sample.u / 223)) : null);
        if (drawError) { drawError = null; errBox.hidden = true; }
      } catch (err) {
        // Um erro de desenho não pode parar a animação nem deixar a tela preta sem explicação
        if (!drawError) {
          drawError = err;
          errBox.textContent = `Não consegui desenhar a vista "${S.view}" neste navegador (${err.name}: ${err.message}). As outras partes da página continuam funcionando.`;
          errBox.hidden = false;
          console.error(err);
        }
      }
      dirty = rate !== 0;
    }
  }
  refreshState(false);
  requestAnimationFrame(frame);
}

/* ---------- Manivela ---------- */
function centerFor(px, py) {
  if (S.view !== 'back') return { x: W / 2, y: H / 2, perTurn: YEAR };
  const L = backLayout(W, H);
  const dm = Math.hypot(px - L.met.x, py - L.met.y), ds = Math.hypot(px - L.sar.x, py - L.sar.y);
  return dm < ds ? { ...L.met, perTurn: 235 * SYN / 5 } : { ...L.sar, perTurn: 223 * SYN / 4 }; // uma volta da espiral
}
function local(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
cv.addEventListener('pointerdown', e => {
  const [x, y] = local(e), c = centerFor(x, y);
  drag = { c, a: Math.atan2(y - c.y, x - c.x), id: e.pointerId };
  cv.setPointerCapture(e.pointerId); cv.classList.add('dragging');
});
cv.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const [x, y] = local(e), a = Math.atan2(y - drag.c.y, x - drag.c.x);
  let da = a - drag.a;
  if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
  drag.a = a;
  S.jd += da / (2 * Math.PI) * drag.c.perTurn;
  dirty = true;
});
const endDrag = () => { if (drag) { drag = null; cv.classList.remove('dragging'); refreshState(true); } };
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
// Sem roda do mouse: no trackpad, rolar a página por cima do mostrador girava a manivela sem querer.
cv.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { jump(S.jd + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? SYN : 1)); e.preventDefault(); }
  if (e.key === ' ') { setPlaying(!S.playing); e.preventDefault(); }
});

/* ---------- Controles ---------- */
function setPlaying(p) { S.playing = p; $('b-play').textContent = p ? 'Pausar' : 'Tocar'; dirty = true; if (!p) refreshState(true); }
function jump(jd) { S.jd = jd; dirty = true; refreshState(true); }
$('b-play').onclick = () => setPlaying(!S.playing);
$('b-md').onclick = () => jump(S.jd - 1); $('b-pd').onclick = () => jump(S.jd + 1);
$('b-mm').onclick = () => jump(S.jd - SYN); $('b-pm').onclick = () => jump(S.jd + SYN);
$('b-rev').onclick = () => { S.dir = -S.dir; $('b-rev').setAttribute('aria-pressed', S.dir < 0); };
$('b-anom').onclick = () => {
  S.anomaly = !S.anomaly; eph.setAnomaly(S.anomaly);
  $('b-anom').setAttribute('aria-pressed', S.anomaly); $('b-anom').textContent = S.anomaly ? 'Ligada' : 'Desligada';
  dirty = true; refreshState(true);
};
const sp = $('s-speed'); SPEEDS.forEach((s, i) => sp.add(new Option(s.label, i))); sp.value = 0;
sp.onchange = () => { S.speed = +sp.value; };
const im = $('i-month'); MONTHS.forEach((m, i) => im.add(new Option(m, i + 1)));

function syncForm() {
  if (!lastState) return;
  const c = lastState.cal;
  $('i-day').value = c.d; im.value = c.m; $('i-year').value = c.y; $('i-era').value = c.era;
}

$('f-go').addEventListener('submit', async e => {
  e.preventDefault();
  const q = new URLSearchParams({ y: $('i-year').value, m: im.value, d: $('i-day').value, era: $('i-era').value });
  try {
    const res = await fetch(`/api/date?${q}`);
    const body = await res.json();
    if (!res.ok) { errBox.textContent = body.error; errBox.hidden = false; return; }
    errBox.hidden = true; setPlaying(false); jump(body.jd);
  } catch (err) { showError(err); }
});

document.querySelectorAll('[data-preset]').forEach(b => b.onclick = async () => {
  const p = b.dataset.preset;
  if (p === 'eclipse') {
    await refreshState(true);
    if (lastState && lastState.nextEclipse) { setPlaying(false); jump(lastState.nextEclipse.jd); setView('back'); }
    return;
  }
  if (!presets) return;
  if (p === 'epoch') setPlaying(false);
  jump(presets[p]);
});

/* ---------- Vistas ---------- */
function setView(v) {
  S.view = v;
  document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-selected', t.dataset.view === v));
  if (location.hash.slice(1) !== v) history.replaceState(null, '', '#' + v);
  resize();
}
document.querySelectorAll('.tab').forEach(t => t.onclick = () => setView(t.dataset.view));
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (RATIO[h]) setView(h); });

/* ---------- Barra de seções: destaca a seção visível ---------- */
const navLinks = [...document.querySelectorAll('.jump a')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
navLinks.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t) spy.observe(t); });

/* ---------- Início ---------- */
buildEgito();
const h = location.hash.slice(1);
if (RATIO[h]) setView(h);
if (!S.playing) $('b-play').textContent = 'Tocar';
fetch('/api/presets').then(r => r.json()).then(p => { presets = p; S.jd = p.today; refreshState(true); }).catch(showError);
if (document.fonts) document.fonts.ready.then(() => { dirty = true; });
requestAnimationFrame(frame);
