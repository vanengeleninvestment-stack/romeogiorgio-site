// Kerstactie 2026: aanmelden voor een gratis jaarcode. Pixel: CompleteRegistration (niet Lead; dat is de App Store-klik).
(function () {
  var f = document.querySelector('.kerst-form'); if (!f) return;
  var T = JSON.parse(document.getElementById('kerst-teksten').textContent), sb = window.RG.sb;
  var $ = function (s) { return document.querySelector(s); };
  var knop = f.querySelector('button[type=submit]'), volEl = $('.kerst-vol'), open = {}, bezig = false;
  var bron = new URLSearchParams(location.search).get('utm_content') || '';
  try { if (bron) sessionStorage.setItem('kerst-bron', bron); else bron = sessionStorage.getItem('kerst-bron') || ''; } catch (e) {}
  function rpc(naam, body) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 20000);
    return fetch(sb.url + '/rest/v1/rpc/' + naam, { method: 'POST', signal: c.signal, headers: { apikey: sb.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).finally(function () { clearTimeout(t); });
  }
  function toonVol() {
    var l = f.land.value, vol = !!l && open[l] === false;
    volEl.textContent = vol ? T.vol[l] : ''; volEl.hidden = !vol; knop.disabled = vol || bezig;
    var codes = Object.keys(T.vol);
    if (codes.every(function (k) { return open[k] === false; })) { $('.kerst-aanmelden').hidden = true; $('.kerst-alles').hidden = false; }
  }
  function fout(veld, tekst) {
    var el = f.querySelector('[data-fout="' + veld + '"]'); if (el) el.textContent = tekst || '';
    f.querySelectorAll('[name="' + veld + '"]').forEach(function (i) { if (tekst) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });
  }
  rpc('rg_kerst_open').then(function (o) { open = o || {}; toonVol(); }).catch(function () {}); // lukt dit niet, dan beslist de opslag bij het versturen
  f.addEventListener('change', function (e) { if (e.target.name) fout(e.target.name, ''); if (e.target.name === 'land') toonVol(); });
  f.addEventListener('input', function (e) { if (e.target.name) fout(e.target.name, ''); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (bezig) return;
    var naam = f.naam.value.trim(), mail = f.mail.value.trim(), land = f.land.value, voor = (f.querySelector('[name=voor]:checked') || {}).value;
    var mis = [];
    if (!naam) mis.push('naam');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(mail)) mis.push('mail');
    if (!land) mis.push('land');
    if (!voor) mis.push('voor');
    ['naam', 'mail', 'land', 'voor'].forEach(function (v) { fout(v, mis.indexOf(v) >= 0 ? T.fout[v] : ''); });
    fout('net', '');
    if (mis.length) { f.querySelector('[name="' + mis[0] + '"]').focus(); return; }
    bezig = true; knop.disabled = true; knop.textContent = T.bezig;
    rpc('rg_kerst_meld', { p_voornaam: naam, p_email: mail, p_land: land, p_voor: voor, p_herinnering: f.herinnering.checked, p_taal: window.RG.lang, p_bron: bron.slice(0, 100), p_website: f.website.value }).then(function (uit) {
      if (uit === 'ok') {
        if (window.fbq) window.fbq('track', 'CompleteRegistration', { content_name: 'kerst-2026', country: land });
        $('.kerst-aanmelden').hidden = true; var d = $('.kerst-dank'); d.hidden = false; d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'start' });
        return;
      }
      if (uit === 'vol') { open[land] = false; toonVol(); }
      else if (uit === 'dubbel') { fout('mail', T.fout.dubbel); f.mail.focus(); }
      else fout('net', T.fout.net);
    }).catch(function () { fout('net', T.fout.net); }).finally(function () { bezig = false; knop.textContent = T.stuur; toonVol(); });
  });
})();
