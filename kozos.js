/* OTP Ingatlanpont Utcanévjáték – közös réteg minden oldalra
   Supabase (RPC), OTP DDS toaster, sütibeállítás, visszajelzés, megosztás, élő számok.
   Betöltés: <script src="kozos.js?v=1" defer></script> + <link rel="stylesheet" href="brand/brand2026.css?v=1"> */
(() => {
  'use strict';
  const SB_URL = 'https://wqvnqeylkozokznuqvjx.supabase.co';
  const SB_KEY = 'sb_publishable_pMddRW076hgUGjpqVaiVVw_CzySDTI2';
  const CONSENT_V = '2026-12';
  const SITE = 'https://otpip.douplademo.com/';

  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const up = new URLSearchParams(location.search);
  const page = location.pathname.replace(/^\//, '') || 'index.html';

  // ---------- játékos-azonosító ----------
  let player = ls.get('otpip_player', null);
  if (!player || !/^[0-9a-f-]{36}$/.test(player)) {
    player = (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16)));
    ls.set('otpip_player', player);
  }
  const short = player.slice(0, 8);
  const source = (() => {
    const s = up.get('utm_source'), r = up.get('ref');
    if (r && r !== short) return ('ref:' + r + (s ? ':' + s : '')).slice(0, 60);
    if (s) return [s, up.get('utm_medium'), up.get('utm_campaign')].filter(Boolean).join('/').slice(0, 60);
    if (up.get('qr') || up.get('nfc')) return 'qr:' + (up.get('qr') || up.get('nfc'));
    return document.referrer ? 'web:' + new URL(document.referrer).hostname : 'direct';
  })();

  // ---------- Supabase RPC ----------
  const rpc = async (fn, args = {}) => {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
      keepalive: true
    });
    const txt = await r.text();
    let data = null; try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
    if (!r.ok) { const err = new Error((data && data.message) || 'Hálózati hiba'); err.code = data && data.code; throw err; }
    return data;
  };
  const quiet = p => p.catch(e => { console.warn('[otpip]', e.message); return null; });

  // ---------- sütik / hozzájárulás ----------
  let consent = ls.get('otpip_consent', null);
  if (consent && consent.v !== CONSENT_V) consent = null;
  const canTrack = () => !!(consent && consent.a);
  const track = (name, props = {}) => { if (canTrack()) quiet(rpc('track', { p_player: player, p_name: name, p_page: page, p_props: props })); };

  // ---------- DDS toaster ----------
  let stack;
  const ensureStack = () => { if (!stack) { stack = el('<div class="dds-toasts" role="region" aria-label="Értesítések" aria-live="polite"></div>'); document.body.appendChild(stack); } return stack; };
  const ICON = {
    success: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    error: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M12 6.5v7M12 17.2v.3" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M12 10.5v7M12 6.8v.3" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
    stamp: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M8 15h8M9.5 15l1-6h3l1 6M10 9a2 2 0 1 1 4 0" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const toast = (msg, o = {}) => {
    const type = o.type || 'success';
    const t = el(`<div class="dds-toast t-${type}" role="${type === 'error' ? 'alert' : 'status'}"><span class="dds-t-ic">${ICON[type] || ICON.info}</span><div class="dds-t-tx">${o.html ? msg : esc(msg)}${o.action ? ` <button type="button" class="dds-t-lnk">${esc(o.action.label)}</button>` : ''}</div><button type="button" class="dds-x" aria-label="Értesítés bezárása">×</button></div>`);
    const close = () => { t.classList.add('is-out'); setTimeout(() => t.remove(), 260); };
    t.querySelector('.dds-x').addEventListener('click', close);
    if (o.action) t.querySelector('.dds-t-lnk').addEventListener('click', () => { close(); o.action.run(); });
    const s = ensureStack(); s.appendChild(t); while (s.children.length > 3) s.firstElementChild.remove();
    requestAnimationFrame(() => t.classList.add('is-in'));
    let h = setTimeout(close, o.timeout || 5000);
    t.addEventListener('mouseenter', () => clearTimeout(h));
    t.addEventListener('mouseleave', () => { h = setTimeout(close, 2500); });
    return t;
  };
  // A régi alsó #toast elem tartalmát DDS toasterként mutatjuk
  const mirrorOld = () => {
    const old = document.getElementById('toast'); if (!old) return;
    old.classList.add('dds-hidden');
    new MutationObserver(() => {
      if (old.classList.contains('show') && old.textContent.trim()) {
        const txt = old.textContent.trim();
        const isStamp = /pecsét/i.test(txt) && !/kell|nyílik/i.test(txt);
        const isWarn = /kell|nyílik|Nem kaptunk|nem tudja/i.test(txt);
        if (mirrorOld.last === txt && Date.now() - mirrorOld.t < 800) return;
        mirrorOld.last = txt; mirrorOld.t = Date.now();
        toast(txt, isStamp ? { type: 'stamp', action: { label: 'Megosztom', run: () => share.open({ what: 'pecset' }) } } : { type: isWarn ? 'info' : 'success' });
      }
    }).observe(old, { attributes: true, childList: true, characterData: true, subtree: true });
  };

  // ---------- modal (DDS: háttér elsötétül, ESC/X/kattintás kívül zár, görgetés tiltva) ----------
  const modal = (html, o = {}) => {
    const m = el(`<div class="dds-modal" role="dialog" aria-modal="true" aria-label="${esc(o.label || '')}"><div class="box ${o.cls || ''}"><button type="button" class="dds-close" aria-label="Bezárás">×</button>${html}</div></div>`);
    const prev = document.activeElement;
    const close = () => { m.classList.remove('is-in'); document.documentElement.classList.remove('dds-lock'); setTimeout(() => m.remove(), 200); document.removeEventListener('keydown', key); prev && prev.focus && prev.focus(); o.onClose && o.onClose(); };
    const key = e => { if (e.key === 'Escape' && !o.sticky) close(); };
    m.addEventListener('click', e => { if (e.target === m && !o.sticky) close(); });
    m.querySelector('.dds-close').addEventListener('click', close);
    if (o.sticky) m.querySelector('.dds-close').hidden = true;
    document.addEventListener('keydown', key);
    document.body.appendChild(m); document.documentElement.classList.add('dds-lock');
    requestAnimationFrame(() => { m.classList.add('is-in'); const f = m.querySelector('[autofocus],button:not(.dds-close),input,textarea'); f && f.focus(); });
    m.close = close; return m;
  };

  // ---------- sütibanner ----------
  const saveConsent = (a, mk) => {
    consent = { v: CONSENT_V, a: !!a, m: !!mk, t: new Date().toISOString() };
    ls.set('otpip_consent', consent);
    quiet(rpc('save_consent', { p_player: player, p_analytics: consent.a, p_marketing: consent.m, p_version: CONSENT_V }));
    document.querySelector('.dds-cookie')?.remove();
    toast('Elmentettük a sütibeállításaidat.', { timeout: 3500 });
    if (consent.a) track('pageview', { src: source });
  };
  const cookieSettings = () => {
    const c = consent || { a: false, m: false };
    const m = modal(`<h2 class="mh">Sütibeállítások</h2>
      <p>A játék a böngésződben tárolja a pecséteket, és egy véletlen azonosítóval menti őket az adatbázisba. Hirdetési sütit nem használunk.</p>
      <div class="ck-row"><div><b>Szükséges</b><p>Pecsétek, beállítások, a játékazonosító. Nélkülük nem működik a játék.</p></div><span class="sw on lock" aria-label="Mindig bekapcsolva"></span></div>
      <label class="ck-row"><div><b>Statisztika</b><p>Melyik megálló, melyik megosztás működik. Névtelen, csak összesítve nézzük.</p></div><input type="checkbox" class="sw-in" id="ck-a" ${c.a ? 'checked' : ''}><span class="sw" aria-hidden="true"></span></label>
      <label class="ck-row"><div><b>Marketing</b><p>Ha bekapcsolod, a megosztásaidat a hirdetések mérésére is felhasználhatjuk. A demóban nincs hirdetési kód.</p></div><input type="checkbox" class="sw-in" id="ck-m" ${c.m ? 'checked' : ''}><span class="sw" aria-hidden="true"></span></label>
      <div class="dds-btns"><button class="dds-btn" type="button" id="ck-save">Mentem a beállításokat</button><button class="dds-btn ghost" type="button" id="ck-all">Mindet elfogadom</button></div>
      <p class="small"><a href="adatkezeles.html">Adatkezelési és sütitájékoztató</a></p>`, { label: 'Sütibeállítások', cls: 'narrow' });
    m.querySelector('#ck-save').addEventListener('click', () => { saveConsent(m.querySelector('#ck-a').checked, m.querySelector('#ck-m').checked); m.close(); });
    m.querySelector('#ck-all').addEventListener('click', () => { saveConsent(true, true); m.close(); });
  };
  const cookieBanner = () => {
    if (consent || up.has('tiszta') || up.has('nosuti')) return;
    const b = el(`<section class="dds-cookie" aria-label="Sütik"><div class="dds-ck-in"><div><b>Sütik a villamoson</b><p>A pecsétjeidet a böngésződ jegyzi meg. Ha engeded, névtelen statisztikát is gyűjtünk arról, melyik megálló tetszik. <a href="adatkezeles.html">Részletek</a></p></div>
      <div class="dds-btns"><button class="dds-btn" type="button" data-c="all">Elfogadom</button><button class="dds-btn ghost" type="button" data-c="min">Csak a szükségeset</button><button class="dds-link" type="button" data-c="set">Beállítások</button></div></div></section>`);
    b.addEventListener('click', e => { const c = e.target.dataset.c; if (c === 'all') saveConsent(true, true); else if (c === 'min') saveConsent(false, false); else if (c === 'set') cookieSettings(); });
    document.body.appendChild(b); requestAnimationFrame(() => b.classList.add('is-in'));
  };

  // ---------- megosztás ----------
  const NETS = [
    ['facebook', 'Facebook', u => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(u)}`],
    ['messenger', 'Messenger', u => `fb-messenger://share/?link=${encodeURIComponent(u)}`, true],
    ['whatsapp', 'WhatsApp', (u, t) => `https://wa.me/?text=${encodeURIComponent(t + ' ' + u)}`],
    ['viber', 'Viber', (u, t) => `viber://forward?text=${encodeURIComponent(t + ' ' + u)}`, true],
    ['linkedin', 'LinkedIn', u => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}`],
    ['x', 'X', (u, t) => `https://x.com/intent/post?text=${encodeURIComponent(t)}&url=${encodeURIComponent(u)}`],
    ['email', 'E-mail', (u, t) => `mailto:?subject=${encodeURIComponent('Otthon vagyunk az utcádban.')}&body=${encodeURIComponent(t + '\n\n' + u)}`]
  ];
  const NET_ICON = {
    facebook: '<path d="M14 8h2.5V5H14c-2.2 0-3.5 1.5-3.5 3.7V10H8v3h2.5v7h3v-7H16l.5-3h-3V8.9c0-.6.3-.9.5-.9z"/>',
    messenger: '<path d="M12 4C7.6 4 4 7.3 4 11.5c0 2.3 1.1 4.4 3 5.8V20l2.7-1.5c.7.2 1.5.3 2.3.3 4.4 0 8-3.3 8-7.3S16.4 4 12 4zm.8 9.8l-2-2.2-4 2.2 4.4-4.7 2.1 2.2 3.9-2.2-4.4 4.7z"/>',
    whatsapp: '<path d="M12 4a8 8 0 0 0-6.9 12l-1 3.9 4-1A8 8 0 1 0 12 4zm4.6 11.3c-.2.6-1.1 1.1-1.6 1.2-.4 0-.9.1-2.9-.7-2.4-1-3.9-3.4-4-3.6-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.3.5-.3.6-.3h.5c.1 0 .3 0 .5.4l.7 1.7c.1.1.1.3 0 .4l-.3.5-.3.3c-.1.1-.2.3-.1.5.1.2.6 1 1.3 1.6.9.8 1.6 1 1.8 1.1.2.1.4.1.5-.1l.7-.8c.2-.2.3-.2.5-.1l1.6.8c.2.1.4.2.4.3.1.1.1.6-.1 1.3z"/>',
    viber: '<path d="M11.9 3.5c-2.6 0-6.9.5-7.6 5-.3 2-.3 4.2.4 6.1.4 1.2 1.3 2.2 2.5 2.7v2.7c0 .4.4.5.7.3l2.4-2.5c.6.1 1.2.1 1.7.1 2.6 0 6.9-.5 7.6-5 .3-1.9.3-4.1-.3-5.9-.9-2.8-3.8-3.5-7.4-3.5zm3.6 11.3c-.4.5-1 .6-1.5.4-2.6-1-4.6-3-5.6-5.6-.2-.5 0-1.1.4-1.5l.7-.6c.3-.3.8-.3 1.1 0l1 1.3c.3.3.2.8-.1 1.1l-.4.3c.5 1.2 1.4 2.1 2.6 2.6l.3-.4c.3-.3.8-.4 1.1-.1l1.3 1c.3.3.3.8 0 1.1z"/>',
    linkedin: '<path d="M6.5 9.5h2.8V19H6.5zM7.9 5a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2zM11 9.5h2.7v1.3c.4-.7 1.3-1.5 2.8-1.5 3 0 3.5 1.9 3.5 4.4V19h-2.8v-4.7c0-1.1 0-2.6-1.6-2.6s-1.8 1.2-1.8 2.5V19H11z"/>',
    x: '<path d="M16.8 5h2.6l-5.7 6.5L20.4 19h-5.2l-4-5.3L6.6 19H4l6.1-7L3.7 5H9l3.6 4.8zm-.9 12.5h1.4L8.2 6.4H6.7z"/>',
    email: '<path d="M4 6.5h16v11H4zm1.6 1.4 6.4 4.8 6.4-4.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    link: '<path d="M10.6 13.4a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1M13.4 10.6a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'
  };
  const shareUrl = (net, o = {}) => {
    const u = new URL(o.url || SITE);
    u.searchParams.set('ref', short);
    u.searchParams.set('utm_source', net);
    u.searchParams.set('utm_medium', 'share');
    u.searchParams.set('utm_campaign', 'utcanevjatek');
    if (o.what) u.searchParams.set('utm_content', o.what);
    return u.toString();
  };
  const defaultText = what => {
    let n = 0; try { n = window.__stampCount ? window.__stampCount() : 0; } catch (e) {}
    if (what === 'pecset' && n) return `Már ${n}/10 pecsétem van az OTP Ingatlanpont Utcanévjátékban. Te melyik utcában laksz?`;
    return 'Otthon vagyunk az utcádban. Te melyik utcában laksz? Próbáld ki az OTP Ingatlanpont Utcanévjátékát!';
  };
  const share = {
    async native(o = {}) {
      const text = o.text || defaultText(o.what), url = shareUrl('native', o);
      if (navigator.share) {
        try { await navigator.share({ title: 'OTP Ingatlanpont Utcanévjáték', text, url }); track('share', { net: 'native', what: o.what || 'oldal' }); return true; }
        catch (e) { if (e.name === 'AbortError') return true; }
      }
      return false;
    },
    async open(o = {}) {
      if (o.preferNative !== false && matchMedia('(pointer:coarse)').matches && await share.native(o)) return;
      const text = o.text || defaultText(o.what);
      const mobile = matchMedia('(pointer:coarse)').matches;
      const m = modal(`<h2 class="mh">${esc(o.title || 'Megosztom')}</h2><p class="share-txt">${esc(text)}</p>
        <div class="share-grid">${NETS.filter(n => !n[3] || mobile).map(([k, l]) => `<button type="button" class="share-b ${k}" data-net="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${NET_ICON[k]}</svg><span>${l}</span></button>`).join('')}
        <button type="button" class="share-b link" data-net="copy"><svg viewBox="0 0 24 24" aria-hidden="true">${NET_ICON.link}</svg><span>Link másolása</span></button></div>
        ${navigator.share && !mobile ? '<p class="small"><button type="button" class="dds-link" data-net="native">Más alkalmazással…</button></p>' : ''}`, { label: 'Megosztás', cls: 'narrow' });
      m.addEventListener('click', async e => {
        const b = e.target.closest('[data-net]'); if (!b) return; const net = b.dataset.net;
        if (net === 'copy') {
          const u = shareUrl('link', o);
          try { await navigator.clipboard.writeText(u); } catch (err) { const i = el(`<input value="${esc(u)}">`); document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); }
          track('share', { net: 'link', what: o.what || 'oldal' }); m.close(); toast('A link a vágólapon van.', { type: 'success' }); return;
        }
        if (net === 'native') { m.close(); share.native(o); return; }
        const n = NETS.find(x => x[0] === net); const href = n[2](shareUrl(net, o), text);
        track('share', { net, what: o.what || 'oldal' });
        if (/^https:/.test(href)) window.open(href, '_blank', 'noopener,width=620,height=560'); else location.href = href;
        m.close(); toast(`Köszönjük, hogy továbbadod! (${n[1]})`, { timeout: 3000 });
      });
    }
  };

  // ---------- visszajelzés ----------
  const FACES = ['Nagyon rossz', 'Rossz', 'Közepes', 'Jó', 'Nagyon jó'];
  const faceSvg = i => {
    const mouth = ['M8 16.5q4-3.5 8 0', 'M8.5 16q3.5-2 7 0', 'M8.5 15.5h7', 'M8.5 15q3.5 2 7 0', 'M8 14.5q4 4 8 0'][i];
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="10" r="1.2" fill="currentColor"/><circle cx="15" cy="10" r="1.2" fill="currentColor"/><path d="${mouth}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  };
  const currentSection = () => {
    const ss = [...document.querySelectorAll('section[id], section h2, main h2')];
    let best = ''; let bd = 1e9;
    ss.forEach(s => { const r = s.getBoundingClientRect(); const d = Math.abs(r.top - innerHeight * .3); if (r.height && d < bd && getComputedStyle(s).display !== 'none') { bd = d; const h = s.matches('h2') ? s : s.querySelector('h2'); best = (h ? h.textContent : s.id || '').trim(); } });
    return (best || location.hash.slice(1) || '').slice(0, 80);
  };
  const feedback = (o = {}) => {
    const sec = o.section || currentSection();
    let rating = o.rating || null, kind = o.kind || 'oldal';
    const m = modal(`<h2 class="mh">${esc(o.title || 'Mit szólsz hozzá?')}</h2>
      <p class="small">${sec ? 'Erről a részről: <b>' + esc(sec) + '</b>' : 'Erről az oldalról'}</p>
      <div class="faces" role="radiogroup" aria-label="Értékelés">${FACES.map((f, i) => `<button type="button" role="radio" aria-checked="${rating === i + 1}" data-r="${i + 1}" title="${f}">${faceSvg(i)}<span>${f}</span></button>`).join('')}</div>
      <div class="kinds" role="radiogroup" aria-label="Típus">${[['oldal', 'Vélemény'], ['otlet', 'Ötlet'], ['hiba', 'Hibát találtam']].map(([k, l]) => `<button type="button" class="chip" aria-pressed="${k === kind}" data-k="${k}">${l}</button>`).join('')}</div>
      <label class="dds-field"><span>Megjegyzés (nem kötelező)</span><textarea id="fb-c" rows="4" maxlength="2000" placeholder="Mi tetszett, mi hiányzik, mi nem működött?"></textarea></label>
      <p class="small">Ne írj bele személyes adatot. A visszajelzést a játékazonosítóddal együtt mentjük.</p>
      <div class="dds-btns"><button class="dds-btn" type="button" id="fb-send" disabled>Elküldöm</button></div>`, { label: 'Visszajelzés', cls: 'narrow' });
    const send = m.querySelector('#fb-send'), ta = m.querySelector('#fb-c');
    const upd = () => { send.disabled = !rating && !ta.value.trim(); };
    m.querySelector('.faces').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; rating = +b.dataset.r; m.querySelectorAll('.faces [data-r]').forEach(x => x.setAttribute('aria-checked', x === b)); upd(); });
    m.querySelector('.kinds').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; kind = b.dataset.k; m.querySelectorAll('.kinds [data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    ta.addEventListener('input', upd); upd();
    send.addEventListener('click', async () => {
      send.disabled = true; send.textContent = 'Küldöm…';
      try {
        await rpc('send_feedback', { p_player: player, p_page: page + location.search.slice(0, 120), p_section: sec, p_kind: kind, p_rating: rating, p_comment: ta.value.trim(), p_viewport: `${innerWidth}x${innerHeight}` });
        m.close(); toast('Köszönjük! Megkaptuk a visszajelzésedet.');
      } catch (e) {
        send.disabled = false; send.textContent = 'Újrapróbálom';
        toast(e.message === 'rate_limited' ? 'Most sok visszajelzés jött tőled, pár perc múlva küldd újra.' : 'Nem sikerült elküldeni. Próbáld újra egy perc múlva.', { type: 'error' });
      }
    });
  };
  // mikro-kérdés egy-egy élmény után, legfeljebb egyszer kulcsonként
  const micro = (key, question) => {
    const done = ls.get('otpip_micro', {}); if (done[key] || up.has('tiszta')) return;
    done[key] = 1; ls.set('otpip_micro', done);
    setTimeout(() => {
      const p = el(`<aside class="dds-micro" role="dialog" aria-label="Gyors kérdés"><button type="button" class="dds-x" aria-label="Bezárás">×</button><b>${esc(question)}</b><div class="faces sm">${FACES.map((f, i) => `<button type="button" data-r="${i + 1}" title="${f}" aria-label="${f}">${faceSvg(i)}</button>`).join('')}</div></aside>`);
      const close = () => { p.classList.remove('is-in'); setTimeout(() => p.remove(), 250); };
      p.querySelector('.dds-x').addEventListener('click', close);
      p.addEventListener('click', async e => {
        const b = e.target.closest('[data-r]'); if (!b) return; const r = +b.dataset.r;
        p.innerHTML = `<b>Köszönjük!</b><p class="small">${r <= 3 ? '<button type="button" class="dds-link" data-more>Elmondod, mi hiányzott?</button>' : 'Örülünk, hogy tetszik.'}</p>`;
        p.querySelector('[data-more]')?.addEventListener('click', () => { close(); feedback({ rating: r, kind: 'mikro', section: key, title: 'Mi hiányzott?' }); });
        quiet(rpc('send_feedback', { p_player: player, p_page: page, p_section: key, p_kind: 'mikro', p_rating: r, p_comment: null, p_viewport: `${innerWidth}x${innerHeight}` }));
        setTimeout(close, 4500);
      });
      document.body.appendChild(p); requestAnimationFrame(() => p.classList.add('is-in'));
      setTimeout(() => { if (document.body.contains(p) && p.querySelector('[data-r]')) close(); }, 20000);
    }, 1800);
  };

  // ---------- élő számok ----------
  let statsP = null;
  const stats = (fresh) => { if (!statsP || fresh) statsP = quiet(rpc('public_stats')); return statsP; };
  const fmt = n => Number(n || 0).toLocaleString('hu-HU');

  // ---------- játék-események → adatbázis ----------
  addEventListener('otpip:stamp', e => { const d = e.detail || {}; quiet(rpc('record_stamp', { p_player: player, p_stop: d.k, p_day: d.day || null })); track('stamp', { k: d.k, n: d.n }); if (d.n === 5) micro('pecset-5', 'Hogy tetszik eddig a játék?'); });
  addEventListener('otpip:reset', () => quiet(rpc('reset_stamps', { p_player: player })));
  addEventListener('otpip:idea', e => { const n = (e.detail || {}).name; if (n) quiet(rpc('add_street_idea', { p_player: player, p_name: n })); track('idea'); });
  addEventListener('quizdone', e => { track('quiz', { score: e.detail }); micro('kviz', 'Milyen volt a kvíz?'); });

  // ---------- UI csatolás ----------
  const mount = () => {
    mirrorOld();
    // lebegő visszajelzés-fül
    if (!up.has('tiszta') && !document.querySelector('.dds-fb-tab')) {
      const t = el('<button type="button" class="dds-fb-tab" aria-label="Visszajelzés küldése"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg><span>Visszajelzés</span></button>');
      t.addEventListener('click', () => feedback());
      document.body.appendChild(t);
    }
    // [data-share], [data-feedback], [data-cookie] elemek
    document.addEventListener('click', e => {
      const s = e.target.closest('[data-share]'); if (s) { e.preventDefault(); share.open({ what: s.dataset.share || 'oldal', text: s.dataset.shareText || undefined }); return; }
      const f = e.target.closest('[data-feedback]'); if (f) { e.preventDefault(); feedback({ section: f.dataset.feedback || undefined }); return; }
      const c = e.target.closest('[data-cookie]'); if (c) { e.preventDefault(); cookieSettings(); }
    });
    // élő számlálók: <span data-stat="preregs"></span>
    const nodes = document.querySelectorAll('[data-stat]');
    if (nodes.length) stats().then(s => { if (!s) return; nodes.forEach(n => { const v = n.dataset.stat.split('.').reduce((a, k) => a && a[k], s); if (v != null && (typeof v !== 'number' || v >= (+n.dataset.min || 0))) { n.textContent = typeof v === 'number' ? fmt(v) : v; n.closest('[data-stat-wrap]')?.removeAttribute('hidden'); } }); });
    cookieBanner();
    try { if (consent && consent.a && !sessionStorage.getItem('otpip_pv')) { sessionStorage.setItem('otpip_pv', 1); track('pageview', { src: source }); } } catch (e) {}
  };

  window.OTPIP = { rpc, player, short, source, toast, modal, share, feedback, micro, stats, fmt, track, cookieSettings, esc, canTrack, ls };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
