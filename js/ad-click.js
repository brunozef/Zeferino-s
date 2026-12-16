// Guarda o código do clique do Google Ads (gclid) por 90 dias, para o formulário da Zeferino's
// mandar junto com o pedido e o CRM saber qual clique virou cliente.
(function () {
  var K = 'zef_gclid', MAX = 90 * 864e5;
  try {
    var g = new URLSearchParams(location.search).get('gclid');
    if (g && /^[\w-]{10,200}$/.test(g)) localStorage.setItem(K, JSON.stringify({ v: g, t: Date.now() }));
  } catch (e) {}
  window.zefClickLine = function () {
    try {
      var o = JSON.parse(localStorage.getItem(K) || 'null');
      return o && Date.now() - o.t < MAX ? 'Google click ID: ' + o.v : '';
    } catch (e) { return ''; }
  };
})();
