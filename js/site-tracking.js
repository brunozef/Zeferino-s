// Zeferino's site tracking (all pages).
// 1. Remembers where a visitor first came from (search engine, AI assistant, social, ad)
//    for 90 days, so the estimate form can send it to the CRM with the lead.
// 2. Counts clicks on phone, SMS and email links (Meta Pixel "Contact", Vercel Analytics,
//    and Google Analytics 4 when GA4_ID is filled in).
// 3. Loads Google Analytics 4 only when GA4_ID below has a real measurement ID.
(function () {
  var GA4_ID = ''; // e.g. 'G-XXXXXXXXXX' from Google Analytics > Admin > Data streams. Empty = GA4 off.

  var K = 'zef_src', MAX = 90 * 864e5;
  var AI = [
    [/(^|\.)chatgpt\.com$|(^|\.)openai\.com$/, 'ChatGPT'],
    [/(^|\.)perplexity\.ai$/, 'Perplexity'],
    [/^gemini\.google\.com$|^bard\.google\.com$/, 'Gemini'],
    [/^copilot\.microsoft\.com$|(^|\.)bing\.com$/, 'Bing / Copilot'],
    [/(^|\.)claude\.ai$/, 'Claude'],
    [/(^|\.)you\.com$|(^|\.)phind\.com$|(^|\.)meta\.ai$/, 'AI assistant']
  ];
  function classify(ref, params) {
    if (params.get('gclid') || params.get('gbraid') || params.get('wbraid')) return 'Google Ads';
    if (params.get('fbclid') && /^paid|cpc/i.test(params.get('utm_medium') || '')) return 'Meta Ads';
    var us = params.get('utm_source');
    if (us) return 'utm: ' + us + (params.get('utm_medium') ? ' / ' + params.get('utm_medium') : '') + (params.get('utm_campaign') ? ' / ' + params.get('utm_campaign') : '');
    if (!ref) return 'Direct';
    var h = '';
    try { h = new URL(ref).hostname.replace(/^www\./, ''); } catch (e) { return 'Unknown'; }
    if (h === location.hostname.replace(/^www\./, '')) return '';
    for (var i = 0; i < AI.length; i++) if (AI[i][0].test(h)) return 'AI: ' + AI[i][1];
    if (/(^|\.)google\./.test(h)) return 'Google (organic or Maps)';
    if (/duckduckgo|yahoo|ecosia|brave/.test(h)) return 'Search: ' + h;
    if (/facebook|instagram|fb\.|l\.instagram/.test(h)) return 'Social: ' + h;
    if (/nextdoor|houzz|yelp|angi|bbb\.org|thumbtack/.test(h)) return 'Directory: ' + h;
    return 'Referral: ' + h;
  }
  try {
    var params = new URLSearchParams(location.search);
    var src = classify(document.referrer, params);
    var old = JSON.parse(localStorage.getItem(K) || 'null');
    if (src && (!old || Date.now() - old.t > MAX)) {
      localStorage.setItem(K, JSON.stringify({ s: src, p: location.pathname, t: Date.now() }));
      if (/^AI: /.test(src) && window.va) window.va('event', { name: 'ai_referral', data: { source: src } });
    }
  } catch (e) {}

  window.zefSourceLine = function () {
    try {
      var o = JSON.parse(localStorage.getItem(K) || 'null');
      return o && Date.now() - o.t < MAX ? 'First visit from: ' + o.s + ' (landing ' + o.p + ')' : '';
    } catch (e) { return ''; }
  };

  // Google Analytics 4 (only when an ID is set)
  if (/^G-[A-Z0-9]{6,}$/.test(GA4_ID)) {
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID);
  }

  window.zefTrack = function (name, data) {
    try { if (window.va) window.va('event', { name: name, data: data || {} }); } catch (e) {}
    try { if (window.gtag) window.gtag('event', name, data || {}); } catch (e) {}
  };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"],a[href^="sms:"],a[href^="mailto:"]');
    if (!a) return;
    var kind = a.href.slice(0, 4) === 'tel:' ? 'phone_click' : a.href.slice(0, 4) === 'sms:' ? 'sms_click' : 'email_click';
    window.zefTrack(kind, { page: location.pathname });
    try { if (window.fbq) window.fbq('track', 'Contact', { content_name: kind }); } catch (err) {}
  }, true);
})();
