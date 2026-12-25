'use strict';
(async () => {
  const M = window.SUOMI1850;
  const $ = (id) => document.getElementById(id);
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
  const link = (text, href, external) => { const a = el('a', text); a.href = href; if (external) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v); if (text != null) n.textContent = text; return n; };
  const OBS = '../observatorio/';
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  const gh = (p) => 'https://github.com/' + (p.repo || p.sourceRepo) + '/blob/' + (p.commit || p.sourceCommit) + '/' + (p.path || p.sourcePath) + (p.startLine ? '#L' + p.startLine + '-L' + p.endLine : '');

  // Mobiilivalikko
  const toggle = $('nav-toggle'), links = $('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => { const open = links.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); });
    links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }));
  }

  const load = async (url) => { const r = await fetch(url); if (!r.ok) throw Error(url + ': HTTP ' + r.status); return r.json(); };
  let pop, syn, reg;
  try {
    [pop, syn, reg] = await Promise.all([load('data/vaesto.json'), load(OBS + 'data/synteesi82.json'), load(OBS + 'data/tutkimusrekisteri.json').catch(() => null)]);
    const errors = [...M.validatePopulation(pop), ...M.validateSynthesis(syn)];
    if (errors.length) throw Error('Aineiston tarkistus epäonnistui: ' + errors.join(', '));
  } catch (err) { $('status').textContent = 'Aineistoja ei voitu ladata. ' + err.message; return; }
  $('status').textContent = 'Väestöaineisto haettu ' + pop.generated + ' · Tutkimussynteesi ' + syn.version + ' (' + syn.date + ')';

  const all = [...pop.observed, ...pop.projected];
  const lastObs = pop.observed[pop.observed.length - 1];
  const at = (y) => M.rowAt(pop, y);
  const END = 2050;

  // 1. Avainluvut
  const r1850 = at(1850), r1865 = at(1865), r2050 = at(END);
  const peakWork = pop.observed.filter((r) => r.age15_64 != null).reduce((a, b) => (b.age15_64 > a.age15_64 ? b : a));
  const tiles = [
    [M.fmtM(r1850.population, 2), 'asukasta vuonna 1850', 'Tilastokeskus'],
    [M.fmtM(lastObs.population, 2), 'asukasta vuonna ' + lastObs.year, 'Tilastokeskus, toteutunut'],
    [M.fmtM(r2050.population, 2), 'asukasta vuonna ' + END, 'Väestöennuste 2024, laskelma'],
    [M.fmtPct(lastObs.age65plus), '65 vuotta täyttäneitä vuonna ' + lastObs.year + ' (' + r1865.year + ': ' + M.fmtPct(r1865.age65plus) + ')', 'Tilastokeskus'],
  ];
  for (const [v, t, s] of tiles) { const a = el('article', null, 'kf'); a.append(el('strong', v), el('span', t), el('small', s)); $('keyfigures').append(a); }

  // 2. Väestön tulkinta (lasketaan aineistosta)
  const growth = lastObs.population / r1850.population;
  const r2075 = pop.projected[pop.projected.length - 1];
  $('pop-reading').textContent =
    'Väkiluku kasvoi vuodesta 1850 vuoteen ' + lastObs.year + ' ' + growth.toLocaleString('fi-FI', { maximumFractionDigits: 1 }) + '-kertaiseksi. ' +
    'Työikäisten (15–64) osuus oli suurimmillaan ' + M.fmtPct(peakWork.age15_64) + ' vuonna ' + peakWork.year + ' ja on nyt ' + M.fmtPct(lastObs.age15_64) + '. ' +
    'Alle 15-vuotiaiden osuus on pudonnut ' + M.fmtPct(r1865.age0_14) + ':sta ' + M.fmtPct(lastObs.age0_14) + ':iin. ' +
    'Tilastokeskuksen vuoden 2024 ennusteessa väkiluku kasvaa vuoteen ' + END + ' mennessä ' + M.fmtM(r2050.population, 2) + ':aan ja vuoteen ' + r2075.year + ' mennessä ' + M.fmtM(r2075.population, 2) + ':aan, mutta vain nykyisen tasoisen nettomaahanmuuton varassa. 65 vuotta täyttäneiden osuus olisi ' + r2075.year + ' ' + M.fmtPct(r2075.age65plus) + '.';

  // Kuvaaja
  const narrow = $('chart').clientWidth < 640;
  const W = narrow ? 560 : 1000, H = narrow ? 600 : 520, L = narrow ? 46 : 64, R = narrow ? 10 : 20, T = 34, P1 = narrow ? 330 : 300, G = 40, P2B = H - 34;
  const x = M.scale(1850, END, L, W - R);
  const yPop = M.scale(0, 7e6, P1, T + 8);
  const yShare = M.scale(0, 40, P2B, P1 + G);
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Suomen väkiluku ja ikäryhmien osuudet 1850–' + END, tabindex: '0', class: 'svg' });
  const eras = syn.eras;
  eras.forEach((e, i) => {
    const x0 = x(Math.max(e.from, 1850)), x1 = x(Math.min(e.to + 1, END));
    svg.append(svgEl('rect', { x: x0, y: T - 6, width: x1 - x0, height: P2B - T + 6, class: i % 2 ? 'era-band alt' : 'era-band' + (e.scenario ? ' scen' : '') }));
    svg.append(svgEl('text', { x: (x0 + x1) / 2, y: T - 12, class: 'era-label', 'text-anchor': 'middle' }, ROMAN[i]));
  });
  for (const v of [0, 2e6, 4e6, 6e6]) { svg.append(svgEl('line', { x1: L, x2: W - R, y1: yPop(v), y2: yPop(v), class: 'grid' })); svg.append(svgEl('text', { x: L - 8, y: yPop(v) + 4, class: 'axis', 'text-anchor': 'end' }, v ? v / 1e6 + ' M' : '0')); }
  for (const v of [0, 10, 20, 30, 40]) { svg.append(svgEl('line', { x1: L, x2: W - R, y1: yShare(v), y2: yShare(v), class: 'grid' })); svg.append(svgEl('text', { x: L - 8, y: yShare(v) + 4, class: 'axis', 'text-anchor': 'end' }, v + ' %')); }
  for (let yr = 1850; yr <= END; yr += narrow ? 50 : 25) svg.append(svgEl('text', { x: x(yr), y: H - 12, class: 'axis', 'text-anchor': yr === END ? 'end' : yr === 1850 ? 'start' : 'middle' }, String(yr)));
  svg.append(svgEl('text', { x: L, y: P1 + G - 10, class: 'panel-label' }, 'Ikäryhmän osuus väestöstä'));
  const obs = pop.observed, proj = [lastObs, ...pop.projected.filter((r) => r.year <= END)];
  const addLine = (rows, key, scaleY, cls) => svg.append(svgEl('path', { d: M.linePath(rows, x, scaleY, key), class: 'line ' + cls }));
  addLine(obs, 'population', yPop, 'pop'); addLine(proj, 'population', yPop, 'pop proj');
  addLine(obs, 'age65plus', yShare, 'old'); addLine(proj, 'age65plus', yShare, 'old proj');
  addLine(obs, 'age0_14', yShare, 'kid'); addLine(proj, 'age0_14', yShare, 'kid proj');
  const xNow = x(lastObs.year);
  svg.append(svgEl('line', { x1: xNow, x2: xNow, y1: T - 6, y2: P2B, class: 'now' }));
  svg.append(svgEl('text', { x: xNow + 6, y: T + 10, class: 'now-label' }, narrow ? '→' : 'Ennuste →'));
  const cursor = svgEl('line', { x1: -10, x2: -10, y1: T - 6, y2: P2B, class: 'cursor' });
  const dot1 = svgEl('circle', { r: 5, cx: -10, cy: -10, class: 'dot pop' }), dot2 = svgEl('circle', { r: 4, cx: -10, cy: -10, class: 'dot old' }), dot3 = svgEl('circle', { r: 4, cx: -10, cy: -10, class: 'dot kid' });
  svg.append(cursor, dot1, dot2, dot3);
  const eraOf = (yr) => eras.findIndex((e) => yr >= e.from && yr <= e.to);
  let current = lastObs.year;
  const show = (yr) => {
    yr = Math.max(1850, Math.min(END, Math.round(yr))); current = yr;
    const r = at(yr); if (!r) return;
    const cx = x(yr); cursor.setAttribute('x1', cx); cursor.setAttribute('x2', cx);
    dot1.setAttribute('cx', cx); dot1.setAttribute('cy', yPop(r.population));
    for (const [d, k] of [[dot2, 'age65plus'], [dot3, 'age0_14']]) { d.setAttribute('cx', r[k] != null ? cx : -10); d.setAttribute('cy', r[k] != null ? yShare(r[k]) : -10); }
    const i = eraOf(yr);
    $('readout').textContent = yr + (M.isProjected(pop, yr) ? ' (ennuste)' : '') + ' · ' + M.fmtInt(r.population) + ' asukasta' +
      (r.age65plus != null ? ' · 65+: ' + M.fmtPct(r.age65plus) + ' · alle 15: ' + M.fmtPct(r.age0_14) + ' · 15–64: ' + M.fmtPct(r.age15_64) : ' · ikärakennetta ei tilastoitu') +
      (i >= 0 ? ' · Jakso ' + ROMAN[i] + ': ' + eras[i].title : '');
  };
  const fromEvent = (ev) => { const b = svg.getBoundingClientRect(); const px = ((ev.clientX - b.left) / b.width) * W; return 1850 + ((px - L) / (W - R - L)) * (END - 1850); };
  svg.addEventListener('pointermove', (ev) => show(fromEvent(ev)));
  svg.addEventListener('keydown', (ev) => {
    const step = ev.shiftKey ? 10 : 1;
    if (ev.key === 'ArrowRight') { show(current + step); ev.preventDefault(); }
    else if (ev.key === 'ArrowLeft') { show(current - step); ev.preventDefault(); }
    else if (ev.key === 'Home') { show(1850); ev.preventDefault(); }
    else if (ev.key === 'End') { show(END); ev.preventDefault(); }
  });
  $('chart').append(svg);
  show(lastObs.year);

  // Taulukko
  const table = el('table'), thead = el('thead'), hr = el('tr');
  for (const h of ['Vuosi', 'Väkiluku', 'Alle 15 v', '15–64 v', '65+ v', 'Tieto']) hr.append(el('th', h));
  thead.append(hr); table.append(thead);
  const tb = el('tbody');
  for (const r of all.filter((r) => r.year % 5 === 0 && r.year <= r2075.year)) {
    const tr = el('tr'); if (M.isProjected(pop, r.year)) tr.className = 'projected';
    for (const v of [String(r.year), M.fmtInt(r.population), M.fmtPct(r.age0_14), M.fmtPct(r.age15_64), M.fmtPct(r.age65plus), M.isProjected(pop, r.year) ? 'Ennuste 2024' : 'Toteutunut']) tr.append(el('td', v));
    tb.append(tr);
  }
  table.append(tb); $('pop-table').append(table);
  $('pop-notes').textContent = pop.notes.join(' ');

  // 3. Jaksot
  const evById = new Map(syn.evidence.map((e) => [e.id, e]));
  const docs = new Map(syn.phaseDocs.map((d) => [d.phase, d]));
  eras.forEach((e, i) => {
    const s = M.eraStats(pop, e);
    const li = el('li', null, 'era' + (e.scenario ? ' scenario' : ''));
    li.id = 'jakso-' + e.id;
    const head = el('div', null, 'era-head');
    head.append(el('span', ROMAN[i], 'num'), el('span', e.from + '–' + e.to + (e.scenario ? ' · ehdollinen tutkimushorisontti' : ''), 'years'));
    li.append(head, el('h3', e.title));
    const stats = el('dl', null, 'era-stats');
    const stat = (k, v) => { const d = el('div'); d.append(el('dt', k), el('dd', v)); stats.append(d); };
    stat('Väkiluku', M.fmtM(s.popFrom, 2) + ' → ' + M.fmtM(s.popTo, 2) + (s.projected ? ' (ennuste)' : ''));
    stat('Muutos', M.fmtPct(s.change, 1, true));
    stat('65 vuotta täyttäneet', s.oldFrom != null ? M.fmtPct(s.oldFrom) + ' → ' + M.fmtPct(s.oldTo) : 'ikärakenne vasta 1865 alkaen → ' + M.fmtPct(s.oldTo));
    li.append(stats, el('p', e.reading));
    const q = el('p', null, 'question'); q.append(el('strong', 'Tutkimuskysymys: '), document.createTextNode(e.question)); li.append(q);
    if (e.events.length) {
      const ul = el('ul', null, 'events');
      for (const yr of e.events) {
        const ev = evById.get('event:' + yr); if (!ev) continue;
        const item = el('li'); item.append(el('span', String(yr), 'ev-year'));
        const body = el('div'); body.append(el('strong', ev.title), el('p', ev.finding), el('p', 'Rajaus: ' + ev.limit, 'limit'));
        const lk = el('p', null, 'ev-links');
        if (ev.external) lk.append(link(ev.external.name, ev.external.url, true));
        lk.append(link('Lähdemerkintä', gh(ev.provenance), true));
        body.append(lk); item.append(body); ul.append(item);
      }
      li.append(ul);
    } else if (e.scenario) li.append(el('p', 'Tälle jaksolle ei esitetä tapahtumia. Väkiluku on Tilastokeskuksen laskelma, ei tavoite.', 'limit'));
    const ph = el('p', null, 'phases'); ph.append(el('span', 'TTT-vaiheet: '));
    for (const p of e.phases) { const d = docs.get(p); if (d) ph.append(link(String(p), gh(d.provenance), true)); }
    li.append(ph);
    $('eras').append(li);
  });

  // 4. Teesit
  const abilityName = new Map(syn.abilities.map((a) => [a.id, a.name]));
  let filter = '';
  const fBox = $('ability-filter');
  const mkBtn = (id, label) => { const b = el('button', label, 'chip-btn'); b.type = 'button'; b.setAttribute('aria-pressed', String(filter === id)); b.addEventListener('click', () => { filter = id; renderTheses(); }); return b; };
  function renderTheses() {
    fBox.replaceChildren(mkBtn('', 'Kaikki'), ...syn.abilities.map((a) => mkBtn(a.id, a.name)));
    const rows = syn.theses.filter((t) => !filter || t.abilities.includes(filter));
    $('thesis-count').textContent = rows.length + ' / ' + syn.theses.length + ' teesiä' + (filter ? ' · kyky: ' + abilityName.get(filter) : '');
    $('theses').replaceChildren(...rows.map((t) => {
      const a = el('article', null, 'thesis'); a.id = t.id;
      const top = el('div', null, 'thesis-top'); top.append(el('span', t.id.toUpperCase(), 'tid'), el('span', t.status, 'tstatus'));
      a.append(top, el('h3', t.title), el('p', t.claim, 'claim'));
      const dl = el('dl');
      const row = (k, v, cls) => { const d = el('div', null, cls); d.append(el('dt', k), el('dd', v)); dl.append(d); };
      row('Mikä heikentäisi teesiä', t.test.falsify, 'falsify');
      row('Kilpaileva selitys', t.alternatives[0]);
      row('Puuttuva aineisto', t.test.gap);
      a.append(dl);
      const chips = el('p', null, 'chips'); for (const id of t.abilities) chips.append(el('span', abilityName.get(id), 'chip'));
      a.append(chips, link('Koko teesi, mittarit ja ' + t.evidence.length + ' lähdeankkuria →', OBS + 'synteesi82.html#' + t.id));
      return a;
    }));
  }
  renderTheses();

  // 5. Näytön taso
  if (reg) {
    const p = M.evidenceProfile(reg);
    const order = [['mitattu', 'Mitattu'], ['lähteetodistettu', 'Lähteellä todistettu'], ['looginen', 'Looginen päättely'], ['hypoteesi', 'Hypoteesi'], ['tarkistettava', 'Tarkistettava']];
    const measured = (p.byLevel['mitattu'] || 0) + (p.byLevel['lähteetodistettu'] || 0);
    $('evidence-reading').textContent = 'TTT:n tutkimusrekisterissä on ' + p.total + ' tutkimustietuetta. Niistä ' + measured + ' on mitattu tai lähteellä todistettu, ' + (p.byLevel['tarkistettava'] || 0) + ' odottaa vielä tarkistusta. Teesien vahvuus riippuu siitä, kuinka moni tarkistettava tietue saadaan nostettua mitatuksi.';
    for (const [k, label] of order) {
      const n = p.byLevel[k] || 0, row = el('div', null, 'ev-row');
      const bar = el('div', null, 'ev-bar'); const fill = el('span', null, 'lvl-' + (k === 'lähteetodistettu' ? 'lahde' : k)); fill.style.width = (100 * n / Math.max(1, p.total)).toFixed(1) + '%'; bar.append(fill);
      row.append(el('span', label, 'ev-label'), bar, el('span', n + ' / ' + p.total, 'ev-n'));
      $('evidence').append(row);
    }
    $('evidence').append(link('Avaa tutkimusrekisteri ja mekanismit →', OBS + 'tutkimussynteesi.html'));
  } else { $('evidence-reading').textContent = 'Tutkimusrekisteriä ei voitu ladata.'; }

  // 6. Lähteet
  for (const s of pop.sources) { const li = el('li'); li.append(link(s.publisher + ': ' + s.title, s.url, true), el('span', s.use, 'use')); $('sources').append(li); }
  { const li = el('li'); li.append(link('Tilastokeskus: Väkiluku (ennakkotiedot ja avainluvut)', 'https://stat.fi/fi/tilastot/tietoa-teemoittain/vakiluku', true), el('span', 'Ajantasainen ennakkoväkiluku vertailuun', 'use')); $('sources').append(li); }
  for (const f of syn.sourceFiles) { const li = el('li'); li.append(link(f.path, gh(f), true), el('span', 'Lukittu versio ' + f.commit.slice(0, 7), 'use')); $('research-sources').append(li); }
  { const li = el('li'); li.append(link('TTT vaihe 82: tutkimussynteesi', OBS + 'synteesi82.html'), el('span', syn.method, 'use')); $('research-sources').append(li); }
  { const li = el('li'); li.append(link('TTT vaihe 84: mekanismien koettelu', OBS + 'todentaminen84.html'), el('span', 'Vaihtoehtoiset selitykset ja kumoamisehdot', 'use')); $('research-sources').append(li); }
  const limits = [
    'Väestöluvut ovat Tilastokeskuksen virallisia tilastoja; ennen vuotta 1865 ikärakennetta ei ole tässä aineistossa.',
    'Vuodet ' + (lastObs.year + 1) + '–' + END + ' ovat Tilastokeskuksen väestöennusteen 2024 laskelmaa. Ennuste olettaa viime vuosien kehityksen jatkuvan, eikä se ota kantaa politiikkaan.',
    'Jaksojen rajat, teesit ja tapahtumavalinnat ovat TTT:n toimituksellisia valintoja. Synteesi ei ole systemaattinen kirjallisuuskatsaus eikä kausaalinen analyysi.',
    'Sivu ei yhdistä lukuja pisteytykseksi tai indeksiksi. Väestörakenne ei yksin osoita palvelutarvetta, kustannusta tai politiikan vaikutusta.',
  ];
  for (const t of limits) $('limits').append(el('li', t));
})();
