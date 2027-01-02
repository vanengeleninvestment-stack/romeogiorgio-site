(function () {
  var RG = window.RG || {};
  var store = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  var params = new URLSearchParams(location.search);

  // 1. Taal: eerste bezoek aan de NL-hoofdpagina met een andere browsertaal → doorsturen.
  // snelheid-2312: nieuwe pagina's doen dit al in de head (RG.early); oude pagina's nog hier.
  if (RG.redirect) return;
  var chosen = store('rg-lang');
  // route-0201: bezoekers van Instagram (link in bio) zijn gewone bezoekers; alleen betaalde advertenties tellen als ad.
  var fromAd = params.has('utm_source') && params.get('utm_medium') !== 'social' && !/link_in_bio/.test(params.get('utm_content') || '');
  if (!RG.early && !chosen && !fromAd && RG.lang === 'nl' && location.pathname === '/' && !params.has('stay')) {
    var nav = (navigator.languages || [navigator.language || 'nl']).map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
    var first = nav.find(function (l) { return RG.paths[l]; });
    if (first && first !== 'nl') { location.replace(RG.paths[first] + location.search); return; }
  }
  document.querySelectorAll('.js-lang').forEach(function (sel) {
    sel.addEventListener('change', function () {
      var target = sel.value;
      var lang = Object.keys(RG.paths).find(function (k) { return target.indexOf(RG.paths[k]) === 0 && RG.paths[k] !== '/'; }) || 'nl';
      store('rg-lang', lang);
      location.href = target;
    });
  });

  // 2. Meta-pixel.
  var pixelOn = false;
  function loadPixel() {
    if (!RG.pixel || pixelOn) return;
    pixelOn = true;
    if (RG.pixelEarly) return; // snelheid-2312: pixel + PageView al gestart in de head
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', RG.pixel);
    window.fbq('track', 'PageView');
  }
  function track(ev, data) { if (pixelOn && window.fbq) window.fbq('track', ev, data || {}); }
  // Pixel laadt direct (cookiebanner verwijderd op verzoek van Lars, 17 nov 2026).
  if (RG.pixel) loadPixel();

  // herkenning-1212: wie via een advertentie komt (telefoon, NL), ziet bovenaan dezelfde scène als in de ad.
  (function () {
    if (!fromAd || RG.lang !== 'nl' || !window.matchMedia('(max-width: 899px)').matches) return;
    var bg = document.querySelector('.hero-bg'); if (!bg) return;
    var c = (params.get('utm_content') || '').toLowerCase();
    // 21 dec (snelheid-2312: nieuwe pagina's kiezen al in de head → RG.adHero): ad 45 (dag1-dag14, tellen) en ad 46 (beer-rijmt) eerst; "beer" alleen telt niet, alleen "beer-rijmt".
    var n = RG.adHero || (/(^|\D)45(\D|$)|dag1(\D|$)/.test(c) ? '45' : /(^|\D)46(\D|$)|beer-rijmt/.test(c) ? '46' : /(^|\D)24(\D|$)|kat|hoed/.test(c) ? '24' : /(^|\D)27(\D|$)|muis/.test(c) ? '27' : '');
    if (!n) return; // advertentie zonder eigen scène: gewone bovenkant met het spel
    var kop = { '24': 'Kat… hoed… rijmt dat? 🎵', '45': 'Dag 1: tot 10. Dag 14: tot 1.000.', '46': 'Beer… ? Wat rijmt erop? 🐻', '27': 'Muis… huis… rijmt dat? 🏠' }[n];
    var v = document.createElement('video');
    v.className = 'hero-vid'; v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.poster = '/assets/video/hero/ad-' + n + '.jpg';
    bg.appendChild(v); document.documentElement.classList.add('hero-video');
    if (kop) { var h1 = document.querySelector('.hero h1'); if (h1) h1.textContent = kop; var tl = document.querySelector('.hero .tagline'); if (tl) tl.textContent = 'Klanken, rijmen en tellen oefenen, als spelletje'; }
    // snelheid-2312: de clip pas laden als de pagina (en de pixel) geladen is; tot dan staat de poster.
    var go = function () { v.src = '/assets/video/hero/ad-' + n + '.mp4'; var pl = v.play(); if (pl && pl.catch) pl.catch(function () {}); };
    var started = false, once = function () { if (!started) { started = true; go(); } };
    if (document.readyState === 'complete') setTimeout(once, 0); else { window.addEventListener('load', once); setTimeout(once, 3500); }
  })();

  // clarity-2911: bovenkant per ad. utm_content met appels/pommes/äpfel → appel-kop en -beeld; rijm/reim/rime → rijm-kop.
  (function () {
    var th = RG.themes, c = (params.get('utm_content') || '').toLowerCase();
    if (document.documentElement.classList.contains('hero-video')) return; // herkenning-1212 regelt de kop zelf
    if (!th || !c || !document.querySelector('.hero h1')) return;
    var k = /appel|pomme|apfel|aepfel|apple/.test(c) ? 'appels' : /rijm|reim|rime|rhym|bateau|maison|poisson|gateau|g%c3%a2teau/.test(c) ? 'rijm' : '';
    if (!k || !th[k]) return;
    document.documentElement.classList.add('hero-' + k);
    var h = document.querySelector('.hero h1'), tg = document.querySelector('.hero .tagline');
    h.textContent = th[k].h1; if (tg) tg.textContent = th[k].tagline;
    var img = document.querySelector('.hero-bg img'), src = '/assets/img/hero-' + (k === 'rijm' ? 'klanken' : 'appels') + '.webp';
    if (img) { img.srcset = ''; img.src = src; img.style.objectPosition = '60% 40%'; document.querySelectorAll('.hero-bg source').forEach(function (s) { s.srcset = src; }); }
  })();

  // 3. App Store-links: campagne meegeven (ct, max 40 tekens) zodat App Store Connect
  //    downloads, proeven en opbrengst per advertentie toont. Advertentienaam (utm_content,
  //    bv. "RG | 24 rijmt-dat | 9x16 | boost") wordt "24-rijmt-dat-9x16-boost".
  var slug = function (x) { return String(x).replace(/^RG\s*\|\s*/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); };
  var camp = params.get('utm_content') || params.get('utm_campaign') || params.get('utm_source') || '';
  if (camp && slug(camp)) store('rg-ct', slug(camp));
  var ct = store('rg-ct') || 'website';
  if (RG.appStoreId) {
    document.querySelectorAll('.js-store').forEach(function (a) {
      var u = 'https://apps.apple.com/app/id' + RG.appStoreId + '?mt=8&ct=' + encodeURIComponent(ct) + (RG.pt ? '&pt=' + encodeURIComponent(RG.pt) : '');
      a.href = u;
    });
  }
  document.querySelectorAll('.js-store').forEach(function (a) {
    a.addEventListener('click', function () { track('Lead', { content_name: 'appstore', content_category: a.dataset.where || '' }); });
  });

  // 3b. Android: de app is alleen voor iPhone/iPad → wachtlijst in plaats van App Store-knop.
  var isAndroid = /Android/i.test(navigator.userAgent);
  var tpl = document.getElementById('android-tpl');
  if (isAndroid && tpl) {
    document.documentElement.classList.add('is-android');
    var first = null;
    document.querySelectorAll('main .cta-wrap').forEach(function (w, i) {
      var f = tpl.content.firstElementChild.cloneNode(true);
      f.querySelectorAll('[id]').forEach(function (el) { el.id += '-' + i; });
      f.querySelector('label').setAttribute('for', 'mail-android-' + i);
      if (!first) { f.id = 'android'; first = f; }
      w.replaceWith(f);
    });
    document.querySelectorAll('a.js-store').forEach(function (a) {
      a.classList.remove('js-store'); a.href = first ? '#android' : (RG.paths[RG.lang] || '/') + '#android';
      if (a.closest('.sticky')) a.textContent = tpl.content.querySelector('.soon-label').textContent;
    });
  }

  // 4. Binnenkort-formulier.
  document.querySelectorAll('form.soon').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var mail = f.querySelector('input[type=email]').value.trim();
      if (!mail) return;
      if (f.dataset.where === 'android') { if (pixelOn && window.fbq) window.fbq('trackCustom', 'AndroidWaitlist'); }
      else track('Lead', { content_name: 'waitlist', content_category: f.dataset.where || '' });
      var done = function () { f.classList.add('done'); f.querySelector('.soon-thanks').hidden = false; };
      var rg = window.RG || {};
      if (rg.sb && rg.sb.url) {
        var bron = ((f.dataset.where || '') + (ct ? '|' + ct : '')).slice(0, 40);
        fetch(rg.sb.url + '/rest/v1/rg_aanmeldingen', {
          method: 'POST',
          headers: { apikey: rg.sb.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify({ email: mail, lang: rg.lang || 'nl', bron: bron })
        }).then(done, done);
      } else if (f.getAttribute('action')) {
        var body = new FormData(f);
        body.append('campaign', ct);
        fetch(f.getAttribute('action'), { method: 'POST', body: body, headers: { Accept: 'application/json' } }).then(done, done);
      } else {
        location.href = 'mailto:' + f.dataset.mail + '?subject=' + encodeURIComponent(f.dataset.subject) + '&body=' + encodeURIComponent(mail);
        done();
      }
    });
  });

  // 5. Video's pas laden als ze in beeld komen.
  var vids = document.querySelectorAll('video[data-src]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          if (!v.src) { if (v.dataset.poster) v.poster = v.dataset.poster; v.src = v.dataset.src; }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (v.src) v.pause();
      });
    }, { rootMargin: '120px' });
    vids.forEach(function (v) { io.observe(v); });

    // 6. Vaste knop onderaan na de hero; ViewContent bij de prijzen.
    var sticky = document.querySelector('.sticky');
    var hero = document.querySelector('.hero');
    var end = document.querySelector('.end');
    if (sticky && hero) {
      sticky.hidden = false;
      var heroGone = false, endIn = false, ctaIn = new Set();
      var upd = function () { sticky.classList.toggle('show', heroGone && !endIn && ctaIn.size === 0); };
      new IntersectionObserver(function (e) { heroGone = !e[0].isIntersecting; upd(); }).observe(hero);
      if (end) new IntersectionObserver(function (e) { endIn = e[0].isIntersecting; upd(); }).observe(end);
      var co = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) ctaIn.add(e.target); else ctaIn.delete(e.target); }); upd(); });
      document.querySelectorAll('main .cta-wrap, main form.soon').forEach(function (el) { co.observe(el); });
    }
    var prices = document.getElementById('prijzen');
    if (prices) {
      var seen = false;
      new IntersectionObserver(function (e) { if (e[0].isIntersecting && !seen) { seen = true; track('ViewContent', { content_name: 'prices' }); } }, { threshold: .3 }).observe(prices);
    }
  } else {
    vids.forEach(function (v) { v.src = v.dataset.src; });
  }
})();

// Demo-spel pas laden na een tik (scheelt laadtijd, en geluid mag pas na een tik).
document.querySelectorAll('.demo-start').forEach(function (b) {
  b.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = b.dataset.src; f.title = b.querySelector('.demo-title').textContent;
    f.setAttribute('allow', 'autoplay');
    (b.closest('.demo-choice') || b).replaceWith(f);
    if (window.fbq) window.fbq('trackCustom', 'DemoStart', { game: b.dataset.game || '' });
  });
});

// Cadeaukaart live bijwerken + printen.
(function () {
  var card = document.getElementById('giftcard');
  if (!card) return;
  var $ = function (id) { return document.getElementById(id); };
  function upd() {
    var n = $('g-name').value.trim(), f = $('g-from').value.trim(), m = $('g-msg').value.trim();
    $('gc-name').textContent = (n || card.dataset.kid) + '!';
    $('gc-msg').textContent = m;
    $('gc-from').textContent = f;
    $('gc-from-wrap').hidden = !f;
  }
  ['g-name', 'g-from', 'g-msg'].forEach(function (id) { $(id).addEventListener('input', upd); });
  var q = new URLSearchParams(location.search);
  if (q.get('naam')) $('g-name').value = q.get('naam').slice(0, 24);
  if (q.get('van')) $('g-from').value = q.get('van').slice(0, 40);
  if (q.get('tekst')) $('g-msg').value = q.get('tekst').slice(0, 140);
  upd();
  document.querySelector('.js-print').addEventListener('click', function () { if (window.fbq) window.fbq('trackCustom', 'GiftCardPrint'); window.print(); });
})();

// Kleurplaat-downloads meten.
document.querySelectorAll('.js-kp').forEach(function (a) {
  a.addEventListener('click', function () { if (window.fbq) window.fbq('trackCustom', 'ColouringDownload', { page: a.dataset.kp }); });
});
