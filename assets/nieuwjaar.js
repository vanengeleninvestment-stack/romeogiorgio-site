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
    if (window.fbq) window.fbq('track', 'CompleteRegistration', d);
  });
})();
