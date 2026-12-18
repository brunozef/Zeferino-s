// Estimate forms on the service, city, project and builders pages.
// Same delivery as the home page form, so nothing changes in the CRM:
//   1. the lead goes to /api/lead (Zeferino's CRM, source "site"), falling back to Supabase directly;
//   2. the form is posted to Web3Forms, which emails it to the team.
(function () {
  function g(fd, k) { return (fd.get(k) || '').toString().slice(0, 1000); }

  function details(f, fd) {
    var lines = [];
    if (f.hasAttribute('data-builders')) {
      lines.push('Company: ' + g(fd, 'Company'));
      lines.push('Role: ' + g(fd, 'Role'));
      lines.push('Project type: ' + g(fd, 'Project type'));
      var sc = fd.getAll('Scope').join(', ');
      if (sc) lines.push('Scope: ' + sc);
      if (g(fd, 'Units')) lines.push('Homes / units: ' + g(fd, 'Units'));
      if (g(fd, 'Start')) lines.push('Expected start: ' + g(fd, 'Start'));
    }
    if (g(fd, 'Project details')) lines.push(g(fd, 'Project details'));
    lines.push('Page: ' + location.origin + location.pathname);
    try { if (window.zefSourceLine && zefSourceLine()) lines.push(zefSourceLine()); } catch (e) {}
    try { if (window.zefClickLine && zefClickLine()) lines.push(zefClickLine()); } catch (e) {}
    return lines.join('\n').slice(0, 4900);
  }

  function toCrm(f, fd) {
    try {
      var name = g(fd, 'Name');
      if (f.hasAttribute('data-builders') && g(fd, 'Company')) name += ' (' + g(fd, 'Company') + ')';
      var body = JSON.stringify({
        name: name.slice(0, 190), phone: g(fd, 'Phone'), email: g(fd, 'email'), city: g(fd, 'City'),
        service: g(fd, 'Service'), details: details(f, fd), source: 'site'
      });
      var direct = function () {
        return fetch('https://oxjcnimuhjgcthvodmcn.supabase.co/rest/v1/leads', {
          method: 'POST', keepalive: true,
          headers: { 'apikey': 'sb_publishable_zf_LFOOZ5EmB1C-_GHze6A_8s8xiwe8', 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
          body: body
        }).catch(function () {});
      };
      fetch('/api/lead', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: body })
        .then(function (r) { if (!r.ok) direct(); }).catch(direct);
    } catch (e) {}
  }

  function done(f, ok) {
    var old = f.querySelector('.sent-msg'); if (old) old.remove();
    var m = document.createElement('p');
    m.className = 'sent-msg'; m.setAttribute('role', 'status');
    m.textContent = ok ? "Thank you! Your request was sent. We'll get back to you soon."
      : 'Sorry, the request could not be sent. Please call (239) 324-1224.';
    f.querySelector('h2').after(m);
    m.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  document.querySelectorAll('form[data-lead-form]').forEach(function (f) {
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = f.querySelector('button[type=submit]'), label = btn.textContent;
      var fd = new FormData(f);
      if (!f.botcheck || !f.botcheck.checked) toCrm(f, fd);
      // Web3Forms gets the same summary in one field, so the email is readable.
      fd.set('Project details', details(f, fd));
      btn.disabled = true; btn.textContent = 'Sending…';
      try {
        var r = await fetch(f.action, { method: 'POST', headers: { Accept: 'application/json' }, body: fd });
        var j = await r.json().catch(function () { return {}; });
        if (!r.ok || j.success === false) throw new Error(j.message || 'error');
        f.reset(); done(f, true);
        var builders = f.hasAttribute('data-builders');
        try { if (window.fbq) fbq('track', 'Lead', { content_name: builders ? 'Subcontract opportunity' : 'Carpentry estimate' }); } catch (_) {}
        try { if (window.zefTrack) zefTrack(builders ? 'builder_lead' : 'estimate_lead', { page: location.pathname }); } catch (_) {}
        btn.textContent = 'Sent';
        setTimeout(function () { btn.disabled = false; btn.textContent = label; }, 4000);
      } catch (err) {
        btn.disabled = false; btn.textContent = label; done(f, false);
      }
    });
  });
})();
