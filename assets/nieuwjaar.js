// Nieuwjaarsactie 2027: knop naar de Apple-inwissellink. Pixel: CompleteRegistration 'nieuwjaar-2027' (ja Lars 1 jan, W7: de kerstsets sturen daarop). Geen Lead: daarop stuurt campagne Vlaanderen.
(function () {
  var a = document.querySelector('.js-inwissel'); if (!a) return;
  var ua = navigator.userAgent, apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (!apple) { a.hidden = true; document.querySelector('.nj-anders').hidden = false; return; }
  // Advertentienaam: site.js heeft hem uit utm_content gehaald en bewaard (zelfde vorm als ct bij de gewone App Store-links).
  var p = new URLSearchParams(location.search), ct = 'nieuwjaar-2027';
  try { if (p.get('utm_content')) ct = localStorage.getItem('rg-ct') || ct; } catch (e) {}
  // Land: eerst uit de advertentielink (?land=BE), anders uit de tijdzone van het toestel.
  var zone = ''; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  var land = (p.get('land') || { 'Europe/Brussels': 'BE', 'Europe/Amsterdam': 'NL', 'Europe/Paris': 'FR' }[zone] || '').toUpperCase().slice(0, 2);
  a.href += '&ct=' + encodeURIComponent(ct) + '&pt=' + encodeURIComponent((window.RG || {}).pt || '');
  var geteld = false; // één keer per bezoek aan de pagina, ook bij dubbel tikken
  a.addEventListener('click', function () {
    if (geteld) return; geteld = true;
    var d = { content_name: 'nieuwjaar-2027', content_category: ct }; if (/^[A-Z]{2}$/.test(land)) d.country = land;
    // Pixel klaar: gewoon melden. Nog niet geladen (snelle tik, traag net): zelf versturen, anders gaat de melding verloren zodra de App Store opent.
    var id = (window.RG || {}).pixel, f = window.fbq, klaar = false;
    try { klaar = !!(f && f.callMethod && f.instance.configsLoaded[id]); } catch (e) {}
    if (klaar || !id || !navigator.sendBeacon) { if (f) f('track', 'CompleteRegistration', d); return; }
    var b = new FormData(), nu = Date.now(), k = function (n) { return (document.cookie.match('(?:^|; )' + n + '=([^;]+)') || [])[1]; };
    var fbc = k('_fbc') || (p.get('fbclid') && 'fb.1.' + nu + '.' + p.get('fbclid')), fbp = k('_fbp');
    b.append('id', id); b.append('ev', 'CompleteRegistration'); b.append('dl', location.href); b.append('rl', document.referrer); b.append('if', 'false'); b.append('ts', nu); b.append('v', '2.9'); b.append('r', 'stable'); b.append('rqm', 'SB');
    for (var x in d) b.append('cd[' + x + ']', d[x]);
    if (fbc) b.append('fbc', fbc); if (fbp) b.append('fbp', fbp);
    navigator.sendBeacon('https://www.facebook.com/tr/', b);
  });
})();
