// Utcanévjáték: nyitás, villamosvonal, irodatérkép, új megállók, szimulátor
(() => {
const K = window.KAMPANY, A = window.__api, q = id => document.getElementById(id), esc = A.esc;
const DAY = 864e5, T = s => new Date(s + 'T00:00:00').getTime(), idx = s => Math.round((T(s) - T(K.kezd)) / DAY), MAX = idx(K.veg);
const iso = i => { const d = new Date(K.kezd + 'T12:00:00'); d.setDate(d.getDate() + i); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const HO = ['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'], NAP = ['vasárnap', 'hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat'];
const rov = s => { const d = new Date(s + 'T12:00:00'); return HO[d.getMonth()] + ' ' + d.getDate() + '.'; };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const up = new URLSearchParams(location.search);
const st = A.st, save = A.save, toast = A.toast;
let day = /^\d{4}-\d\d-\d\d$/.test(up.get('nap') || '') ? Math.max(0, Math.min(MAX, idx(up.get('nap')))) : idx('2027-02-02');
let who = K.jatekosok[up.get('jatekos')] ? up.get('jatekos') : 'te', prev = day, timer = null, mute = false;
const today = () => iso(day);
const phase = () => K.fazisok.filter(f => f.d <= today()).pop() || K.fazisok[0];
const season = () => { const m = today().slice(5, 7); return { '12': 'advent', '01': 'tel', '02': 'farsang', '03': 'tavasz', '04': 'aprilis', '05': 'majus' }[m]; };

// ---------- hang ----------
let ac = null;
const bell = () => { if (mute) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); [[1320, 0], [1320, .22]].forEach(([f, t]) => [1, 2.4].forEach((m, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f * m; g.gain.setValueAtTime(i ? .03 : .09, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + t + .7); o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + .75); })); } catch (e) {} };
const say = t => { const s = window.speechSynthesis; if (!s) { toast(t); return; } const v = s.getVoices().find(x => /^hu/i.test(x.lang)); if (!v) { toast('„' + t + '”'); return; } s.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = 'hu-HU'; u.rate = .95; bell(); setTimeout(() => s.speak(u), mute ? 0 : 900); };

// ---------- villamos ----------
const heads = [[42, '#f2c9a5', '#5a3a22'], [92, '#8d5a3a', '#1c1512'], [232, '#f5d6bd', '#b5532a'], [262, '#e8b48c', '#d9d9d9']];
const tramSvg = (txt, cls) => `<svg class="${cls}" viewBox="0 0 300 120" aria-hidden="true"><path d="M125 22 L150 6 L175 22" fill="none" stroke="#fff" stroke-width="2"/><line x1="150" y1="0" x2="150" y2="22" stroke="#fff" stroke-width="2"/>
<rect class="bd" x="8" y="24" width="284" height="80" rx="16" fill="#ffd100"/><rect x="8" y="84" width="284" height="8" fill="#52ae30"/><rect x="70" y="27" width="160" height="17" rx="4" fill="#14180f"/><text class="board" x="150" y="40.5" text-anchor="middle">${esc(txt)}</text>
<g fill="#cfe6f5"><rect x="20" y="49" width="42" height="30" rx="5"/><rect x="70" y="49" width="42" height="30" rx="5"/><rect x="186" y="49" width="42" height="30" rx="5"/><rect x="238" y="49" width="42" height="30" rx="5"/></g>
${heads.map(h => `<circle cx="${h[0]}" cy="66" r="7" fill="${h[1]}"/><path d="M${h[0] - 7.5} 65a7.5 7.5 0 0 1 15 0q-7-5-15 0z" fill="${h[2]}"/><path d="M${h[0] - 11} 79q11-12 22 0z" fill="${h[2]}" opacity=".8"/>`).join('')}
<g><rect x="196" y="66" width="18" height="13" fill="#c08a4e"/><path d="M196 70h18M205 66v13" stroke="#8d6231"/><path d="M203 66q-6-12 2-14q8 2 2 14z" fill="#2f9e44"/></g>
<g fill="#1b2a3a"><rect x="126" y="49" width="23" height="44" rx="3"/><rect x="151" y="49" width="23" height="44" rx="3"/></g><g fill="#cfe6f5" opacity=".85"><rect x="130" y="53" width="15" height="24" rx="2"/><rect x="155" y="53" width="15" height="24" rx="2"/></g>
<g fill="#2a2a2a"><circle cx="60" cy="106" r="9"/><circle cx="90" cy="106" r="9"/><circle cx="210" cy="106" r="9"/><circle cx="240" cy="106" r="9"/></g><circle cx="286" cy="78" r="4" fill="#fff6c2"/>
<g class="led">${Array.from({ length: 23 }, (_, i) => `<circle cx="${18 + i * 12}" cy="24" r="2.6"/>`).join('')}${Array.from({ length: 23 }, (_, i) => `<circle cx="${18 + i * 12}" cy="98" r="2.6"/>`).join('')}</g></svg>`;
const scene = q('scene');
const BOARDS = ['MÉZESKALÁCS TÉR', 'MICIMACKÓ UTCA', 'NYUSZI SÉTÁNY', 'TEJÚT UTCA', 'ÁMOR UTCA', 'Ó UTCA'];
let bi = 0;
const mkTram = (txt, cls) => { scene.querySelectorAll('.tram').forEach(x => x.remove()); scene.insertAdjacentHTML('beforeend', tramSvg(txt, 'tram ' + (cls || ''))); return scene.querySelector('.tram'); };
const loopTram = () => { const t = mkTram(BOARDS[bi]); t.addEventListener('animationiteration', e => { if (e.animationName !== 'drive') return; bi = (bi + 1) % BOARDS.length; t.querySelector('.board').textContent = BOARDS[bi]; }); };
(() => { // házsor és hulló dolgok
  let x = 0, s = '', i = 0; const rnd = n => { i = (i * 9301 + 49297) % 233280; return i / 233280 * n; };
  while (x < 1600) { const w = 70 + rnd(70), h = 90 + rnd(120), y = 260 - h, r = rnd(3) | 0; s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#17491f"/>` + (r === 0 ? `<path d="M${x - 4} ${y}L${x + w / 2} ${y - 36}L${x + w + 4} ${y}z" fill="#123c19"/>` : r === 1 ? `<path d="M${x} ${y}q${w / 2} -44 ${w} 0z" fill="#123c19"/>` : `<rect x="${x + w * .6}" y="${y - 18}" width="12" height="20" fill="#123c19"/>`);
    for (let a = x + 12; a < x + w - 16; a += 22) for (let b = y + 14; b < 244; b += 30) s += `<rect class="w${rnd(3) < 1 ? ' l' : ''}" style="--d:-${rnd(7).toFixed(1)}s" x="${a}" y="${b}" width="10" height="15" rx="1"/>`; x += w + 4; }
  const c = ['#ffd100', '#ff6b6b', '#4dabf7', '#9be07c', '#e599f7'];
  scene.insertAdjacentHTML('afterbegin', `<div class="sky"><svg viewBox="0 0 1600 260" preserveAspectRatio="xMidYMax slice">${s}</svg></div>`);
  scene.insertAdjacentHTML('beforeend', `<div class="fall">${Array.from({ length: 26 }, (_, n) => `<i style="--x:${rnd(100).toFixed(1)}%;--w:${(4 + rnd(6)).toFixed(1)}px;--t:${(6 + rnd(7)).toFixed(1)}s;--dl:-${rnd(12).toFixed(1)}s;--dx:${(rnd(80) - 40).toFixed(0)}px;--c:${c[n % 5]}"></i>`).join('')}</div>`);
})();
loopTram();
// kis villamos a fejlécben, görgetésre halad
document.querySelector('.top').insertAdjacentHTML('beforeend', `<div class="railtop">${tramSvg('', 'mini')}</div>`);
const mini = document.querySelector('.railtop svg'); let raf = 0;
addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); mini.style.transform = `translateX(${p * (innerWidth - 54)}px)`; }); }, { passive: true });

// ---------- irodák ----------
const IR = (window.IRODAK || []).map(o => ({ id: o[0], a: o[1], p: [o[2], o[3]], tel: o[4], hq: o[5] })), shops = IR.filter(o => !o.hq);
const nearOff = p => shops.map(o => ({ o, d: A.dist(p, o.p) })).sort((a, b) => a.d - b.d);
let omap = null, og = false, ome = null, opend = null;
const oRender = (p, label) => { const f = A.fold(q('oq').value || ''); let L = p ? nearOff(p) : (() => { if (!f) return shops; const c = shops.filter(o => A.fold(o.a.split(',')[0]).replace(/^\d{4} /, '').startsWith(f) || o.a.startsWith(f)); return c.length ? c : shops.filter(o => A.fold(o.a).includes(f)); })().map(o => ({ o }));
  q('omsg').textContent = p ? `${label}: légvonalban a legközelebbi iroda ${A.km(L[0].d)}.` : f && !L.length ? 'Ezen a településen nincs iroda. Írd be az utcádat a nyitó kérdésnél, és megmutatjuk a legközelebbit.' : `${L.length} iroda${f ? ' a keresésre' : ' országszerte'}.`;
  if (p) L = L.slice(0, 5);
  q('olist').innerHTML = L.map(({ o, d }) => `<div class="oitem">${d != null ? `<em>${A.km(d)}</em>` : ''}<b>${esc(o.a)}</b>${esc(o.tel)}<br><a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('OTP Ingatlanpont, ' + o.a)}" target="_blank" rel="noopener">Útvonal</a><button type="button" data-o="${o.id}">Mutasd a térképen</button><button type="button" data-joker="${o.id}" data-live>Jokerpecsét (demó)</button></div>`).join('');
  oView(p ? [p, ...L.slice(0, 3).map(x => x.o.p)] : L.length && f ? L.map(x => x.o.p) : null, p); };
const oView = (pts, me) => { if (!omap) { opend = [pts, me]; return; }
  if (og) { if (ome) ome.setMap(null); ome = me ? new google.maps.Marker({ map: omap, position: { lat: me[0], lng: me[1] }, icon: A.dot('#17357a', 9), zIndex: 999, title: 'Te' }) : null; if (!pts) { omap.setCenter({ lat: 47.16, lng: 19.4 }); omap.setZoom(innerWidth < 900 ? 6 : 7); return; } const b = new google.maps.LatLngBounds(); pts.forEach(p => b.extend({ lat: p[0], lng: p[1] })); omap.fitBounds(b, 50); if (pts.length === 1) google.maps.event.addListenerOnce(omap, 'idle', () => omap.setZoom(15)); }
  else { if (ome) ome.remove(); ome = me ? L.circleMarker(me, { radius: 9, color: '#fff', weight: 2, fillColor: '#17357a', fillOpacity: 1 }).bindTooltip('Te').addTo(omap) : null; if (!pts) omap.setView([47.16, 19.4], innerWidth < 900 ? 6 : 7); else omap.fitBounds(pts, { padding: [40, 40], maxZoom: 15 }); } };
const oInit = () => { if (omap) return; const pick = o => { q('oq').value = ''; oView([o.p]); q('olist').innerHTML = ''; const d = { o }; q('olist').innerHTML = `<div class="oitem"><b>${esc(o.a)}</b>${esc(o.tel)}${o.hq ? '<br>Székhely' : ''}<br><a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('OTP Ingatlanpont, ' + o.a)}" target="_blank" rel="noopener">Útvonal</a>${o.hq ? '' : `<button type="button" data-joker="${o.id}" data-live>Jokerpecsét (demó)</button>`}<button type="button" data-all>Összes iroda</button></div>`; };
  if (window.__gm) { og = true; omap = new google.maps.Map(q('omap'), { center: { lat: 47.16, lng: 19.4 }, zoom: 7, styles: A.GSTYLE, mapTypeControl: false, streetViewControl: false, clickableIcons: false, gestureHandling: 'cooperative' }); IR.forEach(o => new google.maps.Marker({ map: omap, position: { lat: o.p[0], lng: o.p[1] }, title: o.a, icon: A.dot(o.hq ? '#004b1c' : '#52ae30', o.hq ? 9 : 7) }).addListener('click', () => pick(o))); }
  else if (window.L) { omap = L.map('omap', { scrollWheelZoom: false }).setView([47.16, 19.4], 7); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-közreműködők', maxZoom: 18 }).addTo(omap); IR.forEach(o => L.circleMarker(o.p, { radius: 7, color: '#fff', weight: 2, fillColor: o.hq ? '#004b1c' : '#52ae30', fillOpacity: 1 }).bindTooltip(esc(o.a)).on('click', () => pick(o)).addTo(omap)); }
  if (opend) { oView(...opend); opend = null; } };
const oAuth = window.gm_authFailure; window.gm_authFailure = () => { oAuth && oAuth(); if (og) { og = false; omap = null; ome = null; const el = q('omap'); el.replaceWith(Object.assign(el.cloneNode(false), { innerHTML: '' })); oInit(); } };
new IntersectionObserver((es, ob) => { if (es.some(e => e.isIntersecting)) { ob.disconnect(); if (window.__gm) oInit(); else { addEventListener('gmready', oInit, { once: true }); setTimeout(oInit, 4000); } } }, { rootMargin: '300px' }).observe(q('omap'));
q('oq').addEventListener('input', () => oRender());
q('oform').addEventListener('submit', e => { e.preventDefault(); oRender(); });
q('ogeo').addEventListener('click', () => { if (!navigator.geolocation) { toast('Ez a böngésző nem tudja megadni a helyzetedet.'); return; } q('omsg').textContent = 'Helymeghatározás…'; navigator.geolocation.getCurrentPosition(p => { q('oq').value = ''; oRender([p.coords.latitude, p.coords.longitude], 'A te helyzetedtől'); }, () => { oRender(); toast('Nem kaptunk engedélyt a helymeghatározásra.'); }, { timeout: 15000 }); });
q('olist').addEventListener('click', e => { const t = e.target.dataset; if (t.o) { const o = IR.find(x => x.id == t.o); oView([o.p]); if (innerWidth < 900) q('omap').scrollIntoView({ block: 'center' }); } else if (t.joker) stamp('qr', 'Jokerpecsét'); else if ('all' in t) oRender(); });
q('ocount').textContent = shops.length;
oRender();

// ---------- nyitás: melyik utcában laksz? ----------
let hs = 0, mine = null;
const hsay = t => { q('hmsg').textContent = t || ''; };
const showMine = (g, n) => { const p = g.p, m = A.mood(g.name), f = A.nearFunny({ lat: p[0], lon: p[1] }), isF = A.S.find(s => A.fold(s[0]) === A.fold(g.name) && f[1] < 1500), of = nearOff(p)[0]; mine = g;
  scene.querySelectorAll('.hang.mine').forEach(x => x.remove());
  mkTram(g.name.toUpperCase().slice(0, 24), 'arrive');
  setTimeout(() => { bell(); scene.classList.add('has-mine'); scene.insertAdjacentHTML('beforeend', `<div class="hang mine" style="--s:34px;--a:3deg"><div class="plate"><i>${esc(g.town)}</i><b>${esc(g.name)}</b></div></div>`); }, still ? 0 : 1300);
  setTimeout(() => { const t = scene.querySelector('.tram.arrive'); if (t) { t.classList.replace('arrive', 'leave'); t.addEventListener('animationend', loopTram, { once: true }); if (still) loopTram(); } }, 5200);
  hsay(''); const r = q('hres');
  r.innerHTML = `<div class="hcards"><div class="hcard"><small>A te utcád</small><b>${esc(isF ? isF[3] : m.t)}</b><p>${n > 1 ? `Ilyen nevű utcát legalább ${n} helyen találtunk az országban.` : esc(g.name) + ', ' + esc(g.town)}</p></div>
<div class="hcard"><small>A legközelebbi vicces cím</small><b>${esc(isF ? 'Te ott laksz!' : f[0])}</b><p>${isF ? 'Gratulálunk, rajta vagy a listánkon.' : f[1] > 4e4 ? `${A.km(f[1])}. A lista most budapesti, élesben országos.` : A.km(f[1]) + ' légvonalban.'}</p></div>
<div class="hcard"><small>A legközelebbi irodánk</small><b>${esc(of.o.a.replace(/^\d{4} /, ''))}</b><p>${A.km(of.d)} légvonalban</p><button type="button" id="hoff">Mutasd a térképen</button></div></div>
<div class="hbtns"><button class="btn" type="button" id="hdl">Letöltöm az utcám tábláját</button><a class="btn ghost" href="https://www.otpip.hu/online-ertekbecslo-kalkulator" target="_blank" rel="noopener">Mennyit érhet itt egy lakás?</a><a class="btn ghost" data-live href="#utlevel">Tovább a következő megállóra</a></div>`;
  r.classList.add('on');
  q('hoff').addEventListener('click', () => { q('oq').value = ''; oRender(p, g.name); q('irodak').scrollIntoView(); });
  q('hdl').addEventListener('click', async () => { await A.fontReady(); const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const c = cv.getContext('2d'); A.frame(c, 1080, 1350); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 54px OTP Sharp Geo,Mulish'; c.fillText('Hol laksz?', 540, 330); A.plate(c, 540, 430, g.name, g.town, false); A.shareCanvas(cv, 'utcam.png', `Én itt lakom: ${g.name}. Te hol laksz?`); });
  if (phase().k === 'live') stamp('hol', 'Hol laksz?');
  gate(); };
const ride = async raw => { const my = ++hs, t = A.cleanQ(raw); q('hpick').innerHTML = ''; q('hres').classList.remove('on'); if (t.length < 2 || !/[a-záéíóöőúüű]/i.test(t)) { hsay('Írj be egy utcanevet, és jövünk.'); return; }
  const [a, ...rest] = t.split(','), town = rest.join(',').trim(); hsay('Jön a villamos…'); if (innerWidth < 861) scene.scrollIntoView({ block: 'center', behavior: 'smooth' });
  const fun = (!town || /^(\d{4} )?budapest/.test(A.fold(town))) && A.S.find(s => A.fold(s[0]) === A.fold(a) && A.GEO[s[0]]);
  if (fun) { const g = A.GEO[fun[0]]; showMine({ name: fun[0], town: `Budapest, ${fun[1]}. kerület`, p: [g.lat, g.lon] }, 1); return; }
  let hits; try { hits = await A.nomi({ q: A.hasType(a) ? t : a.trim() + ' utca' + (town ? ', ' + town : '') }); if (!hits.length && !A.hasType(a)) hits = await A.nomi({ q: t }); } catch (e) { if (my === hs) hsay('A kereső most nem válaszol. Próbáld újra egy perc múlva, vagy írd be: Ó utca.'); return; }
  if (my !== hs) return; const gs = A.group(hits); if (!gs.length) { hsay('Ezt az utcát nem találtuk. Írd mellé a települést is, pl. Kárász utca, Szeged.'); return; }
  const go = g => showMine({ name: g.name, town: g.town, p: g.pts[0] }, town ? 1 : new Set(gs.filter(x => x.name === g.name).map(x => x.city)).size);
  if (gs.length === 1) { go(gs[0]); return; } hsay(town ? 'Több ilyen is van. Melyik a tiéd?' : 'Népszerű cím! Melyik a tiéd? Ha nincs köztük, írd mellé a települést.');
  q('hpick').innerHTML = gs.slice(0, 12).map((g, i) => `<button class="chip" type="button" data-h="${i}">${esc(g.town)}${gs.every(x => x.name === gs[0].name) ? '' : ' · ' + esc(g.name)}</button>`).join('');
  q('hpick').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { q('hpick').innerHTML = ''; go(gs[+b.dataset.h]); } }; };
q('hform').addEventListener('submit', e => { e.preventDefault(); q('hq').blur(); ride(q('hq').value); });
document.querySelectorAll('[data-ride]').forEach(b => b.addEventListener('click', () => { q('hq').value = b.dataset.ride; ride(b.dataset.ride); }));

// ---------- 9. Fordított kvíz ----------
const FA = ['Kávészünet', 'Wifijelszó', 'Elhagyott zokni', 'Bejglimaradék', 'Hétfő reggel', 'Parkolóhely', 'Távirányító', 'Csak öt perc', 'Albérlő', 'Szomszédfúró'], FB = ['utca', 'köz', 'tér', 'sétány', 'lépcső', 'lejtő'];
let fa = FA[0], fb = FB[1];
const fDraw = () => { q('fa').innerHTML = FA.map(x => `<button class="chip" type="button" aria-pressed="${x === fa}">${x}</button>`).join(''); q('fb').innerHTML = FB.map(x => `<button class="chip" type="button" aria-pressed="${x === fb}">${x}</button>`).join(''); q('fn').textContent = fa + ' ' + fb; };
q('fa').addEventListener('click', e => { if (e.target.matches('.chip')) { fa = e.target.textContent; fDraw(); } });
q('fb').addEventListener('click', e => { if (e.target.matches('.chip')) { fb = e.target.textContent; fDraw(); } });
q('fgo').addEventListener('click', async () => { dispatchEvent(new CustomEvent('otpip:idea', { detail: { name: fa + ' ' + fb } })); stamp('forditott', 'Fordított kvíz'); });
q('fdl').addEventListener('click', async () => { await A.fontReady(); const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const c = cv.getContext('2d'); A.frame(c, 1080, 1350); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 54px OTP Sharp Geo,Mulish'; c.fillText('Valódi vagy kitalált?', 540, 330); A.plate(c, 540, 430, fa + ' ' + fb, '', false); A.shareCanvas(cv, 'kitalalt-utca.png', `${fa} ${fb}: szerinted létezik?`); });
fDraw();

// ---------- 10. Utcadöntő ----------
let D = null, dt = null; const db = q('dbox');
const dStart = () => { const r = A.shuffle(A.S.map((_, i) => i)).slice(0, 6).map(i => [A.S[i][0], true]), f = A.shuffle(window.__FAKE.slice()).slice(0, 4).map(n => [n, false]); D = { l: A.shuffle(r.concat(f)), i: 0, bad: 0, t: performance.now() }; clearInterval(dt); dt = setInterval(() => { const c = q('dclock'); if (c && D) c.textContent = ((performance.now() - D.t) / 1000).toFixed(1).replace('.', ','); }, 100); dAsk(); };
const dAsk = () => { if (D.i >= D.l.length) { clearInterval(dt); const s = (performance.now() - D.t) / 1000, ok = !D.bad, R = [['Zsófi', 14.2], ['Márk', 15.9], ['Anna', 16.4], ['Gergő', 18.8], ['Dóri', 21.5]].concat(ok ? [['Te', s]] : []).sort((a, b) => a[1] - b[1]); db.innerHTML = `<p class="clock">${s.toFixed(1).replace('.', ',')} mp</p><p style="font-weight:800;margin:8px auto">${ok ? 'Hibátlan! Így állnál a döntőben:' : `${D.bad} hiba. A listára csak a hibátlan megoldás kerül fel.`}</p><ol class="ranks">${R.map((x, i) => `<li class="${x[0] === 'Te' ? 'me' : ''}"><span>${i + 1}. ${x[0]}</span><span>${x[1].toFixed(1).replace('.', ',')} mp</span></li>`).join('')}</ol>${ok ? `<form class="dform" id="dform"><input id="dnick" maxlength="30" required placeholder="Beceneved a toplistára" aria-label="Becenév" value="${esc(localStorage.getItem('otpip_nick') || '')}"><button class="btn" type="submit">Felkerülök</button></form>` : ''}<div class="opts"><button class="opt" data-ds>Újra</button><button class="opt" type="button" data-share="donto" data-share-text="${s.toFixed(1).replace('.', ',')} másodperc alatt végigértem az OTP Ingatlanpont Utcadöntőjén${ok ? ', hibátlanul' : ''}. Megvered?">Kihívom a barátaimat</button></div>`; window.__dres = { s, bad: D.bad }; if (window.OTPIP) OTPIP.track('donto', { s: Math.round(s * 10) / 10, bad: D.bad }); stamp('donto', 'Utcadöntő'); D = null; return; }
  db.innerHTML = `<p class="clock" id="dclock">${((performance.now() - D.t) / 1000).toFixed(1).replace('.', ',')}</p><p class="src" style="margin:4px auto 12px">${D.i + 1}/10${D.bad ? ' · hiba: ' + D.bad : ''}</p><div class="plate"><b>${esc(D.l[D.i][0])}</b></div><div class="opts"><button class="opt" data-da="1">Létezik</button><button class="opt" data-da="0">Kitalált</button></div>`; };
const dIdle = () => { if (!D) db.innerHTML = '<p class="clock">19:00</p><p style="font-weight:800;margin:8px auto 0">Április 20., kedd este. Mindenki egyszerre indul.</p><div class="opts"><button class="opt" data-ds>Kipróbálom</button></div>'; };
db.addEventListener('submit', async e => { if (e.target.id !== 'dform' || !window.OTPIP || !window.__dres) return; e.preventDefault(); const nick = q('dnick').value.trim().slice(0, 30); if (!nick) return; localStorage.setItem('otpip_nick', nick); const btn = e.target.querySelector('button'); btn.disabled = true; btn.textContent = 'Küldöm…';
  try { const r = await OTPIP.rpc('submit_donto', { p_player: OTPIP.player, p_nickname: nick, p_seconds: Math.round(window.__dres.s * 100) / 100, p_errors: window.__dres.bad }); const top = await OTPIP.rpc('donto_top', { p_player: OTPIP.player, p_limit: 10 });
    const ol = db.querySelector('.ranks'); if (ol && top) ol.innerHTML = `<li class="real"><span>Valódi toplista</span><span>${r && r.rank ? 'Te: ' + r.rank + '. hely' : ''}</span></li>` + top.map(x => `<li class="${x.is_me ? 'me' : ''}"><span>${x.pos}. ${esc(x.nickname)}</span><span>${Number(x.seconds).toFixed(1).replace('.', ',')} mp</span></li>`).join('');
    e.target.remove(); OTPIP.toast(r && r.rank ? `Felkerültél: ${r.rank}. hely a valódi toplistán.` : 'Elmentettük az idődet.'); OTPIP.micro('donto', 'Milyen volt az Utcadöntő?');
  } catch (err) { btn.disabled = false; btn.textContent = 'Felkerülök'; OTPIP.toast(err.message === 'rate_limited' ? 'Ebben az órában már sokszor beküldtél eredményt.' : 'Nem sikerült menteni, próbáld újra.', { type: 'error' }); } });
db.addEventListener('click', e => { const t = e.target.dataset; if ('ds' in t) dStart(); else if (t.da !== undefined && D) { if ((t.da === '1') !== D.l[D.i][1]) D.bad++; D.i++; dAsk(); } });
dIdle();
q('roll').addEventListener('click', () => setTimeout(() => stamp('alom', 'Álomcím'), 1100));

// ---------- pecsétek ----------
const mineSt = () => who === 'te' ? Object.keys(st.stamps).filter(k => k === 'qr' || K.megallok.some(m => m.k === k)).filter(k => st.stamps[k] <= today()) : K.jatekosok[who].e.filter(e => e.s && e.d <= today()).map(e => e.s);
const open = k => { if (k === 'qr') return phase().k === 'live'; const m = K.megallok.find(x => x.k === k); return m && m.d <= today() && phase().k === 'live'; };
const cnt = s => { const r = s.filter(k => k !== 'qr' && k !== 'donto').length; return Math.min(9, r + (s.includes('qr') ? 1 : 0)) + (s.includes('donto') ? 1 : 0); };
const stamp = (k, label) => { if (who !== 'te') { who = 'te'; q('swho').value = 'te'; toast('Mostantól te játszol.'); }
  if (st.stamps[k]) return; const m = K.megallok.find(x => x.k === k);
  if (!open(k)) { if (phase().k === 'live' && m) toast(`Ez a megálló ${rov(m.d)} nyílik. A lenti vonalon előreugorhatsz.`); render(); return; }
  const n0 = cnt(mineSt()); if (k === 'donto' && n0 < 9) { toast(`A döntőhöz kilenc pecsét kell, most ${n0} van. Kipróbálni így is lehet.`); return; }
  st.stamps[k] = today(); const n = cnt(mineSt()); if (n >= 5 && !st.kod && K.keretek.some(d => d <= today())) st.kod = today(); save(); bell(); try { navigator.vibrate && navigator.vibrate(80); } catch (e) {}
  dispatchEvent(new CustomEvent('otpip:stamp', { detail: { k, day: today(), n } }));
  toast(n0 < 5 && n >= 5 ? (st.kod ? 'Ötödik pecsét! A kódod bent van az üzenetekben.' : 'Ötödik pecsét! Az első nyereménykeret febr. 16-án nyílik.') : n0 < 9 && n === 9 ? 'Kilenc pecsét: bent vagy az Utcadöntőben!' : `Új pecsét: ${label} (${n}/10)`); render(); };
window.__stamp = stamp; window.__stampCount = () => cnt(mineSt());
addEventListener('quizdone', e => { if (e.detail >= 8) stamp('kviz', 'Valódi vagy kitalált?'); });
const gate = () => document.querySelectorAll('[data-live]').forEach(x => { x.hidden = phase().k !== 'live'; x.style.display = phase().k !== 'live' ? 'none' : ''; });
q('preset').addEventListener('click', () => { st.stamps = {}; st.kod = null; st.pins = []; save(); dispatchEvent(new Event('otpip:reset')); A.drawPins(); render(); toast('Az útlevél kiürítve.'); });
q('annc').addEventListener('click', () => { const s = mineSt(), m = K.megallok.find(x => !s.includes(x.k)) || K.megallok[9]; say(`Következő megálló: ${m.name} Átszállási lehetőség az OTP Ingatlanpont irodáihoz.`); });
q('pass').addEventListener('click', e => { const k = e.target.dataset && e.target.dataset.sim; if (k) stamp(k, (K.megallok.find(m => m.k === k) || { name: 'Jokerpecsét' }).name); });

const drawLine = () => { const s = mineSt(), n = cnt(s), td = today();
  const last = s.filter(k => k !== 'qr').pop(), li = Math.max(0, K.megallok.findIndex(m => m.k === last));
  q('lrail').innerHTML = K.megallok.map((m, i) => `<a class="lstop ${s.includes(m.k) ? 'on' : open(m.k) ? '' : 'lock'}" href="${m.href}"><i>${i + 1}</i>${m.name}</a>`).join('') + tramSvg('', 'ltram' + (n === 10 ? ' full' : '')); q('lrail').querySelector('.ltram').style.setProperty('--q', li / 9);
  q('pass').innerHTML = K.megallok.map((m, i) => { const on = s.includes(m.k), o = open(m.k); return `<div class="stamp ${on ? 'on' : o ? '' : 'lock'}"><b>${i + 1}</b><h3>${m.name}</h3><p>${m.t}</p>${o ? `<a href="${m.href}">${on ? 'Megvan' : 'Leszállok itt'}</a>` : `<a>${td < m.d ? 'Nyílik: ' + rov(m.d) : 'Lezárult'}</a>`}${o && !on && who === 'te' ? `<button class="sbtn" type="button" data-sim="${m.k}">Pecsét szimulálása</button>` : ''}</div>`; }).join('');
  const jk = s.includes('qr'), kod = who === 'te' ? st.kod && st.kod <= td : n >= 5 && K.keretek.some(d => d <= td);
  q('goal').innerHTML = `<div class="${n >= 5 ? 'ok' : ''}"><b>${n >= 5 ? (kod ? 'Megvan a kis nyeremény' : 'Öt pecsét megvan') : `Még ${5 - n} pecsét a kis nyereményig`}</b><p>${n >= 5 && !kod ? 'Az első keret febr. 16-án 10:00-kor nyílik.' : 'Bármelyik öt jó, érkezési sorrendben, amíg a keret tart.'}</p></div><div class="${jk ? 'ok' : ''}"><b>${jk ? 'Joker beváltva' : 'Joker az irodában'}</b><p>Egy hiányzó pecsétet pótol az első kilencből. <a href="#irodak" style="color:inherit">Irodák a térképen</a></p></div><div class="${n >= 9 ? 'ok' : ''}"><b>${n >= 10 ? 'Végigjártad a vonalat!' : n >= 9 ? 'Bent vagy az Utcadöntőben' : `Még ${9 - n} pecsét a döntőig`}</b><p>Április 20., 19:00. A leggyorsabb hibátlan megoldók nyernek.</p></div>`;
  q('pprog').textContent = `${who === 'te' ? '' : K.jatekosok[who].n + ': '}${n}/10 pecsét`;
  const nx = [...K.megallok.filter(m => m.d > td).map(m => [m.d, m.name])][0]; q('cdown').textContent = nx ? `${rov(nx[0])} (${Math.round((T(nx[0]) - T(td)) / DAY)} nap), ${nx[1]}` : 'minden megálló nyitva'; };

// ---------- szimulátor ----------
q('srange').max = MAX; q('sstops').innerHTML = K.ugras.map(u => `<button type="button" data-u="${u[0]}"><i></i><b>${u[1]}</b><span>${rov(u[0])}</span></button>`).join('') + tramSvg('', 'strm');
q('sstops').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) { stop(); set(idx(b.dataset.u)); if (scrollY > innerHeight * .6 && !q('sim').classList.contains('open')) scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); } });
 q('swho').innerHTML = '<option value="te">Te játszol</option>' + Object.entries(K.jatekosok).map(([k, j]) => `<option value="${k}">${j.l}</option>`).join(''); q('swho').value = who;
const pc = s => (idx(s) / MAX * 100).toFixed(2) + '%';
const tl = q('tlx');
tl.innerHTML = `<div class="tlm">${['2026-12-14', '2027-01-01', '2027-02-01', '2027-03-01', '2027-04-01', '2027-05-01'].map((d, i) => `<span style="left:${pc(d)}">${['dec.', 'jan.', 'febr.', 'márc.', 'ápr.', 'máj.'][i]}</span>`).join('')}</div>` + K.savok.map(s => `<div class="tlr"><span>${s.n}</span><div class="tlt">${s.b.map(b => `<i style="left:${pc(b[0])};width:${((idx(b[1]) + 1 - idx(b[0])) / MAX * 100).toFixed(2)}%;background:${s.c}" title="${b[2]}: ${rov(b[0])} – ${rov(b[1])}">${s.p ? '' : b[2]}</i>`).join('')}${s.p === 'megallok' ? Object.entries(K.megallok.reduce((a, m, i) => ((a[m.d] = a[m.d] || []).push(i + 1), a), {})).map(([d, n]) => `<u style="left:${pc(d)};${n.length > 1 ? 'width:30px;border-radius:10px' : ''}" title="${rov(d)}">${n.length > 1 ? n[0] + '–' + n[n.length - 1] : n[0]}</u>`).join('') : ''}${s.p === 'keretek' ? K.keretek.map((d, i) => `<u class="k" style="left:${pc(d)}" title="${i + 1}. keret: ${rov(d)}">${i + 1}</u>`).join('') + `<u class="k" style="left:${pc('2027-04-20')};width:46px;border-radius:10px" title="Utcadöntő">döntő</u>` : ''}</div></div>`).join('') + '<div class="tlc" id="tlc"></div>';
tl.addEventListener('click', e => { const r = tl.querySelector('.tlt').getBoundingClientRect(); if (e.clientX < r.left - 6) return; set(Math.round((e.clientX - r.left) / r.width * MAX)); });
const drawSim = () => { const td = today(), d = new Date(td + 'T12:00:00'), f = phase(), j = K.jatekosok[who];
  q('sdate').innerHTML = `<b>${d.getFullYear()}. ${rov(td)}</b><span>${f.n} · ${NAP[d.getDay()]}</span>`; q('srange').value = day; q('srange').setAttribute('aria-valuetext', rov(td) + ' ' + f.n);
  q('sfaz').innerHTML = `<b>${f.n}.</b> ${f.s}`; q('tlc').style.left = `calc(128px + (100% - 128px) * ${day / MAX})`;
  const reg = j ? j.reg : '2027-01-18';
  let M = K.uzenetek.filter(m => m.d <= td && (!m.r || m.d >= reg)).map(m => ({ d: m.d, cs: m.cs, c: m.c, t: m.t }));
  if (j) M = M.concat(j.e.filter(e => e.m && e.d <= td).map(e => ({ d: e.d, cs: e.m[0], c: e.m[1], t: e.m[2] })));
  else if (st.kod && st.kod <= td) M.push({ d: st.kod, cs: 'E-mail', c: 'Megvan az öt pecséted, itt a kódod!', t: 'Nyereménykód: DEMÓ-1234.' });
  M = M.map((m, i) => [m, i]).sort((a, b) => b[0].d.localeCompare(a[0].d) || b[1] - a[1]).map(x => x[0]);
  q('fone').innerHTML = `<h4>${j ? j.n + ' telefonja' : 'A te telefonod'}</h4>` + (M.map(m => `<div class="nmsg ${idx(m.d) > prev || m.d === td ? 'new' : ''}"><small><span>${m.cs}</span><span>${rov(m.d)}</span></small><b>${m.c}</b><p>${m.t}</p></div>`).join('') || '<p>Még nincs üzenet.</p>');
  const nm = k => k === 'qr' ? 'Jokerpecsét' : K.megallok.find(m => m.k === k).name;
  q('sact').innerHTML = j ? `<h3>${j.l}</h3>` + (j.e.filter(e => e.d <= td && (e.a || e.s)).slice(-6).reverse().map(e => `<div><b>${rov(e.d)}</b> ${e.a || 'Pecsét: ' + nm(e.s)}</div>`).join('') || '<div>Még nem szállt fel.</div>') : '<h3>Te játszol</h3><div>Teljesíts egy megállót, vagy nyomd meg a „Pecsét szimulálása” gombot. A lenti „Kinek a szemével?” listában három mintajátékos útját is végignézheted.</div>'; };
const drawStops = () => { const U = K.ugras.map(u => idx(u[0])), n = U.length; let i = U.filter(x => x <= day).length - 1; if (i < 0) i = 0; const fr = i < n - 1 ? (day - U[i]) / (U[i + 1] - U[i]) : 0; q('sstops').style.setProperty('--p', ((i + Math.max(0, fr) + .5) / n * 100).toFixed(2) + '%'); q('sstops').querySelectorAll('button').forEach((b, k) => { b.classList.toggle('past', k <= i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); };
const render = () => { const b = document.body; b.dataset.phase = phase().k; scene.dataset.season = season(); drawLine(); drawSim(); drawStops(); gate(); };
const set = i => { prev = day; day = Math.max(0, Math.min(MAX, i)); render(); };
const stop = () => { clearInterval(timer); timer = null; q('splay').textContent = 'Lejátszás'; };
q('srange').addEventListener('input', e => { stop(); set(+e.target.value); });
q('swho').addEventListener('change', e => { who = e.target.value; render(); });
const EV = [...new Set([...K.fazisok.map(f => f.d), ...K.uzenetek.map(m => m.d), ...K.megallok.map(m => m.d), '2027-05-07'])].sort();
q('snext').addEventListener('click', () => { stop(); const n = EV.find(d => d > today()); set(n ? idx(n) : 0); });
q('splay').addEventListener('click', () => { if (timer) { stop(); return; } if (day >= MAX) set(0); q('splay').textContent = 'Megállítás'; timer = setInterval(() => { if (day >= MAX) { stop(); return; } set(day + 1); }, 160); });
const tog = o => { const s = q('sim'); s.classList.toggle('open', o); const on = s.classList.contains('open'); q('sopen').textContent = on ? 'Bezárom' : 'Idővonal, üzenetek'; q('sopen').setAttribute('aria-expanded', on); };
q('sopen').addEventListener('click', () => tog()); if (up.has('szimulator')) tog(true);
q('smute').addEventListener('click', () => { mute = !mute; q('smute').textContent = mute ? 'Hang be' : 'Hang ki'; });
q('pform').addEventListener('submit', async e => { e.preventDefault(); const f = q('pform'), [nm, em] = f.querySelectorAll('input[type=text],input[type=email]'), b = f.querySelector('button[type=submit]');
  if (!window.OTPIP) { toast('A mentés most nem érhető el, próbáld újra.'); return; }
  b.disabled = true; b.textContent = 'Mentem…';
  try { const r = await OTPIP.rpc('prereg_signup', { p_player: OTPIP.player, p_first_name: nm.value.trim(), p_email: em.value.trim(), p_terms: true, p_marketing: false, p_source: OTPIP.source });
    bell(); f.innerHTML = `<h3>${r && r.new ? 'Megvan a helyed a villamoson!' : 'Ezzel a címmel már foglaltál helyet.'}</h3><p style="margin:0">Február 2-án 10:00-kor indulunk. ${r && r.total ? `Már ${OTPIP.fmt(r.total)} utas vár a megállóban.` : ''}</p><div class="sharebar"><button class="btn ghost" type="button" data-share="prereg" data-share-text="Helyet foglaltam az OTP Ingatlanpont villamosán! Február 2-án indul az Utcanévjáték. Gyere te is!">Szólok a barátaimnak</button></div>`;
    OTPIP.toast(r && r.new ? 'Elmentettük a helyfoglalásodat.' : 'Ez az e-mail-cím már szerepel a listán.', { type: r && r.new ? 'success' : 'info' }); OTPIP.track('prereg'); OTPIP.micro('prereg', 'Mennyire volt egyszerű a helyfoglalás?');
  } catch (err) { b.disabled = false; b.textContent = 'Kérem a helyem'; OTPIP.toast(/email|check/i.test(err.message) ? 'Ez az e-mail-cím nem tűnik helyesnek.' : 'Nem sikerült menteni. Próbáld újra egy perc múlva.', { type: 'error' }); } });
if (up.has('tiszta')) { q('sim').style.display = 'none'; document.body.style.paddingBottom = 0; }
const qv = up.get('qr') || up.get('nfc'); if (['iroda', 'plakat', 'demo'].includes(qv)) setTimeout(() => stamp('qr', 'Jokerpecsét'), 700);
render();
// közvetlen link egy szakaszra: a fázis beállása után görgetünk oda
if (/^#[\w-]+$/.test(location.hash) && document.querySelector(location.hash)) { const g = () => document.querySelector(location.hash).scrollIntoView({ behavior: 'instant' }); g(); addEventListener('load', () => setTimeout(g, 250)); }
// írható bannerből érkezik: ?utca=...
const ut = (up.get('utca') || '').slice(0, 80).trim(); if (ut) { q('hq').value = ut; setTimeout(() => ride(ut), 600); }
})();
