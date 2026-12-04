/* ---------------- state ---------------- */
let year = Math.min(TODAY, 2027), editing = false, picked = new Set(), query = '';
let hovered = null, selected = null, form = null, bordersMode = false, draw = null; // form = mission being edited (copy)

const TODAY_ISO = new Date().toISOString().slice(0, 10);
const isActive = (m, y) => m.start <= y && (m.end == null || m.end === '' || m.end >= y) && !(y === TODAY && m.endDate && m.endDate < TODAY_ISO);
let legal = 'all', cat = 'all', nsgtOn = false, lastView = null;
const legalOK = m => legal === 'all' || (legal === 'ch7' ? !!m.ch7 : !m.ch7);
const catOK = m => cat === 'all' || (typeOf(m.type).cat || 'un') === cat;
const typeOn = id => picked.has(id);   // nothing ticked = empty map
const passes = m => typeOn(m.type) && legalOK(m) && catOK(m);
const visible = m => passes(m) && isActive(m, year);
function activeIn(country) { return DB.missions.filter(m => visible(m) && m.countries.some(c => resolveC(c) === country)); }
const yrs = m => `${m.start} – ${m.end ?? T('present')}`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------------- language helpers ---------------- */
const CN = c => (lang !== 'en' && I18N.countries[lang]?.[c]) || c;                  // country / territory name
const TN = t => (lang !== 'en' && t.i18n?.[lang]) || t.name;                       // type name
const LOCALE = () => ({ en:'en-GB', zh:'zh-CN', ar:'ar' }[lang] || lang);
const MONTHS = { Jan:0, Feb:1, Mar:2, Apr:3, May:4, Jun:5, Jul:6, Aug:7, Sep:8, Oct:9, Nov:10, Dec:11 };
function fmtDate(d, mon, y) {
  const opt = d ? { day:'numeric', month:'long', year:'numeric' } : { month:'long', year:'numeric' };
  return new Intl.DateTimeFormat(LOCALE(), opt).format(new Date(Date.UTC(+y, MONTHS[mon], d ? +d : 1)));
}
function L(m, f) {                                                                   // localized mission field
  const t = lang !== 'en' && m.i18n?.[lang]?.[f];
  if (t) return t;
  const v = m[f] ?? '';
  if (lang === 'en' || !v) return v;
  if (f === 'hq') return v.split(' / ').map(c => I18N.cities[lang]?.[c] || c).join(' / ');
  if (f === 'mandate') {
    let r;
    if ((r = /^Ended (\d{4})$/.exec(v))) return T('endedIn', { y:r[1] });
    if ((r = /^Ended (\d{4}) \(followed by (.+)\)$/.exec(v))) { const n = DB.missions.find(x => x.acronym === r[2]); return T('endedFollowed', { y:r[1], n: n ? L(n, 'acronym') : r[2] }); }
    if (v === 'Open-ended') return T('openEnded');
  }
  return v;
}
function NT(note) {                                                                  // localized resolution note
  if (!note) return '';
  if (lang !== 'en' && I18N.notes[note]?.[lang]) return I18N.notes[note][lang];
  let r;
  if ((r = /^to (\d{1,2}) (\w{3}) (\d{4})$/.exec(note))) return T('until', { d: fmtDate(r[1], r[2], r[3]) });
  if ((r = /^to (\w{3}) (\d{4})$/.exec(note))) return T('until', { d: fmtDate(null, r[1], r[2]) });
  return note;
}
const SEP = () => ({ zh:'、', ar:'، ' }[lang] || ', ');
const countryList = cs => cs.map(c => CN(c)).join(SEP());

/* ---------------- Non-Self-Governing Territories ---------------- */
const NSGT = () => DB.nsgt || [];
const NSC = '#2ee0d0';
const nsgtListed = (t, y) => (t.periods || []).some(([a, b]) => y >= a && (b == null || y <= b));
const NN = t => t.names?.[lang] || t.name;
function nsgtOfFeature(p) { const keys = [p.name, ...String(p.part || '').split(', ')]; return NSGT().find(t => t.feature && keys.includes(t.feature) && nsgtListed(t, year)); }
function nsgtOfCountry(name) { return NSGT().filter(t => t.feature && resolveC(t.feature) === name); }

/* ---------------- colours ---------------- */
function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function countryFill(name) {
  if (form && form.countries.includes(name)) return 'rgba(242,177,52,.6)';
  const ms = activeIn(name);
  if (name === selected) return ms.length ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.18)';
  if (name === hovered) return ms.length ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.12)';
  if (!ms.length) return 'rgba(0,0,0,0)';
  const cols = ms.map(m => hexToRgb(typeOf(m.type).color));
  const c = [0,1,2].map(i => Math.round(cols.reduce((s, x) => s + x[i], 0) / cols.length));
  return `rgba(${c[0]},${c[1]},${c[2]},${Math.min(.32 + .1 * (ms.length - 1), .62)})`;
}

/* ---------------- globe ---------------- */
const el = document.getElementById('globe');
const globe = Globe()(el)
  .globeImageUrl(TEXTURE_LO).backgroundColor('#02060c')
  .showAtmosphere(true).atmosphereColor('#5fb8ff').atmosphereAltitude(0.15)
  .polygonsData([])
  .polygonAltitude(d => activeIn(d.properties.name).length ? 0.008 : 0.004)
  .polygonCapColor(d => { const f = countryFill(d.properties.name); return nsgtOn && f === 'rgba(0,0,0,0)' && nsgtOfFeature(d.properties) ? 'rgba(46,224,208,.30)' : f; })
  .polygonSideColor(() => 'rgba(0,158,219,.2)')
  .polygonStrokeColor(d => nsgtOn && nsgtOfFeature(d.properties) ? NSC : d.properties.disputed ? '#ffb020' : activeIn(d.properties.name).length ? '#d6f1ff' : 'rgba(255,240,170,.7)')
  .polygonsTransitionDuration(0)
  .onPolygonHover(d => {
    hovered = d ? d.properties.name : null; recolor(); el.style.cursor = draw ? 'crosshair' : d ? 'pointer' : 'default';
    if (!d) return showTip(null);
    const ms = activeIn(hovered), pt = d.properties.part;
    showTip(`<b>${esc(CN(hovered))}</b>` + (pt && pt !== hovered ? `<br><span style="color:${d.properties.disputed ? '#ffcf70' : '#97abbd'}">${esc(pt.split(', ').map(CN).join(SEP()))}${d.properties.disputed ? ' · ' + esc(T('disputedTip')) : ''}</span>` : '')
      + (ms.length ? '<br>' + ms.map(m => `<span style="color:${typeOf(m.type).color}">●</span> ${esc(L(m, 'acronym'))}`).join('<br>') : ''));
  })
  .onPolygonClick((d, ev, co) => { if (placing) return placeAt(co); if (draw) return addDrawPoint(co); if (bordersMode) return openTerritory(d); onCountryClick(d.properties.name); })
  .onGlobeClick(co => { if (placing) return placeAt(co); if (draw) addDrawPoint(co); })
  .pointsData([]).pointLat(p => p[1]).pointLng(p => p[0]).pointColor(() => '#ffb020').pointAltitude(0.013).pointRadius(0.25)
  .pathsData([]).pathPoints(p => p.stem ? p.pts : p).pathPointLat(p => p[1]).pathPointLng(p => p[0]).pathPointAlt(p => p[2] ?? 0.013).pathColor(p => p.stem ? p.color : '#ffb020').pathStroke(p => p.stem ? 1.8 : 2).pathTransitionDuration(0)
  .htmlElementsData([])
  .htmlLat(d => d.lat).htmlLng(d => d.lng).htmlAltitude(d => d.alt ?? 0.012)
  .htmlElement(d => markerEl(d));

globe.controls().autoRotate = true; globe.controls().autoRotateSpeed = 0.3;
globe.pointOfView({ lat: 15, lng: 20, altitude: 9 });   // starts small and far away, grows when ready
/* fast start: low-res Earth first, countries added a few per frame, then zoom in and swap to the sharp texture */
(function progressiveStart() {
  const order = FEATURES.slice().sort((a, b) => (b.properties.name === 'Russia') - (a.properties.name === 'Russia'));
  let i = 0; const STEP = 60, shown = [];
  const step = () => {
    if (i === 0) {   // first frame: hide the loader, the small globe starts growing while countries stream in
      const ld = document.getElementById('loader'); if (ld) { ld.classList.add('done'); setTimeout(() => ld.remove(), 700); }
      globe.pointOfView({ lat: 15, lng: 20, altitude: isPhone() ? 3.2 : 2.3 }, 2200);
    }
    shown.push(...order.slice(i, i + STEP)); i += STEP; globe.polygonsData(shown.slice());
    if (i < order.length) return requestAnimationFrame(() => setTimeout(step, 0));
    polyReady = true; globe.polygonsData(FEATURES);
    setTimeout(() => { const im = new Image(); im.onload = () => globe.globeImageUrl(TEXTURE); im.src = TEXTURE; }, 1500);
  };
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(step, 0)));
})();
el.addEventListener('pointerdown', () => globe.controls().autoRotate = false);
addEventListener('resize', () => { globe.width(innerWidth).height(innerHeight); drawHist(); });
// phone layout: filters drawer, one panel at a time
const isPhone = () => matchMedia('(max-width: 820px)').matches;
document.getElementById('panelsBtn').onclick = function () { const off = document.body.classList.toggle('panels-off'); this.classList.toggle('on', !off); this.setAttribute('aria-pressed', !off); if (off) document.body.classList.remove('side-open'); try { localStorage.setItem('un-peace-globe-panels', off ? 'off' : 'on'); } catch (e) {} };
(() => { let v = null; try { v = localStorage.getItem('un-peace-globe-panels'); } catch (e) {} const b = document.getElementById('panelsBtn'); if (v === 'off') document.body.classList.add('panels-off'); b.classList.toggle('on', v !== 'off'); })();
document.getElementById('sideBtn').onclick = () => { document.body.classList.toggle('side-open'); if (document.body.classList.contains('side-open')) document.getElementById('card').classList.remove('open'); };
new MutationObserver(() => { if (isPhone() && document.getElementById('card').classList.contains('open')) document.body.classList.remove('side-open'); })
  .observe(document.getElementById('card'), { attributes: true, attributeFilter: ['class'] });
function recolor() { globe.polygonCapColor(globe.polygonCapColor()); }

/* one marker per country: a ring split by mission, count in the middle */
function markerEl(d) {
  if (d.preview) { const div = document.createElement('div');
    div.innerHTML = '<svg width="26" height="26"><circle cx="13" cy="13" r="9" fill="rgba(242,177,52,.35)" stroke="#f2b134" stroke-width="3"/><circle cx="13" cy="13" r="2.5" fill="#fff"/></svg>';
    div.style.cssText = 'transform:translate(-50%,-50%);pointer-events:none'; return div; }
  if (d.nsgt) {                                           // diamond for a Non-Self-Governing Territory
    const t = d.nsgt, div = document.createElement('div');
    div.innerHTML = `<svg width="20" height="20"><rect x="4" y="4" width="12" height="12" transform="rotate(45 10 10)" fill="rgba(6,16,28,.85)" stroke="${NSC}" stroke-width="2.6"/></svg>`;
    div.style.cssText = 'transform:translate(-50%,-50%);cursor:pointer;pointer-events:auto;filter:drop-shadow(0 1px 3px rgba(0,0,0,.7))';
    div.onmouseenter = () => showTip(`<b>${esc(NN(t))}</b><br><span style="color:${NSC}">◆ ${esc(T('nsgtBadge'))}</span>${t.admin ? '<br><span style="color:#97abbd">' + esc(T('adminPower')) + ' : ' + esc(CN(t.admin)) + '</span>' : ''}`);
    div.onmouseleave = () => showTip(null);
    div.onclick = e => { e.stopPropagation(); nsgtCard(t); };
    return div;
  }
  if (d.base) { const div = document.createElement('div');
    div.style.cssText = `width:6px;height:6px;border-radius:50%;background:#d6f1ff;box-shadow:0 0 0 2px rgba(6,16,28,.8),0 0 8px #9fdcff;transform:translate(-50%,-50%);pointer-events:none`;
    return div; }
  // 3D badges floating above the country: blue helmet (peacekeeping), DPPA (SPMs), hexagons (support), shield (non-UN)
  const ms = d.missions, kinds = [];
  ms.forEach(m => { const k = KIND(m); let g = kinds.find(x => x.k === k); if (!g) kinds.push(g = { k, ms:[] }); g.ms.push(m); });
  kinds.sort((a, b) => KORDER.indexOf(a.k) - KORDER.indexOf(b.k));
  const div = document.createElement('div'); div.className = 'pin3d';
  div.style.setProperty('--dl', (-(stemAlt(d.country) * 40) % 3).toFixed(2) + 's');
  div.innerHTML = kinds.map(g => `<span class="coin k-${g.k}">${KIMG[g.k]}${g.ms.length > 1 ? `<b>${g.ms.length}</b>` : ''}</span>`).join('');
  div.onmouseenter = () => { div.classList.add('hot'); showTip(`<b>${esc(CN(d.country))}</b><br>` + ms.map(m => `<span style="color:${typeOf(m.type).color}">●</span> ${esc(L(m, 'acronym'))} <span style="color:#97abbd">${esc(TS(typeOf(m.type)))}</span>`).join('<br>')); };
  div.onmouseleave = () => { div.classList.remove('hot'); showTip(null); };
  div.onclick = e => { e.stopPropagation(); onCountryClick(d.country); };
  return div;
}
const KIND = m => { const t = typeOf(m.type); return t.id === 'pko' ? 'pko' : t.group === 'spm' ? 'spm' : t.id === 'sup' ? 'sup' : (t.cat === 'nonun' || t.cat === 'embargo' || /^ch7/.test(t.id)) ? 'nonun' : 'spm'; };
const KORDER = ['pko', 'spm', 'sup', 'nonun'];
const KIMG_ = () => ({ pko:`<img src="${LOGO.pko}" alt="">`, spm:`<img src="${LOGO.spm}" alt="">`, sup:`<img src="${LOGO.sup}" alt="">`,
  nonun:'<svg viewBox="0 0 24 24"><path d="M12 2.5l8 3v6.2c0 5.1-3.4 8.4-8 9.8-4.6-1.4-8-4.7-8-9.8V5.5z" fill="#E8553E" stroke="#fff" stroke-width="1.4"/><text x="12" y="15.2" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff" font-family="Segoe UI,system-ui,sans-serif">VII</text></svg>' });
let KIMG_c; const KIMG = new Proxy({}, { get: (_, k) => (KIMG_c = KIMG_c || KIMG_())[k] });
let drawPaths = [], stems = [];
function setPaths() { globe.pathsData([...drawPaths, ...stems]); }
const STEM_ALT = [0.05, 0.07, 0.09];
function stemAlt(k) { let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return STEM_ALT[h % STEM_ALT.length]; }
function updateMarkers() {
  const data = [];
  if (bordersMode) { stems = []; setPaths(); return globe.htmlElementsData([]); }
  const byC = {};
  DB.missions.filter(visible).forEach(m => {
    const c = resolveC(m.countries[0]); if (!c) return;
    const k = m.pos ? c + '@' + m.pos.map(x => x.toFixed(3)).join(',') : c;
    (byC[k] = byC[k] || { country:c, pos:m.pos, ms:[] }).ms.push(m);
  });
  stems = [];
  for (const [k, g] of Object.entries(byC)) {
    const ll = g.pos || CENTROID[g.country]; if (!ll) continue;
    const alt = stemAlt(g.country), col = typeOf(g.ms[0].type).color;
    data.push({ base:true, color:col, lat:ll[0], lng:ll[1], key:'b' + k + col });
    data.push({ country:g.country, lat:ll[0], lng:ll[1], alt, missions:g.ms, key:k + g.ms.map(m => m.uid).join() + lang });
    stems.push({ stem:true, color:'rgba(214,241,255,.7)', pts:[[ll[1], ll[0], 0.01], [ll[1], ll[0], alt]] });
  }
  setPaths();
  if (form && form.pos) data.push({ preview:true, lat:form.pos[0], lng:form.pos[1], key:'pv' + form.pos.join() });
  if (nsgtOn) NSGT().filter(t => nsgtListed(t, year)).forEach(t => data.push({ nsgt:t, lat:t.lat, lng:t.lng, key:'ns' + t.id + lang }));
  globe.htmlElementsData(data);
}

/* ---------------- tooltip / dialogs / toast ---------------- */
const tip = document.getElementById('tip');
addEventListener('mousemove', e => { tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 12 + 'px'; });
function showTip(h) { tip.style.display = h ? 'block' : 'none'; if (h) tip.innerHTML = h; }
/* in-app confirmation (browser pop-ups are blocked in some viewers) */
function ask(text, ok, title) {
  return new Promise(res => {
    const m = document.getElementById('askModal'), act = m.querySelector('.actions');
    act.innerHTML = `<button class="btn danger" id="askOk"></button><button class="btn" id="askNo"></button>`;
    document.getElementById('askTitle').textContent = title || T('areYouSure'); document.getElementById('askText').textContent = text;
    document.getElementById('askOk').textContent = ok || T('delete'); document.getElementById('askNo').textContent = T('cancel');
    m.classList.add('open');
    const done = v => { m.classList.remove('open'); res(v); };
    document.getElementById('askOk').onclick = () => done(true); document.getElementById('askNo').onclick = () => done(false);
    m.onclick = e => { if (e.target === m) done(false); };
  });
}
function choose(text, labels, title) {
  return new Promise(res => {
    const m = document.getElementById('askModal'), act = m.querySelector('.actions');
    document.getElementById('askTitle').textContent = title || T('importTitle'); document.getElementById('askText').textContent = text;
    act.innerHTML = '';
    const done = v => { m.classList.remove('open'); res(v); };
    labels.forEach((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === 0 ? ' primary' : ''); b.textContent = l; b.onclick = () => done(i); act.appendChild(b); });
    m.onclick = e => { if (e.target === m) done(-1); }; m.classList.add('open');
  });
}
function toast(t) { const el = document.getElementById('toast'); el.textContent = t; el.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => el.style.display = 'none', 2800); }

/* ---------------- sidebar ---------------- */
const TS = t => (t.group === 'spm' && I18N.ui[lang]?.['short_' + t.id]) ? T('short_' + t.id) : TN(t);   // short label
const TD = t => t.desc?.[lang] || t.desc?.en || '';               // short definition of a type
const LOGO = {"pko": "data:image/png;base64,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", "spm": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAPzElEQVR42u1aaXBc1ZX+zr3vvV61WpKDweB4w5aMLVuCGBMiydi4qECAkG4SAgkMU/akZhhnqCKEqUxaPZPJ1GTMD1KhBhtmSDEsTjdZBgKTZUBqSIyxLWyM5RULZLxga196ef3evWd+dEuWbMmSBan5EX1VT93qd999dznnO9sFpjGNaUxjGtOYxjSmMY1pTOPPEIRIRACN49xuBBobGUQ86R4jLCbVrhEMIgDgSCQiGsd+OxqjUSaAL25OTEAjEI3qT2eZIizqmpoMMNOnvgU88YJxLCRjoZD8k0jADS/umKsdQUAGgBe5T8BGEUj6HQPB7kR45uDwE7GYRDisxuqsMhazZqbmzoYHgJ0BPCNu2jj7vw342Em+el/DxwJAatOXF7UVf9Yo6Tmc9FlSwAZsjwcSBfYMHO+gjb+x86IiaIJdfeCxVz1758ycjX4nk7hn5fEJF6A6diQJEhbAuY4594dJQIAchuxmIfdLOC/1Hz/97PsbV/aHYizjYVKjxD5KujbWdiUzv6fBBJACMbEGRK5HQBAYDGKQAUo6hvWhFMbv/+H4E+23Ojv/0jH91ZmMbROBGAKShG1AfayJ3k7beLL0kZfeYAYRna8SdU1NRqKhwb362QP38oyyp7IDfR2edHbJzm9WdoGZxlNjoWGYTKYBq9Aib7FFvmKLfCWW8BZZ8BcHZNGM2WbRjHXkK348cPnlu5Y8f/SL8TCpUIzPE0l2iFwyTC09BvsKPfAVWxQotjhQbCFQYiHfd8YsMlP+GcVGYVk1fMGHHpzz0LfvLH7oSdPuTBQUej1By7AKPNLye6jACloLvH7j7qBXJAYfveVRInAsFJIMjFLHio56BoCM5b1ZKSGlp/Az8HuuBYBQHOOqmUHQShgeA5neR7Q2dpNBUqucNGiQz5A8n1is1iTWykDhAgF6efnWw/fHw/T0uZJAJjMxs9ZKcWbgfiJ8zEwCghkuAAMADKzr37GoQ5YGW/3z5zM4VOYPzt9bvmLTV8zo37zY8S8/6FZB06MyWggUMnGtEMadXlNcYXqtBwd/9CUr+J34AxwKScTjKs8jFCdSS5/ZEyCtruNMGsIfgG2LdQB+faYc43IXLYsdTRveAq831XntH79auX28htXx46tY6p9Iy79cOxl2nWzDvvDcRCgWk/HWEA+pgAt5UEM7pmPPavn6os4xSe1H9W+iwDcXZw5+dd7Svb3Fuvtl6Su8Ip0a6Ng3Z/Yc1FJqZPsTm24uKyF+ymuYt5IgpDL6S4GH/vtljoUkheMKMZYIk1oSa6szvcFmnU51wTRKyM4cXiDfWRIPhzQwtgoYOY3XcIVbkBdrCWB4V8+UN1NFRz3HQ7Rt2S93r3Yz6jUzWLaCsx1bajbvWh4P1aSB+HkilhFOUSjGPW09EHNLMIq4+j66tbDI55vVGahd3HZ7wZYvPL/j9n5QwltQUl579HBkZwSP/Lj0MfNvL/mDi542QRt+3blrfU1o8ZWz3vIHrBWc1t/nSOQVtEYZAOrKQQkAErzaKC7ndKb9CWHbN8tA0bK2gasXAHRwiKfO44Ah0ykU67w4q3iYhq9EQ4MbD5Oq2bzLfPf25b2c5rv0YN+AUVS2EMXF3wARV6JSnr+yhoqHSbWcHN1fPExKQilkXQ7oZAoRFm/cdc1ulc1uYWGwC/O2qqp9xsaNG7MUjmna0OLsWl9j1m5pcbTS33VtRabJK5L+vdUUheZYSCbq8xvGdKO202Qg+7yQ4k2jpIw1oR4A6urH5gGRm/7EaNlQ69Rs3mW+d8/cQ+yk/4NMDysW9yPCYj/2qym4YAQShChpZiYy9HOqvxMsjfmG9C7MGw4CgNotLS4zKJgcbLazziEr4BFs2J8HgHhrpQQRV71wZDZLo1Z3nezeE1pwgOFsZ+WSMmhdjiTjPO4CjNCGCy9CSZsGMynp+U+3r1OzaSyvrjqyaDy/YKIVGPnd7O4/xG72hBksFv4UFgBAXWPz0PgY8ZCgaMLVJHfCFHDZuxgAWufMEQAgpHG9OWOWQUTNIOIiZ3CH23nKBfP11/zX4cJ4OKzGcuQEho2/O/GYw2EFIl4U376fbfuAWVQmGfjcJ3bHmiOyZUNtSgs6KQwTPk6VA0BOePNoPUMAIJH9CMww2S0HgKpAIKfXSq8TgsDEvwOAmeb7bVq575nF5TPSprxmPHMoctOfvIcbirGMx8OKBd4l0wvBouqTzr/l8CkCAGLOQAhoKGu8tmmYaYAgoE0ACIXCTt3TTV4WWJ3t6WAo9QYAxMNhpYlek74AE8SaHKGDPpEKjOzEZNUGAKbrzJ5iEDDGL9IDrQEh7PGe8mn2AYACOQBABB4MzlpmFRRfBjt5qPDgySND8YXU2SaVSRGRXgtmGibLsRfAnay85j5kthNaIWN6Sz+pBNSs3+KujG3zSa1mKddByvJ2jnwVAKCqIrdiRJeCABA6hm4pbd0gg6VMJF5LRBvcmi0tEgBMW72tek73w/Asrdl6bC6I+NxoVUx10JKzNlgBTCNCHmtqnTVGKKNnLIRpXuom+3QfGUcBINFYf9Zuh+KaYyHJ4KvhagiNQ8g7LUT6RjgOaa2bACB4coARYbHzm5VdxLzdLJ1pONId0xyK8cRxIvgdmfetxFTlX4OJEYtJika1C3m3LCwjuM4HOqAO5Y1DLjTbvN4kAvceS9d7LLkoO2BzmugtAFi7ZftlLMQ1du/ptGna2wAggWY9NFEt+DUSBhPTmpw5HD1ZY8gkT5YDJgvhKKOuiY2ODojyJh7lgandt3nh8Yi0UH6Ew+rzz+z63IDl+SvSiizYL+95erH706ef9t77Yb0L1IE2bHGO/V3I50F6k2EZGByw9/686JZ3gJfwcUnFtbL0Eh91nvpDS7jyVD7y04mqqjzhUbPb30XQXF/3k33BeJgGR0aHxtT2HyO95TGhCwKdiQYak1iK/vW6I0hmUqXu6X3zftXRkFQDz5uWN5ju7+9qvXbR39OdUIjfp+4bcp1/eNNC00o/4TVENZSGIPrHDRs2OLmAjdeYpoeV5v8FgLpmyATgIhzSAODD6ffSSXwkC0tm9ytaAeCNUBwinp9AfgH4IkhwmAXOl2vHIZgEEAl2sHFZ7MMuZgicE7+vczrf6aHCI6kyX2PQHVxr+IvQ4xoDtYPvfm/fi9+4p3/TbT5DZzUTikBiGWnc6PMYhTAFkn3248GHX/kFMyjcuM88onCDGugjV+Qo86yIE+ej1fTSWHtCBku+nh3oWQPgjZHmcFgFXHxaGS5mIiGNotJGEmNnsbpQAUNKBJih7DR6Xdp3Y0fiyce7f3wfysuvKbQdgPzI5QwJUBpO2kkp294UfPiVyObNm02iDc7SeKBKWoF5qr/3zAwRaAGAeOhs4DU0UYJ+nd3s3RBYA+D7I82hMVUSvKAKsGanr7sd0C4Y52RjCP3k73eF7AvKzJkCoPkXhx7uWUIn12fMgitUR/IIgQUBzARbEp0gId6ybednhd999QAzqHZLTV7P+AZZXAZtt29PhCpSlTG2yhubNSJNAICOjlZRF2kyBh37LbfntAYZKxa/2HbFAaJ2RCIC0ag2zvrlF0eCSUMSiKCJ+WxCxGSCIg12sspdJ2T6w2SqSgQCZ3cle+oI/dH99rc+48dC0bX3Kfre0XeW/HN1+ZHgrf9zors5VV/qk+gu4CPdA7Sg9DcORc8+y7GQJIorRGpU3oNdA1YAKAYivR/IjjPcg9UvHN1hVly2Ep3HrwfQXldfLxJnF+BiHKGcg+4Ky2eQhME6M1argESmJbxkzAEVbbrpr0Vh6fy+5LI9iL3/LoVFB7BnzIFwJCKAZgHUawpH1RDLX/vMnooksMrp6WBo8dnqF07cpaElEWs1zFAaDCmZ2RWCBwFmTbQOwLNDKbSpqwDLCggBj850nf0xO/xqJ+NIgAkhCMRHJ0SYbu7VgxllaSeFMCleX2NiS8uYO5DPAmsggXyEKBOAO2AVrTIDBQU62c9GQck/Qcr8myk/KR4VbepMEm5fNwSjfuWj23zxMKUBpos2/kNxtUPGfANAWhrHxhy46WGAGJXM56Wj9BelIJKgfHh6SXDyxY96AFFACr2ODMlMIukm+5IXyvyCAQZLAkrJ8l6WuXzWcgDbQjEI4/zY/ILbTvEwqcrYPktovVzbaRCLfVPLBUytxpJoaHBDMZaH9AdfEGSQR9kPaGn8Eq5jun7PmFLkOFJIp5eFEfy5UVzeoDraVwPYdqYcIyXAmEQoDBEPsba2vl9LvsA81deVdbXx1tiebmbiSFDLiyxQsYgS6Ta0VUrLsyjb35U2LfXbljuu7JvM81f9rO23BtCgINcA+EGiGfqiEiJtPS0iL2bfkgXFzEq93fq1K46eXyOgfJVpIn/54hJJzc05/94B1RvFFUJqtbvljsUfI8ICzDTeNVzWYzfh9ndBMq5e9dSBWYiSFpNVgcrYPqtlQ61z1dZDX2BP4E6dSRNJ/DsAtKJVXlwkNEXxr8+RqQCthZBMEK8DxHX1yG3MOFeioV6BiAPC+y6nk+2ipMKfCnquG2UFCELWNTUZA+kjsq6piUbr3Wp3f3hJdslzBxcZ0v+s8Bea2f4zO0pb2+OIsNgfOld8JlABMRWrkzN/Vz3XXqLBq1SylzTrxFgR3hicM+wWV8fa3xQe/+UOeA2A+DAJCun2Jhoa3LF0oWbzLpNLSsJKmP8mvMFL3GTPoJfUXySiDS6YxfnV9QurAE2haD0UwEjLWSkDpTOc/t4OSvfvOtf9nSiTxZpe56x9NxFdP/+xVz0GANauw1n231G9tW0RCZJaKQYAJTlIZCx0gXph+a4yPD7oVLJXZ+2v7PzagtZQLCbjRGpUloWZxypenqcFDIaY/LmD4Qm44gYRKNRioG/7nvuW94JZgCZe0kRzXn2y9ptO35ksSXNBoGzeMoMgfCABFMz8jpTGqDSRIQRIGoDWcAd64KQHfkeZvgffu6uq9bwKMQAWRCQ8xMqxWOrx63FEFkwi6MmbgUQ9FGIsGR/cxCSEJtGcD39FAhNLAKKkwUy7Gxvbli2+76BRcenSbMexWwzS7jHtsOnaGT3SkSDWYElpQdYJJn5HEb+078uXJ4bOCJw7+ZzBFQ6L9CmAXaX1uGZFkTilHC53IZOTPnVCpFf9dNeclL+o0Ok8eVJo8drInZ20GkWjClvv/RXcTIWhaRmtfWZPAABOY+aoxjNxGt2VbralttYZRUSNoLFqbLmBRsTaebf7gNP4/T03psbzzI49GvJ5POVyf0d5piEanXQkvn7zLvNQidfT036C9z60LokpIhSLyTMo91WgfHLsW9fUZIRisT/JERX8vx+SutC5n3y54qLNVU7R+QJ+IIFzOf0pmcMJ+r+ofqYxjWlMYxrTmMY0pjGNaUzjzxH/B7T+mrN9VLzqAAAAAElFTkSuQmCC", "sup": "data:image/png;base64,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"};
const img = (k, s = 18) => `<img src="${LOGO[k]}" width="${s}" height="${s}" alt="" style="flex:none;object-fit:contain">`;
const ICON = { pko: img('pko'), spm: img('spm'), sup: img('sup'),
  nonun: '<svg viewBox="0 0 24 24" width="16" height="16" style="flex:none"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="none" stroke="#E8553E" stroke-width="2"/></svg>' };
let collapsed = new Set(JSON.parse((() => { try { return localStorage.getItem('un-peace-globe-tree') } catch (e) { return null } })() || '[]'));
const saveTree = () => { try { localStorage.setItem('un-peace-globe-tree', JSON.stringify([...collapsed])) } catch (e) {} };
const cntActive = ids => DB.missions.filter(m => ids.includes(m.type) && legalOK(m) && isActive(m, year)).length;
const CHEV = open => `<svg viewBox="0 0 16 16" width="16" height="16" style="transition:transform .15s;transform:rotate(${open ? 90 : 0}deg)"><path d="M5.5 3 10.5 8 5.5 13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function treeRow(label, ids, depth, icon, extra, node) {
  const row = document.createElement('div'); row.className = 'type-row'; row.style.paddingInlineStart = (depth * 14 + (node ? 0 : 16)) + 'px';
  const on = ids.some(id => picked.has(id)), all = ids.every(id => picked.has(id));
  row.innerHTML = `<label><input type="checkbox" ${on ? 'checked' : ''}>${icon || ''}<span style="${depth ? '' : 'font-weight:600'}">${esc(label)}</span></label><span class="n">${cntActive(ids)}${extra || ''}</span>`;
  const cb = row.querySelector('input'); cb.indeterminate = on && !all;
  cb.onchange = e => { ids.forEach(id => e.target.checked ? picked.add(id) : picked.delete(id)); refresh(); };
  if (node) { const tg = document.createElement('button'); tg.className = 'tog'; tg.innerHTML = CHEV(!collapsed.has(node)); tg.setAttribute('aria-expanded', !collapsed.has(node));
    tg.onclick = () => { collapsed.has(node) ? collapsed.delete(node) : collapsed.add(node); saveTree(); renderTypes(); }; row.prepend(tg); }
  return row;
}
function typeRow(t, depth) {
  const short = t.group === 'spm' && I18N.ui[lang]?.['short_' + t.id] ? T('short_' + t.id) : TN(t);
  const row = treeRow(short, [t.id], depth, (ICON[t.id] || `<span class="sw" style="background:${t.color}"></span>`));
  row.title = TN(t) + ' — ' + TD(t);
  if (!ICON[t.id]) {} else row.querySelector('label').insertAdjacentHTML('afterbegin', '');
  const sw = document.createElement('span'); sw.className = 'sw'; sw.style.background = t.color;
  if (ICON[t.id]) row.querySelector('label input').after(sw);
  const ed = document.createElement('button'); ed.className = 'ed'; ed.title = T('typeEdit'); ed.textContent = '✎'; ed.onclick = () => openTypeModal(t); row.appendChild(ed);
  return row;
}
function renderTypes() {
  const box = document.getElementById('types'); box.innerHTML = '';
  const sec = document.getElementById('typesHead'); if (sec) sec.querySelector('.tog').innerHTML = CHEV(!collapsed.has('all'));
  box.style.display = collapsed.has('all') ? 'none' : '';
  document.getElementById('addType').style.display = collapsed.has('all') ? 'none' : '';
  for (const c of ['un', 'nonun']) {
    const ts = DB.types.filter(t => (t.cat || 'un') === c || (c === 'nonun' && t.cat === 'embargo'));
    if (!ts.length) continue;
    box.appendChild(treeRow(T('tree_' + c), ts.map(t => t.id), 0, c === 'nonun' ? ICON.nonun : '', '', c));
    if (collapsed.has(c)) continue;
    let grpDone = false;
    ts.forEach(t => {
      if (t.group === 'spm') {
        if (grpDone) return; grpDone = true;
        const g = ts.filter(x => x.group === 'spm');
        const gr = treeRow(T('grp_spm'), g.map(x => x.id), 1, ICON.spm, '', 'spm'); gr.title = TD(DB.types.find(x => x.id === 'spm3') || {}); box.appendChild(gr);
        if (!collapsed.has('spm')) g.forEach(x => box.appendChild(typeRow(x, 2)));
      } else box.appendChild(typeRow(t, 1));
    });
  }
}
function searchText(m) {
  const parts = [m.acronym, m.name, ...m.countries, ...(m.resolutions || []).map(r => r.num)];
  for (const v of Object.values(m.i18n || {})) parts.push(v.acronym, v.name);
  m.countries.forEach(c => parts.push(CN(c)));
  return parts.filter(Boolean).join(' ').toLowerCase();
}
function renderList() {
  const box = document.getElementById('mlist'); box.innerHTML = '';
  const q = query.toLowerCase();
  let ms = DB.missions.filter(passes);
  ms = q ? ms.filter(m => searchText(m).includes(q)) : ms.filter(m => isActive(m, year));
  ms.sort((a, b) => (isActive(b, year) - isActive(a, year)) || L(a, 'acronym').localeCompare(L(b, 'acronym'), LOCALE()));
  document.getElementById('listTitle').innerHTML = `${esc(q ? T('searchResults') : T('activeIn', { y:year }))} <span class="r">${ms.length}</span>`;
  if (!ms.length) box.innerHTML = `<div class="empty">${esc(q ? T('noMatch') : T('noneIn', { y:year }))}</div>`;
  ms.forEach(m => {
    const r = document.createElement('div'); r.className = 'mi';
    r.style.opacity = isActive(m, year) ? 1 : .55;
    r.innerHTML = `<span class="sw" style="background:${typeOf(m.type).color}"></span><div><b>${esc(L(m, 'acronym'))}</b> ${m.ch7 ? `<span class="c7 ${m.ch7}">VII</span>` : ''}<small>${esc(countryList(m.countries))}</small></div><span class="yrs">${m.start}–${m.end ?? ''}</span>`;
    r.onclick = () => focusMission(m);
    box.appendChild(r);
  });
}
document.getElementById('legal').onchange = e => { legal = e.target.value; refresh(); };
(() => { const h = document.getElementById('typesHead'); if (h) h.onclick = () => { collapsed.has('all') ? collapsed.delete('all') : collapsed.add('all'); saveTree(); renderTypes(); }; })();
document.getElementById('catSel').onchange = e => { cat = e.target.value; refresh(); };
document.getElementById('search').oninput = e => { query = e.target.value.trim(); renderList(); };

/* ---------------- country card ---------------- */
const card = document.getElementById('card'), body = document.getElementById('cardBody');
card.querySelector('.close').onclick = closeCard;
function closeCard() { if (draw) stopDraw(); card.classList.remove('open'); selected = null; form = null; recolor(); }

const CH7_KEY = { yes:'ch7_yes', partial:'ch7_partial', implicit:'ch7_implicit' };
const RES_KINDS = ['creation', 'renewal', 'final', 'end', 'authorization', 'ch7', 'other'];
function resUrl(r) { const l = lang; return r.body === 'GA' ? `https://undocs.org/${l}/A/RES/${encodeURIComponent(r.num)}` : `https://undocs.org/${l}/S/RES/${encodeURIComponent(r.num)}(${r.year})`; }
function resLi(r) {
  const label = (r.body === 'GA' ? 'A/RES/' : 'S/RES/') + r.num + (r.body === 'GA' ? '' : ` (${r.year})`);
  const kind = r.body === 'GA' && r.kind === 'creation' ? T('rk_creation') + ' · ' + T('ga') : T('rk_' + r.kind);
  const note = r.note === 'General Assembly' ? '' : NT(r.note);
  return `<li><a href="${resUrl(r)}" target="_blank" rel="noopener">${esc(label)} ↗</a><span class="k">${esc(kind)}</span>${note ? `<span class="n">${esc(note)}</span>` : ''}</li>`;
}
function missionAcc(m, open) {
  const t = typeOf(m.type);
  const ending = m.end != null && m.end !== '' && m.end >= TODAY && m.end <= TODAY + 1 && isActive(m, year);
  const d = document.createElement('div'); d.className = 'acc' + (open ? ' open' : '') + (isActive(m, year) ? '' : ' past');
  const hq = L(m, 'hq'), man = L(m, 'mandate'), about = L(m, 'about');
  d.innerHTML = `<div class="acc-h"><span class="sw" style="background:${t.color}"></span><b>${esc(L(m, 'acronym'))}</b>
      <span class="tag" style="background:${t.color}33;color:${t.color}" title="${esc(TN(t) + ' — ' + TD(t))}">${esc(TS(t))}${m.sub === 'envoy' ? ' · ' + esc(T('subEnvoy')) : ''}</span>${m.ch7 ? `<span class="c7 ${m.ch7}">VII</span>` : ''}<span class="yrs ${ending ? 'ending' : ''}">${yrs(m)}</span><span class="chev">›</span></div>
    <div class="acc-b"><h4>${esc(L(m, 'name'))}</h4>
      <dl class="facts"><dt>${esc(T('years'))}</dt><dd>${yrs(m)}</dd>${hq ? `<dt>${esc(T('hq'))}</dt><dd>${esc(hq)}</dd>` : ''}${man ? `<dt>${esc(T('mandate'))}</dt><dd>${esc(man)}</dd>` : ''}<dt>${esc(T('hqCountry'))}</dt><dd>${esc(countryList(m.countries))}</dd>${m.area && m.area.length ? `<dt>${esc(T('areaFact'))}</dt><dd>${esc(countryList(m.area))}</dd>` : ''}
        ${m.ch7 ? `<dt>${esc(T('chapter7'))}</dt><dd><span class="c7 ${m.ch7}">VII</span> ${esc(T(CH7_KEY[m.ch7] || 'ch7_yes'))}</dd>` : ''}</dl>
      ${(m.resolutions || []).length ? `<div class="past-h" style="cursor:default;margin:10px 0 4px">${esc(T('resolutions'))}</div><ul class="res">${m.resolutions.map(resLi).join('')}</ul>` : ''}
      ${about ? `<p>${esc(about)}</p>` : ''}${m.url ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(T('website'))}</a>` : ''}
      <div class="row-actions"><button class="btn sm" data-a="edit">${esc(T('edit'))}</button><button class="btn sm" data-a="dup">${esc(T('duplicate'))}</button><button class="btn sm danger" data-a="del">🗑 ${esc(T('delete'))}</button></div></div>`;
  d.querySelector('.acc-h').onclick = () => d.classList.toggle('open');
  d.querySelector('[data-a=edit]').onclick = () => openForm(m);
  d.querySelector('[data-a=dup]').onclick = () => {
    const c = JSON.parse(JSON.stringify(m)); c.uid = null; c.acronym = m.acronym + ' ' + T('copy');
    if (c.i18n?.[lang]?.acronym) c.i18n[lang].acronym += ' ' + T('copy');
    openForm(c);
  };
  d.querySelector('[data-a=del]').onclick = async () => {
    if (!await ask(T('deleteMissionQ', { a: L(m, 'acronym') }))) return;
    DB.missions = DB.missions.filter(x => x !== m); (DB.deleted = DB.deleted || []).push(m.uid); persist(); toast(T('deletedX', { a: L(m, 'acronym') })); openCountry(selected);
  };
  return d;
}

function admTxt(name) {             // date of admission (Member States) / observer status (Holy See, Palestine)
  const d = I18N.adm?.[name]; if (!d) return '';
  let f = d; try { f = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : lang, { dateStyle:'long', timeZone:'UTC' }).format(new Date(d + 'T12:00:00Z')); } catch (e) {}
  return ' · ' + T('stSince', { d: f }) + (I18N.status[name] === 'm' && d < '1946' ? ' · ' + T('stFounder') : '');
}
function openCountry(name, openUid) {
  form = null; selected = name; recolor();
  const all = DB.missions.filter(m => m.countries.some(c => resolveC(c) === name) && passes(m));
  const now = all.filter(m => isActive(m, year)), other = all.filter(m => !isActive(m, year)).sort((a,b)=>b.start-a.start);
  lastView = null;
  const st = I18N.status?.[name], stTxt = st ? T(st === 'm' ? 'stMember' : st === 'o' ? 'stObserver' : 'stOther') + admTxt(name) : '';
  body.innerHTML = `<div class="ctitle">${esc(CN(name))}</div>${stTxt ? `<div class="csub" style="color:${st === 'x' ? '#e0b25a' : '#7fc8f0'}">${st === 'x' ? '○' : '●'} ${esc(stTxt)}</div>` : ''}${I18N.admNote?.[name] ? `<div class="csub" style="font-size:12px;opacity:.85">${esc(I18N.admNote[name][lang] || I18N.admNote[name].en)}</div>` : ''}<div class="csub">${esc(now.length ? T('nActiveIn', { y:year, n:now.length }) : T('noneActiveIn', { y:year }))}</div>`;
  nsgtOfCountry(name).forEach(t => { const b = document.createElement('button'); b.className = 'btn sm nsbtn'; b.textContent = '◆ ' + (nsgtOfCountry(name).length > 1 || resolveC(t.feature) !== t.feature ? NN(t) + ' — ' : '') + T('nsgtOpen'); b.onclick = () => nsgtCard(t); body.appendChild(b); });
  now.forEach(m => body.appendChild(missionAcc(m, now.length === 1 || m.uid === openUid)));
  if (!now.length) body.insertAdjacentHTML('beforeend', `<p class="empty" style="padding:0 0 6px">${esc(T('agencies'))}</p>`);
  const add = document.createElement('button'); add.className = 'btn primary addbtn'; add.textContent = T('addMissionIn', { c: CN(name) });
  add.onclick = () => openForm({ uid:null, acronym:'', name:'', type:DB.types[0]?.id, start:year, end:null, countries:[name], hq:'', mandate:'', about:'', url:'', ch7:'', resolutions:[] });
  body.appendChild(add);
  if (other.length) {
    const h = document.createElement('div'); h.className = 'past-h'; h.textContent = T('otherMissions', { c: CN(name), n: other.length });
    const wrap = document.createElement('div'); wrap.style.display = editing || other.some(m => m.uid === openUid) ? 'block' : 'none';
    h.onclick = () => wrap.style.display = wrap.style.display === 'none' ? 'block' : 'none';
    other.forEach(m => wrap.appendChild(missionAcc(m, m.uid === openUid)));
    body.append(h, wrap);
  }
  card.classList.add('open'); card.scrollTop = 0;
}
function onCountryClick(name) {
  if (form) { // in the form: clicking the map toggles countries
    const i = form.countries.indexOf(name); i >= 0 ? form.countries.splice(i, 1) : form.countries.push(name);
    renderChips(); recolor(); return;
  }
  globe.controls().autoRotate = false;
  openCountry(name);
}
function focusMission(m) {
  if (!isActive(m, year)) setYear(Math.min(Math.max(year, m.start), m.end ?? year));
  const c = resolveC(m.countries[0] || ''); if (!c) return;
  openCountry(c, m.uid);
  const p = CENTROID[c]; globe.controls().autoRotate = false;
  if (p) globe.pointOfView({ lat:p[0], lng:p[1], altitude: m.countries.length > 2 ? 1.0 : 0.7 }, 1200);
}

/* ---------------- mission form ---------------- */
function openForm(m) {
  form = JSON.parse(JSON.stringify(m)); form._orig = m.uid ? m : null;
  form.i18n = form.i18n || {}; form.resolutions = form.resolutions || [];
  selected = null; recolor();
  const v = f => esc(L(form, f));
  body.innerHTML = `<div class="ctitle">${m.uid ? esc(T('editX', { a: L(m, 'acronym') })) : esc(T('newMission'))}</div>
  <div class="form">
    <div class="two"><div><label>${esc(T('acronym'))}</label><input id="fAcr" value="${v('acronym')}" placeholder="UNIFIL"></div>
      <div><label>${esc(T('type'))}</label><select id="fType">${DB.types.map(t => `<option value="${t.id}" ${t.id === form.type ? 'selected' : ''}>${esc(TN(t))}</option>`).join('')}<option value="__new">${esc(T('newTypeOpt'))}</option></select></div></div>
    <label>${esc(T('fullName'))}</label><input id="fName" value="${v('name')}">
    <div class="two"><div><label>${esc(T('startYear'))}</label><input id="fStart" type="number" min="1945" max="2100" value="${form.start ?? ''}"></div>
      <div><label>${esc(T('endYear'))}</label><input id="fEnd" type="number" min="1945" max="2100" value="${form.end ?? ''}"></div></div>
    <label>${esc(T('hqCountry'))}</label>
    <div class="chips" id="chips"></div>
    <input id="fAddC" list="cList" placeholder="${esc(T('typeCountryPh'))}" style="margin-top:6px">
    <label>${esc(T('posLbl'))}</label>
    <div id="posTxt" style="color:#97abbd;font-size:12px;margin:2px 0 6px"></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" type="button" id="fPlace">${esc(T('posPlace'))}</button><button class="btn sm" type="button" id="fPosReset">${esc(T('posReset'))}</button></div>
    <label>${esc(T('areaLbl'))}</label>
    <div class="chips" id="achips"></div>
    <input id="fAddA" list="cList" placeholder="${esc(T('typeCountryPh'))}" style="margin-top:6px">
    <datalist id="cList">${COUNTRY_NAMES.map(n => `<option value="${esc(CN(n))}">`).join('')}</datalist>
    <label>${esc(T('hq'))}</label><input id="fHq" value="${esc(form.hq)}">
    <label>${esc(T('mandate'))}</label><input id="fMan" value="${v('mandate')}">
    <label>${esc(T('descLabel'))}</label><textarea id="fAbout">${v('about')}</textarea>
    <label>${esc(T('ch7Label'))}</label><select id="fCh7">${[['', 'ch7No'], ['yes', 'ch7Yes'], ['partial', 'ch7Partly'], ['implicit', 'ch7Implicit']].map(([val, k]) => `<option value="${val}" ${(form.ch7 || '') === val ? 'selected' : ''}>${esc(T(k))}</option>`).join('')}</select>
    <label>${esc(T('resLabel'))} <span style="color:#97abbd">${esc(T('resHint'))}</span></label>
    <div id="resRows"></div><button class="btn sm" id="addRes" type="button">${esc(T('addRes'))}</button>
    <label>${esc(T('website').replace(' ↗', ''))}</label><input id="fUrl" value="${esc(form.url)}" placeholder="https://">
    <div class="err" id="fErr"></div>
    <div class="actions"><button class="btn primary" id="fSave">${esc(T('saveMission'))}</button><button class="btn" id="fCancel">${esc(T('cancel'))}</button></div>
  </div>`;
  form.area = form.area || [];
  renderRes(); renderChips(); renderArea(); renderPos(); recolor();
  body.querySelector('#fPlace').onclick = () => { readForm(); placing = true; document.body.classList.add('placing'); placeBanner(true); };
  body.querySelector('#fPosReset').onclick = () => { delete form.pos; renderPos(); updateMarkers(); };
  body.querySelector('#fAddA').onkeydown = e => {
    if (e.key !== 'Enter') return; e.preventDefault();
    const k = findCountry(e.target.value); if (!k) return body.querySelector('#fErr').textContent = T('countryNotFound');
    if (!form.area.includes(k) && k !== form.countries[0]) form.area.push(k); e.target.value = ''; renderArea();
  };
  body.querySelector('#addRes').onclick = () => { readRes(); form.resolutions.push({ num:'', year: form.start || year, kind: form.resolutions.length ? 'renewal' : 'creation', body:'S', note:'' }); renderRes(); };
  const typeSel = body.querySelector('#fType');
  typeSel.onchange = () => { if (typeSel.value === '__new') openTypeModal(null, t => { form.type = t.id; openFormKeep(); }); };
  body.querySelector('#fAddC').onkeydown = e => {
    if (e.key !== 'Enter') return; e.preventDefault();
    const k = findCountry(e.target.value);
    if (!k) return body.querySelector('#fErr').textContent = T('countryNotFound');
    if (form.countries[0] && form.countries[0] !== k) { form.area = (form.area || []).filter(x => x !== k); delete form.pos; renderPos(); updateMarkers(); }
    form.countries = [k]; e.target.value = ''; renderChips(); renderArea(); recolor();   // one country per mission: its headquarters
  };
  body.querySelector('#fCancel').onclick = () => { const c = form.countries[0] || form._orig?.countries[0]; form = null; updateMarkers(); c ? openCountry(resolveC(c)) : closeCard(); };
  body.querySelector('#fSave').onclick = saveForm;
  card.classList.add('open'); card.scrollTop = 0;
}
function renderRes() {
  const box = body.querySelector('#resRows'); if (!box) return; box.innerHTML = '';
  form.resolutions.forEach((r, i) => {
    const d = document.createElement('div'); d.className = 'rrow';
    d.innerHTML = `<input placeholder="${esc(T('resNo'))}" value="${esc(r.num)}"><input type="number" placeholder="${esc(T('resYear'))}" value="${r.year ?? ''}">
      <select>${RES_KINDS.map(k => `<option value="${k}" ${r.kind === k && r.body !== 'GA' ? 'selected' : ''}>${esc(T('rk_' + k))}</option>`).join('')}<option value="ga" ${r.body === 'GA' ? 'selected' : ''}>${esc(T('rk_ga'))}</option></select>
      <button title="${esc(T('delete'))}" type="button">×</button>
      <input placeholder="${esc(T('resNote'))}" value="${esc(NT(r.note))}" style="grid-column:1 / -1;margin-top:-2px">`;
    d.querySelector('button').onclick = () => { readRes(); form.resolutions.splice(i, 1); renderRes(); };
    box.appendChild(d);
  });
}
function readRes() {
  const rows = [...body.querySelectorAll('#resRows .rrow')];
  form.resolutions = rows.map((d, i) => { const [n, y, note] = d.querySelectorAll('input'); const k = d.querySelector('select').value;
    const old = form.resolutions[i] || {}; const nv = note.value.trim();
    return { num:n.value.trim(), year:parseInt(y.value, 10) || null, kind: k === 'ga' ? 'creation' : k, body: k === 'ga' ? 'GA' : 'S', note: nv === NT(old.note) ? old.note : nv }; });
}
function readForm() {
  readRes();
  const v = id => body.querySelector(id).value.trim();
  const txt = { acronym:v('#fAcr'), name:v('#fName'), mandate:v('#fMan'), about:v('#fAbout') };
  Object.assign(form, { type:v('#fType'), start:v('#fStart'), end:v('#fEnd'), hq:v('#fHq'), url:v('#fUrl'), ch7:v('#fCh7') });
  // text typed in another language goes to that language; English (and empty base fields) to the base
  if (lang === 'en') Object.assign(form, txt);
  else {
    form.i18n[lang] = { ...(form.i18n[lang] || {}) };
    for (const [k, val] of Object.entries(txt)) {
      if (val !== L({ ...form, i18n:{} }, k) || form.i18n[lang][k]) form.i18n[lang][k] = val;
      if (!form[k]) form[k] = val;
    }
  }
  form._acr = txt.acronym;
}
function openFormKeep() { readForm(); const keep = form; openForm(keep); form._orig = keep._orig; }
const findCountry = v => { const q = v.trim().toLowerCase(); return COUNTRY_NAMES.find(n => n.toLowerCase() === q || CN(n).toLowerCase() === q); };
let placing = false;
function placeBanner(on) {
  let b = document.getElementById('placeBanner');
  if (!b) { b = document.createElement('div'); b.id = 'placeBanner'; b.className = 'panel'; document.body.appendChild(b); }
  b.style.display = on ? 'flex' : 'none';
  b.innerHTML = `<span>📍 ${esc(T('placeTip'))}</span><button class="btn sm" type="button">${esc(T('cancel'))}</button>`;
  b.querySelector('button').onclick = () => { placing = false; document.body.classList.remove('placing'); placeBanner(false); };
}
function placeAt(co) {
  placing = false; document.body.classList.remove('placing'); placeBanner(false);
  if (!form) return;
  form.pos = [+co.lat.toFixed(4), +co.lng.toFixed(4)]; renderPos(); updateMarkers(); toast(T('placeDone'));
}
function renderPos() {
  const el = body.querySelector('#posTxt'); if (!el) return;
  el.textContent = form.pos ? T('posCustom', { p: form.pos[0].toFixed(2) + ', ' + form.pos[1].toFixed(2) }) : T('posDefault');
}
function renderArea() {
  const box = body.querySelector('#achips'); if (!box) return;
  box.innerHTML = (form.area || []).length ? '' : '<span style="color:#97abbd;padding:3px">—</span>';
  (form.area || []).forEach(c => {
    const s = document.createElement('span'); s.className = 'chip'; s.style.background = 'rgba(255,255,255,.1)'; s.innerHTML = `${esc(CN(c))}<button title="${esc(T('delete'))}">×</button>`;
    s.querySelector('button').onclick = () => { form.area = form.area.filter(x => x !== c); renderArea(); };
    box.appendChild(s);
  });
}
function renderChips() {
  const box = body.querySelector('#chips'); if (!box) return;
  box.innerHTML = form.countries.length ? '' : `<span style="color:#97abbd;padding:3px">${esc(T('noCountry'))}</span>`;
  form.countries.forEach(c => {
    const s = document.createElement('span'); s.className = 'chip'; s.innerHTML = `${esc(CN(c))}<button title="${esc(T('delete'))}">×</button>`;
    s.querySelector('button').onclick = () => { form.countries = form.countries.filter(x => x !== c); renderChips(); recolor(); };
    box.appendChild(s);
  });
}
function saveForm() {
  readForm();
  const err = t => body.querySelector('#fErr').textContent = t;
  const start = parseInt(form.start, 10), end = form.end === '' ? null : parseInt(form.end, 10);
  if (!form._acr) return err(T('errAcr'));
  if (!DB.types.some(t => t.id === form.type)) return err(T('errType'));
  if (!start) return err(T('errStart'));
  if (end != null && (isNaN(end) || end < start)) return err(T('errEnd'));
  if (!form.countries.length) return err(T('errCountry'));
  if (form.resolutions.some(r => r.num && !r.year)) return err(T('errResYear'));
  const rec = { uid: form._orig?.uid || 'm' + Date.now().toString(36), acronym:form.acronym, name:form.name, type:form.type, start, end,
    countries:form.countries.slice(0, 1), area:(form.area || []).filter(c => c !== form.countries[0]), pos:form.pos, hq:form.hq, mandate:form.mandate, about:form.about, url:form.url, ch7:form.ch7, i18n:form.i18n,
    resolutions: form.resolutions.filter(r => r.num).sort((a, b) => (a.year || 0) - (b.year || 0)), edited: Date.now() };
  if (form._orig) Object.assign(form._orig, rec); else DB.missions.push(rec);
  if (!rec.pos) delete rec.pos; if (!rec.area.length) delete rec.area;
  const c = resolveC(rec.countries[0]); form = null; updateMarkers();
  if (!isActive(rec, year)) setYear(Math.min(Math.max(year, rec.start), rec.end ?? year), true);
  persist(); toast(T('savedX', { a: L(rec, 'acronym') })); openCountry(c, rec.uid);
}

/* ---------------- type modal ---------------- */
let tmTarget = null, tmCb = null;
const tm = document.getElementById('typeModal');
function openTypeModal(t, cb) {
  tmTarget = t; tmCb = cb || null;
  document.getElementById('tmTitle').textContent = t ? T('typeEdit') : T('typeNew');
  document.getElementById('tmName').value = t ? TN(t) : '';
  document.getElementById('tmColor').value = t ? t.color : '#3ecf8e';
  document.getElementById('tmCat').value = t?.cat || 'un';
  document.getElementById('tmDel').style.display = t ? 'inline-block' : 'none';
  document.getElementById('tmErr').textContent = '';
  tm.classList.add('open'); document.getElementById('tmName').focus();
}
document.getElementById('tmCancel').onclick = () => { tm.classList.remove('open'); if (form) { const sel = body.querySelector('#fType'); if (sel && sel.value === '__new') sel.value = form.type; } };
document.getElementById('tmSave').onclick = () => {
  const name = document.getElementById('tmName').value.trim(), color = document.getElementById('tmColor').value, c = document.getElementById('tmCat').value;
  if (!name) return document.getElementById('tmErr').textContent = T('errTypeName');
  let t = tmTarget;
  if (t) { if (lang === 'en' || !t.i18n) t.name = name; else t.i18n = { ...t.i18n, [lang]: name }; Object.assign(t, { color, cat:c, edited:Date.now() }); }
  else { t = { id:'t' + Date.now().toString(36), name, color, cat:c, edited:Date.now() }; DB.types.push(t); }
  tm.classList.remove('open'); persist(); toast(T('typeSaved'));
  if (tmCb) tmCb(t); else if (selected) openCountry(selected);
};
document.getElementById('tmDel').onclick = async () => {
  const used = DB.missions.filter(m => m.type === tmTarget.id).length;
  if (used) return document.getElementById('tmErr').textContent = T('typeInUse', { n:used });
  if (!await ask(T('deleteTypeQ', { t: TN(tmTarget) }))) return;
  DB.types = DB.types.filter(t => t !== tmTarget); tm.classList.remove('open'); persist();
};
document.getElementById('addType').onclick = () => openTypeModal(null);

/* ---------------- timeline ---------------- */
const slider = document.getElementById('slider');
function yearRange() {
  const lo = Math.min(1946, ...DB.missions.map(m => m.start));
  const hi = Math.max(TODAY + 1, ...DB.missions.map(m => m.end || 0));
  return [lo, hi];
}
function setupTimeline() {
  const [lo, hi] = yearRange(); slider.min = lo; slider.max = hi; slider.value = year;
  const ticks = document.getElementById('ticks'); ticks.innerHTML = '';
  for (let y = Math.ceil(lo / 10) * 10; y <= hi; y += 10) ticks.insertAdjacentHTML('beforeend', `<span style="left:${(y - lo) / (hi - lo) * 100}%">${y}</span>`);
  drawHist();
}
function drawHist() {
  const cv = document.getElementById('hist'), dpr = devicePixelRatio || 1;
  const W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, W, H);
  const [lo, hi] = yearRange(), n = hi - lo + 1, bw = W / n;
  const types = DB.types.filter(t => typeOn(t.id));
  const counts = []; let max = 1;
  for (let y = lo; y <= hi; y++) { const row = types.map(t => DB.missions.filter(m => m.type === t.id && legalOK(m) && catOK(m) && isActive(m, y)).length); counts.push(row); max = Math.max(max, row.reduce((a, b) => a + b, 0)); }
  counts.forEach((row, i) => {
    let yy = H; const x = (i / (n - 1)) * W - bw / 2;
    row.forEach((c, k) => { const h = c / max * (H - 2); g.fillStyle = types[k].color + (lo + i === year ? 'ff' : '88'); g.fillRect(x + .5, yy - h, Math.max(bw - 1, 1), h); yy -= h; });
  });
}
function setYear(y, silent) {
  year = +y; slider.value = year; document.getElementById('yearLbl').textContent = year;
  if (!silent) refresh();
}
slider.oninput = e => setYear(e.target.value);
let playT = null;
const playBtn = document.getElementById('playBtn');
playBtn.onclick = function () {
  if (playT) { clearInterval(playT); playT = null; this.textContent = T('play'); return; }
  const [lo, hi] = yearRange(); if (year >= Math.min(hi, TODAY)) setYear(lo);
  this.textContent = T('pause'); globe.controls().autoRotate = true;
  playT = setInterval(() => { if (year >= Math.min(hi, TODAY)) { this.click(); return; } setYear(year + 1); }, 420);
};
document.getElementById('todayBtn').onclick = () => setYear(TODAY);

/* ---------------- refresh ---------------- */
function refresh() {
  const n = DB.missions.filter(visible).length;
  document.getElementById('countLbl').textContent = T('missionsN', { n });
  renderTypes(); renderList(); updateMarkers(); drawHist();
  globe.polygonAltitude(globe.polygonAltitude()).polygonStrokeColor(globe.polygonStrokeColor()); recolor();
  if (selected && !form && !bordersMode && card.classList.contains('open')) openCountry(selected);
}

/* ---------------- edit mode, menu, save ---------------- */
const editBtn = document.getElementById('editBtn'), bordersBtn = document.getElementById('bordersBtn');
function setModeLabels() {
  editBtn.textContent = editing ? T('doneEditing') : T('editMissions');
  bordersBtn.textContent = bordersMode ? T('doneBorders') : T('borders');
  playBtn.textContent = playT ? T('pause') : T('play');
}
editBtn.onclick = function () {
  if (!editing && bordersMode) bordersBtn.click();
  editing = !editing; document.body.classList.toggle('editing', editing); setBanner();
  this.classList.toggle('on', editing); setModeLabels();
  globe.controls().autoRotate = false;
  if (!editing && form) { form = null; closeCard(); }
  if (selected && !form) openCountry(selected);
};
const menu = document.getElementById('menu');
document.getElementById('menuBtn').onclick = e => { e.stopPropagation(); updateSaveState(); menu.classList.toggle('open'); };
addEventListener('click', e => { if (!menu.contains(e.target)) menu.classList.remove('open'); });
function updateSaveState() { document.getElementById('saveState').textContent = dirty ? T('stateDirty') : T('stateClean'); }
function download(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
const stamp = () => new Date().toISOString().slice(0, 10);
document.getElementById('saveHtml').onclick = () => {
  DB.savedAt = Date.now();
  const json = JSON.stringify(DB, null, 1).replace(/</g, '\\u003c');
  const html = PRISTINE.replace(/(<script id="mission-data" type="application\/json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + json + b);
  download(`un_peace_operations_globe_${stamp()}.html`, html, 'text/html');
  try { localStorage.setItem(LS_KEY, JSON.stringify(DB)); } catch (e) {}
  dirty = false; updateSaveState(); menu.classList.remove('open'); toast(T('htmlDownloaded'));
};
document.getElementById('exportJson').onclick = () => { download(`un_missions_${stamp()}.json`, JSON.stringify(DB, null, 2), 'application/json'); menu.classList.remove('open'); };
document.getElementById('importJson').onclick = () => document.getElementById('fileIn').click();
document.getElementById('fileIn').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!Array.isArray(d.missions)) throw 0;
    e.target.value = ''; menu.classList.remove('open');
    const c = await choose(T('importQ', { n: d.missions.length, t: '' }), [T('addToMap'), T('replaceAll'), T('cancel')]);
    if (c === 0) { const n = mergeData(d); buildMap(); persist(); setupTimeline(); toast(T('mergedN', { a:n.added, u:n.updated })); }
    else if (c === 1) { if (!Array.isArray(d.types)) throw 0; DB = d; buildMap(); persist(); setupTimeline(); toast(T('importedN', { n: d.missions.length })); }
    return;
  } catch (err) { toast(T('invalidFile')); }
  e.target.value = ''; menu.classList.remove('open');
};
/* merge a mission file into the current data: new types, new or updated missions (matched by uid),
   resolution numbers read from "Résolution 123 (1999)" when missing, Chapter VII tags (chapter7_un_ops) */
const NE_NAMES = { 'Bosnia and Herz.':'Bosnia and Herzegovina', 'Dem. Rep. Congo':'DR Congo', 'Central African Rep.':'Central African Republic', 'W. Sahara':'Western Sahara', 'S. Sudan':'South Sudan', 'N. Cyprus':'Cyprus (north)', 'Macedonia':'North Macedonia', 'Dominican Rep.':'Dominican Republic', 'Eq. Guinea':'Equatorial Guinea' };
function mergeData(d) {
  let added = 0, updated = 0;
  (d.types || []).forEach(t => { if (!DB.types.some(x => x.id === t.id)) DB.types.push({ cat: /embargo/i.test(t.id + t.name) ? 'embargo' : 'un', ...t }); });
  d.missions.forEach(src => {
    const m = JSON.parse(JSON.stringify(src));
    m.uid = m.uid || 'm' + Math.random().toString(36).slice(2, 9);
    m.countries = (m.countries || []).map(c => NE_NAMES[c] || c);
    if (!m.resolutions) { const r = /(?:Résolution|Resolution) (\d+) \((\d{4})\)/i.exec(m.mandate || ''); m.resolutions = r ? [{ num:r[1], year:+r[2], kind:'authorization', body:'S', note:'' }] : []; }
    if (m.ch7 === undefined) m.ch7 = /chap(itre|ter) VII/i.test((m.mandate || '') + ' ' + (m.about || '')) ? 'yes' : '';
    if (m.type && !DB.types.some(t => t.id === m.type)) DB.types.push({ id:m.type, name:m.type, color:'#9aa7b4', cat:'un' });
    m.edited = Date.now();
    const i = DB.missions.findIndex(x => x.uid === m.uid);
    if (i >= 0) { DB.missions[i] = { ...DB.missions[i], ...m }; updated++; } else { DB.missions.push(m); added++; }
  });
  for (const [acr, v] of Object.entries(d.chapter7_un_ops || {})) {
    const m = DB.missions.find(x => x.acronym === acr); if (!m) continue;
    const [num, yr, note] = v; m.ch7 = note === 'en partie' ? 'partial' : note === 'non cité' ? 'implicit' : 'yes';
    m.resolutions = m.resolutions || []; if (!m.resolutions.some(r => r.num === String(num))) m.resolutions.push({ num:String(num), year:yr, kind:'ch7', body:'S', note:'' });
  }
  return { added, updated };
}
document.getElementById('resetData').onclick = async () => {
  menu.classList.remove('open');
  if (!await ask(T('discardQ'), T('discardBtn'))) return;
  try { localStorage.removeItem(LS_KEY); } catch (e) {}
  DB = JSON.parse(document.getElementById('mission-data').textContent); dirty = false; closeCard(); buildMap(); setupTimeline(); refresh();
};
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (tm.classList.contains('open')) return document.getElementById('tmCancel').click(); if (draw) { stopDraw(); return bordersPanel(); } closeCard(); });

/* ---------------- borders mode ---------------- */
function setBanner() {
  document.getElementById('editBanner').textContent = draw ? T('bannerDraw', { n: draw.pts.length }) : bordersMode ? T('bannerBorders') : T('bannerEdit');
}
bordersBtn.onclick = function () {
  if (!bordersMode && editing) editBtn.click();
  bordersMode = !bordersMode; document.body.classList.toggle('borders', bordersMode);
  this.classList.toggle('on', bordersMode); setModeLabels();
  if (draw) stopDraw(); globe.controls().autoRotate = false; setBanner(); updateMarkers();
  if (bordersMode) bordersPanel(); else closeCard();
};
function mapChanged() { buildMap(); persist(); }
const baseName = id => BASE.features.find(f => f.properties.id === id)?.properties.name;
function renameMissions(from, to) { if (!from || from === to) return; DB.missions.forEach(m => m.countries = m.countries.map(c => c === from ? to : c)); }
function changeRows() {
  const M = mapCfg(), defs = Object.keys(BASEP).filter(id => BASEP[id].defOwner || BASEP[id].defDisputed);
  const ids = new Set([...M.drawn.map(d => d.id), ...defs, ...Object.keys(M.names), ...Object.keys(M.owner), ...Object.keys(M.disputed)]);
  return [...ids].map(id => {
    const d = M.drawn.find(x => x.id === id), parts = [], own = ownerOf(id);
    if (d) parts.push(T('drawnTerritory'));
    if (M.names[id]) parts.push(T('renamedTo', { n: M.names[id] }));
    parts.push(own ? T('belongsTo', { c: CN(own) }) : T('ownTerritory'));
    if (disputedOf(id)) parts.push(T('disputedBorder'));
    const custom = d || id in M.names || id in M.owner || id in M.disputed;
    return { id, drawn:!!d, custom, title: d ? (M.names[id] || d.name) : CN(baseName(id) || id), txt: parts.join(' · ') + (custom ? '' : ' ' + T('unDefault')) };
  });
}
function resetPiece(id) {
  const M = mapCfg(), p = PIECES[id], d = M.drawn.find(x => x.id === id);
  const cur = p ? p.label : null, orig = d ? null : baseName(id);
  delete M.names[id]; delete M.owner[id]; delete M.disputed[id];
  if (d) {
    M.drawn = M.drawn.filter(x => x !== d);
    const home = resolveC(cur);                                     // missions listed under it move to the country it was part of
    for (const k in M.owner) if (M.owner[k] === cur) {                    // land "added to" it goes back too
      delete M.owner[k]; delete M.disputed[k]; M.drawn = M.drawn.filter(x => x.id !== k); }
    if (cur && home !== cur) renameMissions(cur, home);
  }
  if (cur && orig && cur !== orig) { renameMissions(cur, orig); for (const k in M.owner) if (M.owner[k] === cur) M.owner[k] = orig; }
  mapChanged(); bordersPanel(); toast(d ? T('terrDeleted') : T('restored'));
}
function bordersPanel() {
  selected = null; form = null; recolor(); lastView = null;
  const rows = changeRows();
  body.innerHTML = `<div class="ctitle">${esc(T('bordersTitle'))}</div>
    <div class="csub">${esc(T('bordersIntro'))}</div>
    <button class="btn primary" id="drawBtn" style="width:100%">${esc(T('drawNew'))}</button>
    <p class="empty" style="padding:8px 0 0">${esc(T('drawHint'))}</p>
    <div class="past-h" style="cursor:default">${esc(T('yourChanges', { n: rows.length }))}</div><div id="chg"></div>`;
  const box = body.querySelector('#chg');
  if (!rows.length) box.innerHTML = `<p class="empty" style="padding:0">${esc(T('noChanges'))}</p>`;
  rows.forEach(r => {
    const d = document.createElement('div'); d.className = 'acc';
    const isDef = BASEP[r.id]?.defOwner || BASEP[r.id]?.defDisputed;
    d.innerHTML = `<div class="acc-h" style="cursor:default"><div><b>${esc(r.title)}</b><small style="display:block;color:#97abbd;font-size:11.5px">${esc(r.txt)}</small></div>
      <span class="ra" style="display:flex;gap:6px"><button class="btn sm" data-a="e">${esc(T('edit'))}</button>${r.custom ? `<button class="btn sm danger" data-a="u">${esc(r.drawn ? T('delete') : isDef ? T('backDefault') : T('undo'))}</button>` : ''}</span></div>`;
    d.querySelector('[data-a=e]').onclick = () => pieceEditor(r.id);
    const u = d.querySelector('[data-a=u]'); if (u) u.onclick = async () => { if (!r.drawn || await ask(T('deleteTerrQ', { t: r.title }))) resetPiece(r.id); };
    box.appendChild(d);
  });
  body.querySelector('#drawBtn').onclick = () => startDraw(null);
  card.classList.add('open'); card.scrollTop = 0;
}
function openTerritory(d) {
  const g = d.properties.name, ps = GROUP[g] || [];
  if (d.properties.disputed && d.properties.part) { const p = ps.find(q => q.label === d.properties.part); if (p) return pieceEditor(p.id); }
  if (ps.length === 1) return pieceEditor(ps[0].id);
  body.innerHTML = `<div class="ctitle">${esc(CN(g))}</div><div class="csub">${esc(T('madeOf', { g: CN(g), n: ps.length }))}</div><div id="plist"></div>
    <button class="btn" id="bk" style="margin-top:12px">${esc(T('allChanges'))}</button>`;
  ps.forEach(p => {
    const b = document.createElement('div'); b.className = 'mi';
    b.innerHTML = `<b>${esc(CN(p.label))}</b>${p.drawn ? `<button class="btn sm danger" style="margin-inline-start:auto">🗑 ${esc(T('delete'))}</button>` : ''}`;
    b.onclick = () => pieceEditor(p.id);
    const del = b.querySelector('button'); if (del) del.onclick = async e => { e.stopPropagation(); if (await ask(T('deleteTerrQ', { t: p.label }))) resetPiece(p.id); };
    body.querySelector('#plist').appendChild(b);
  });
  body.querySelector('#bk').onclick = bordersPanel; card.classList.add('open'); card.scrollTop = 0;
}
function pieceEditor(id, ring) {
  const M = mapCfg(), isNew = id == null, drawn = isNew ? null : M.drawn.find(x => x.id === id);
  const orig = isNew ? '' : drawn ? drawn.name : baseName(id) || id;
  const cur = isNew ? '' : (M.names[id] || orig);
  const opts = COUNTRY_NAMES.filter(n => n !== cur);
  const curOwner = isNew ? '' : ownerOf(id), curDisp = isNew ? false : disputedOf(id);
  if (curOwner && !opts.includes(curOwner)) opts.unshift(curOwner);
  body.innerHTML = `<div class="ctitle">${isNew ? esc(T('newTerritory')) : esc(CN(cur))}</div>
    <div class="csub">${isNew ? esc(T('shapeDrawn', { n: ring.length })) : drawn ? esc(T('drawnTerritory') + (ring ? ' — ' + T('newShape', { n: ring.length }) : '')) : esc(T('originalName', { n: CN(orig) }))}</div>
    <div class="form">
      <label>${esc(T('name'))}</label><input id="tName" value="${esc(cur)}" placeholder="${esc(T('namePh'))}">
      <label>${esc(T('belongsLabel'))}</label><select id="tOwner"><option value="">${esc(T('ownOpt'))}</option>
        ${opts.map(n => `<option value="${esc(n)}" ${curOwner === n ? 'selected' : ''}>${esc(CN(n))}</option>`).join('')}</select>
      <label style="display:flex;gap:8px;align-items:center;color:var(--ink);margin-top:14px;cursor:pointer"><input type="checkbox" id="tDisp" style="width:auto" ${curDisp ? 'checked' : ''}> ${esc(T('showDisputed'))}</label>
      <p class="empty" style="padding:6px 0 0;font-size:11.5px">${esc(T('attachHint'))}</p>
      <div class="err" id="tErr"></div>
      <div class="actions"><button class="btn primary" id="tSave">${esc(T('save'))}</button><button class="btn" id="tBack">${esc(T('cancel'))}</button>
        ${!isNew && (drawn || id in M.names || id in M.owner || id in M.disputed) ? `<button class="btn danger" id="tReset" style="margin-inline-start:auto">${esc(drawn ? '🗑 ' + T('delete') : T('reset'))}</button>` : ''}</div>
      ${isNew ? '' : `<div class="past-h" style="cursor:default;margin-top:18px">${esc(T('changeBorder'))}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${drawn ? `<button class="btn" id="tRedraw">${esc(T('redraw'))}</button>` : ''}
        <button class="btn" id="tAdd">${esc(T('addLand'))}</button>
        <button class="btn" id="tCut">${esc(T('cutLand'))}</button></div>
      <p class="empty" style="padding:6px 0 0;font-size:11.5px">${esc(T('borderHint'))}</p>`}
    </div>`;
  const $ = q => body.querySelector(q);
  $('#tBack').onclick = bordersPanel;
  if ($('#tRedraw')) $('#tRedraw').onclick = () => startDraw(id);
  if ($('#tAdd')) $('#tAdd').onclick = () => startDraw(null, { add: cur, disputed: curDisp });
  if ($('#tCut')) $('#tCut').onclick = () => startDraw(null, { cutFrom: cur });
  if ($('#tReset')) $('#tReset').onclick = async () => { if (!drawn || await ask(T('deleteTerrQ', { t: CN(cur) }))) resetPiece(id); };
  $('#tSave').onclick = () => {
    const name = $('#tName').value.trim(), owner = $('#tOwner').value, disp = $('#tDisp').checked;
    if (!name) return $('#tErr').textContent = T('errName');
    if (name !== cur && COUNTRY_NAMES.includes(name) && !(GROUP[name] || []).every(q => q.id === id)) return $('#tErr').textContent = T('errNameTaken');
    if (isNew) { id = 'd' + Date.now().toString(36); M.drawn.push({ id, name, ring }); }
    else {
      if (name !== cur) { renameMissions(cur, name); for (const k in M.owner) if (M.owner[k] === cur) M.owner[k] = name; }
      if (drawn) { drawn.name = name; delete M.names[id]; if (ring) drawn.ring = ring; }
      else if (name === orig) delete M.names[id]; else M.names[id] = name;
    }
    const dO = BASEP[id]?.defOwner || '', dD = !!BASEP[id]?.defDisputed;
    owner === dO ? delete M.owner[id] : M.owner[id] = owner;
    disp === dD ? delete M.disputed[id] : M.disputed[id] = disp;
    mapChanged(); toast(T('mapUpdated')); bordersPanel();
  };
  card.classList.add('open'); card.scrollTop = 0;
}
function startDraw(editId, mode) { draw = { pts:[], editId, mode: mode || {} }; globe.controls().autoRotate = false; setBanner(); updDraw(); drawPanel(); }
function drawPanel() {
  const m = draw.mode;
  body.innerHTML = `<div class="ctitle">${esc(m.add ? T('addLandTo', { t: CN(m.add) }) : m.cutFrom ? T('cutLandFrom', { t: CN(m.cutFrom) }) : T('drawTitle'))}</div>
    <div class="csub" style="line-height:1.5">${esc(T('drawIntro'))}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="dFin">${esc(T('finish', { n: draw.pts.length }))}</button><button class="btn" id="dUndo">${esc(T('undoPoint'))}</button><button class="btn" id="dCancel">${esc(T('cancel'))}</button></div>
    <div class="err" id="dErr"></div>`;
  body.querySelector('#dUndo').onclick = () => { draw.pts.pop(); updDraw(); drawPanel(); setBanner(); };
  body.querySelector('#dCancel').onclick = () => { stopDraw(); bordersPanel(); };
  body.querySelector('#dFin').onclick = () => {
    if (draw.pts.length < 3) return body.querySelector('#dErr').textContent = T('min3');
    const ring = draw.pts, id = draw.editId, m = draw.mode; stopDraw();
    if (m.add) {                                   // land added straight to the territory
      const M = mapCfg(); let n = 1; while (M.drawn.some(d => d.name === T('addedArea', { t: m.add, n }))) n++;
      const nid = 'd' + Date.now().toString(36);
      M.drawn.push({ id:nid, name: T('addedArea', { t: m.add, n }), ring }); M.owner[nid] = m.add; if (m.disputed) M.disputed[nid] = true;
      mapChanged(); toast(T('landAdded', { t: CN(m.add) })); return bordersPanel();
    }
    pieceEditor(id, ring);
  };
  card.classList.add('open');
}
function addDrawPoint(co) { if (!co || !draw) return; draw.pts.push([+co.lng.toFixed(3), +co.lat.toFixed(3)]); updDraw(); drawPanel(); setBanner(); }
function updDraw() {
  globe.pointsData(draw ? draw.pts : []);
  drawPaths = draw && draw.pts.length > 1 ? [draw.pts.length > 2 ? [...draw.pts, draw.pts[0]] : draw.pts] : []; setPaths();
}
function stopDraw() { draw = null; updDraw(); setBanner(); }

/* ---------------- Non-Self-Governing Territories: cards ---------------- */
function nsgtCard(t) {
  selected = null; form = null; recolor(); lastView = () => nsgtCard(t);
  const nf = new Intl.NumberFormat(LOCALE());
  const per = t.periods.map(([a, b]) => b == null ? T('sinceY', { y:a }) : `${a}–${b}`).join(SEP());
  const home = t.feature ? resolveC(t.feature) : null;
  body.innerHTML = `<div class="ctitle">${esc(NN(t))}</div><div class="csub"><span class="nsb">◆ ${esc(T('nsgtBadge'))}</span>${nsgtListed(t, year) ? '' : ' · ' + esc(T('notListedIn', { y:year }))}</div>
    <dl class="facts"><dt>${esc(T('region'))}</dt><dd>${esc(T('reg_' + t.region))}</dd><dt>${esc(T('listedAs'))}</dt><dd>${esc(per)}</dd>
      <dt>${esc(T('adminPower'))}</dt><dd>${esc(t.admin ? CN(t.admin) : T('noAdmin'))}</dd>
      <dt>${esc(T('landArea'))}</dt><dd>${nf.format(t.area)} km²</dd><dt>${esc(T('population'))}</dt><dd>${t.id === 'FK' ? '≈ ' : ''}${nf.format(t.pop)}</dd></dl>
    ${t.note ? `<p>${esc(T(t.note))}</p>` : ''}
    <p class="empty" style="padding:0 0 8px;font-size:11.5px">${esc(T('popNote'))}</p>
    <a href="https://www.un.org/dppa/decolonization/en/nsgt" target="_blank" rel="noopener">${esc(T('nsgtLink'))}</a>
    <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="nsAll">${esc(T('nsgtList'))}</button>
      ${home && CENTROID[home] ? `<button class="btn sm" id="nsC">${esc(CN(home))} →</button>` : ''}</div>`;
  body.querySelector('#nsAll').onclick = nsgtListCard;
  if (body.querySelector('#nsC')) body.querySelector('#nsC').onclick = () => openCountry(home);
  globe.controls().autoRotate = false; globe.pointOfView({ lat:t.lat, lng:t.lng, altitude: t.area > 10000 ? 1.1 : 0.8 }, 1200);
  card.classList.add('open'); card.scrollTop = 0;
}
function nsgtListCard() {
  selected = null; form = null; recolor(); lastView = nsgtListCard;
  if (!nsgtOn) { nsgtOn = true; document.getElementById('nsgtChk').checked = true; refresh(); }
  const regions = ['africa', 'atlantic', 'europe', 'pacific'];
  body.innerHTML = `<div class="ctitle">${esc(T('nsgtSection'))} (${NSGT().length})</div><div class="csub" style="line-height:1.5">${esc(T('nsgtIntro'))}</div>
    ${regions.map(r => { const ts = NSGT().filter(t => t.region === r); return ts.length ? `<div class="past-h" style="cursor:default">${esc(T('reg_' + r))} (${ts.length})</div>` +
      ts.map(t => `<div class="mi" data-ns="${t.id}" style="opacity:${nsgtListed(t, year) ? 1 : .5}"><span style="color:${NSC}">◆</span><div><b>${esc(NN(t))}</b><small>${esc(t.admin ? CN(t.admin) : T('noAdmin'))}</small></div></div>`).join('') : ''; }).join('')}
    <p class="empty" style="padding:12px 0 0;font-size:11.5px">${esc(T('nsgtTimeNote'))}</p>
    <a href="https://www.un.org/dppa/decolonization/en/nsgt" target="_blank" rel="noopener">${esc(T('nsgtLink'))}</a>`;
  body.querySelectorAll('[data-ns]').forEach(e => e.onclick = () => nsgtCard(NSGT().find(t => t.id === e.dataset.ns)));
  card.classList.add('open'); card.scrollTop = 0;
}
document.getElementById('nsgtChk').onchange = e => { nsgtOn = e.target.checked; refresh(); };
document.getElementById('nsgtListBtn').onclick = nsgtListCard;

/* ---------------- statistics ---------------- */
function statsPanel() {
  selected = null; form = null; recolor(); lastView = statsPanel;
  const from = 1945, span = TODAY - from, ms = DB.missions;
  const typeRows = DB.types.map(t => {
    const list = ms.filter(m => m.type === t.id);
    return { t, total: list.length, active: list.filter(m => isActive(m, TODAY)).length };
  });
  const catTot = c => ms.filter(m => (typeOf(m.type).cat || 'un') === c).length;
  // busiest year
  let peak = [from, 0]; for (let y = from; y <= TODAY; y++) { const n = ms.filter(m => isActive(m, y)).length; if (n > peak[1]) peak = [y, n]; }
  // launched per decade, stacked by type
  const decades = []; for (let d = 1940; d <= Math.floor(TODAY / 10) * 10; d += 10) decades.push(d);
  const dc = decades.map(d => DB.types.map(t => ms.filter(m => m.type === t.id && m.start >= d && m.start < d + 10).length));
  const dmax = Math.max(1, ...dc.map(r => r.reduce((a, b) => a + b, 0)));
  const W = 340, H = 130, bw = W / decades.length;
  let svg = `<svg width="100%" viewBox="0 0 ${W} ${H + 16}" style="display:block">`;
  dc.forEach((row, i) => {
    let y = H; const tot = row.reduce((a, b) => a + b, 0);
    row.forEach((c, k) => { const h = c / dmax * (H - 14); if (h) svg += `<rect x="${i * bw + 4}" y="${y - h}" width="${bw - 8}" height="${h}" fill="${DB.types[k].color}"/>`; y -= h; });
    if (tot) svg += `<text x="${i * bw + bw / 2}" y="${y - 3}" fill="#e9f1f7" font-size="10" text-anchor="middle">${tot}</text>`;
    svg += `<text x="${i * bw + bw / 2}" y="${H + 12}" fill="#97abbd" font-size="9.5" text-anchor="middle">${decades[i]}s</text>`;
  });
  svg += '</svg>';
  // countries with most missions (all time)
  const per = {}; ms.forEach(m => new Set(m.countries.map(resolveC)).forEach(c => per[c] = (per[c] || 0) + 1));
  const top = Object.entries(per).sort((a, b) => b[1] - a[1]).slice(0, 8), tmax = top[0]?.[1] || 1;
  const longest = ms.map(m => ({ m, d: (m.end ?? TODAY) - m.start })).sort((a, b) => b.d - a.d).slice(0, 6);
  const pkoTotal = ms.filter(m => m.type === 'pko').length;
  body.innerHTML = `<div class="ctitle">${esc(T('statsTitle', { n: span, from, to: TODAY }))}</div>
    <div class="csub">${esc(T('statsIntro'))}</div>
    <div class="past-h" style="cursor:default;margin-top:6px">${esc(T('statsByType'))}</div>
    <table class="st"><tr><th>${esc(T('colType'))}</th><th>${esc(T('colTotal'))}</th><th>${esc(T('colActive', { y: TODAY }))}</th><th>${esc(T('colEnded'))}</th></tr>
      ${typeRows.map(r => `<tr class="click" data-t="${r.t.id}"><td><span class="sw" style="background:${r.t.color};display:inline-block;margin-inline-end:6px"></span>${esc(TN(r.t))}${TD(r.t) ? `<div style="font-size:11px;color:#97abbd;margin-top:2px;line-height:1.35">${esc(TD(r.t))}</div>` : ''}</td><td><b>${r.total}</b></td><td>${r.active}</td><td>${r.total - r.active}</td></tr>`).join('')}
      <tr class="tot"><td>${esc(T('colTotal'))}</td><td><b>${ms.length}</b></td><td>${ms.filter(m => isActive(m, TODAY)).length}</td><td>${ms.filter(m => !isActive(m, TODAY)).length}</td></tr></table>
    <div class="past-h" style="cursor:default">${esc(T('statsByCat'))}</div>
    <table class="st">${['un', 'nonun'].map(c => `<tr><td>${esc(T('cat_' + c))}</td><td><b>${catTot(c)}</b></td></tr>`).join('')}</table>
    <div class="past-h" style="cursor:default">${esc(T('statsMembers'))}</div>
    <p class="empty" style="padding:0 0 4px;color:var(--ink)">● ${esc(T('statsMembersTxt', { m: Object.values(I18N.status || {}).filter(v => v === 'm').length, o: Object.values(I18N.status || {}).filter(v => v === 'o').length }))}</p>
    <p class="empty" style="padding:8px 0 0">${esc(T('statsPeak', { y: peak[0], n: peak[1] }))}</p>
    <div class="past-h" style="cursor:default">${esc(T('statsDecade'))}</div>${svg}
    <div class="past-h" style="cursor:default">${esc(T('statsTop'))}</div>
    ${top.map(([c, n]) => `<div class="bar"><span>${esc(CN(c))}</span><i style="width:${n / tmax * 100}%"></i><b>${n}</b></div>`).join('')}
    <div class="past-h" style="cursor:default">${esc(T('statsLongest'))}</div>
    ${longest.map(({ m, d }) => `<div class="bar"><span>${esc(L(m, 'acronym'))} <small>${m.start}–${m.end ?? ''}</small></span><i style="width:${d / longest[0].d * 100}%;background:${typeOf(m.type).color}"></i><b>${esc(T('yearsN', { n: d }))}</b></div>`).join('')}
    <p class="empty" style="padding:12px 0 0;font-size:11.5px">${esc(T('statsNote'))}${pkoTotal === 71 ? ' ' + esc(T('statsPko')) : ''}</p>`;
  body.querySelectorAll('tr.click').forEach(tr => tr.onclick = () => {
    picked = new Set([tr.dataset.t]); legal = 'all'; cat = 'all';
    document.getElementById('legal').value = 'all'; document.getElementById('catSel').value = 'all'; refresh();
  });
  card.classList.add('open'); card.scrollTop = 0;
}
document.getElementById('statsBtn').onclick = () => { if (bordersMode) bordersBtn.click(); statsPanel(); };

/* ---------------- language ---------------- */
function applyLang() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = T(e.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach(e => e.placeholder = T(e.dataset.i18nPh));
  document.getElementById('langSel').value = lang;
  document.getElementById('nsgtLbl').textContent = T('nsgtShow', { n: NSGT().filter(t => nsgtListed(t, TODAY)).length });
  setModeLabels(); setBanner(); updateSaveState();
}
document.getElementById('langSel').onchange = e => {
  lang = e.target.value; try { localStorage.setItem('un-peace-globe-lang', lang); } catch (err) {}
  const view = card.classList.contains('open') ? lastView : null;
  const wasBorders = bordersMode && !draw;
  applyLang(); refresh();
  if (form) { const keep = form._orig || form; form = null; openForm(keep); }
  else if (view) view();
  else if (wasBorders) bordersPanel();
};

/* ---------------- start ---------------- */
applyLang();
setYear(Math.min(TODAY, yearRange()[1]), true);
setupTimeline(); refresh(); updateSaveState();
if (migrated) setTimeout(() => toast(T('migrated')), 1200);
