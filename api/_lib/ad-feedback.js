// Zeferino's CRM -> Meta (Conversions API para CRM).
// Devolve para a Meta o que aconteceu com cada lead de anúncio (estimate marcado, visita feita,
// fechou), para a campanha aprender a buscar quem fecha e não só quem preenche o formulário.
// Só Zeferino's: a conexão fica em crm_records (coll "_ads"), nada aqui lê ou grava dados da Eva.
// Vai apenas o ID do lead que a própria Meta gerou, a etapa, a hora e o valor. Nome, telefone e
// e-mail do cliente NÃO são enviados.
const SB = 'https://oxjcnimuhjgcthvodmcn.supabase.co';
const PUB = 'sb_publishable_zf_LFOOZ5EmB1C-_GHze6A_8s8xiwe8';
const G = 'https://graph.facebook.com/v21.0';
const ALLOWED = ['zeferinosprecisionfinish@gmail.com', 'brunozeferino1@gmail.com'];
const EVENT = { lead: 'Lead', scheduled: 'Estimate Scheduled', visited: 'Visit Completed', won: 'Deal Won' };
const DAY7 = 7 * 86400;

async function who(req) {
  const tok = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!tok) return null;
  const r = await fetch(`${SB}/auth/v1/user`, { headers: { apikey: PUB, Authorization: 'Bearer ' + tok } });
  if (!r.ok) return null;
  const u = await r.json();
  return u && ALLOWED.includes(String(u.email || '').toLowerCase()) ? { id: u.id, tok } : null;
}

// Monta o evento no formato da Meta; devolve {error} se não dá para enviar
export function buildEvent(e, nowSec = Math.floor(Date.now() / 1000)) {
  const name = Object.hasOwn(EVENT, e && e.stage) ? EVENT[e.stage] : null;
  const leadId = String((e && e.leadId) || '');
  const t = Math.floor(new Date((e && e.at) || 0).getTime() / 1000);
  if (!name || !/^\d{15,17}$/.test(leadId) || !t) return { error: 'bad_event' };
  if (nowSec - t > DAY7) return { error: 'late' }; // a Meta só aceita até 7 dias para trás
  const custom = { event_source: 'crm', lead_event_source: "Zeferino's CRM" };
  const value = Number(e.value);
  if (e.stage === 'won' && value > 0 && Number.isFinite(value)) { custom.value = Math.round(value * 100) / 100; custom.currency = 'USD'; }
  return { event: {
    event_name: name, event_time: Math.min(t, nowSec), event_id: `${leadId}-${e.stage}`,
    action_source: 'system_generated', user_data: { lead_id: leadId }, custom_data: custom
  } };
}

export async function adFeedback(req, res, b) {
  res.setHeader('Cache-Control', 'no-store');
  const user = await who(req);
  if (!user) return res.status(401).json({ ok: false, error: 'login' });
  // Usa o login do próprio usuário: as regras do banco continuam valendo
  const h = { apikey: PUB, Authorization: 'Bearer ' + user.tok, 'Content-Type': 'application/json' };
  const where = `owner=eq.${user.id}&coll=eq._ads&id=eq.meta`;
  const q = await fetch(`${SB}/rest/v1/crm_records?select=data&${where}`, { headers: h });
  if (!q.ok) return res.status(502).json({ ok: false, error: 'db_' + q.status });
  const cfg = ((await q.json())[0] || {}).data || {};
  const on = !!(cfg.dataset && cfg.token);

  if (b.action === 'ads-status') return res.status(200).json({ ok: true, on, dataset: cfg.dataset || '' });

  if (b.action === 'ads-disconnect') {
    const d = await fetch(`${SB}/rest/v1/crm_records?${where}`, { method: 'DELETE', headers: h });
    return res.status(d.ok ? 200 : 502).json({ ok: d.ok, on: false });
  }

  if (b.action === 'ads-connect') {
    const dataset = String(b.dataset || '').trim(), token = String(b.token || '').trim();
    if (!/^\d{10,20}$/.test(dataset)) return res.status(400).json({ ok: false, message: 'O ID do conjunto de dados tem só números.' });
    if (!/^EA[A-Za-z0-9]{20,}$/.test(token)) return res.status(400).json({ ok: false, message: 'O token deve começar com EAA.' });
    const r = await fetch(`${G}/${dataset}?fields=id,name`, { headers: { Authorization: 'Bearer ' + token } });
    const j = await r.json().catch(() => ({}));
    // Token só de eventos pode não ter permissão de ler o nome; isso não impede o envio
    if (j.error && j.error.code === 190) return res.status(400).json({ ok: false, message: 'Token inválido ou vencido. Gere outro na Meta.' });
    const save = await fetch(`${SB}/rest/v1/crm_records?on_conflict=owner,coll,id`, {
      method: 'POST', headers: { ...h, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ owner: user.id, coll: '_ads', id: 'meta', data: { dataset, token }, updated_at: new Date().toISOString() })
    });
    if (!save.ok) return res.status(502).json({ ok: false, message: 'Não consegui salvar no banco (' + save.status + ').' });
    return res.status(200).json({ ok: true, on: true, dataset, name: j.name || '' });
  }

  if (b.action === 'ads-events') {
    if (!on) return res.status(200).json({ ok: true, on: false, results: [] });
    const list = (Array.isArray(b.events) ? b.events : []).slice(0, 20);
    // Um por vez: se um lead for recusado, os outros seguem
    const results = await Promise.all(list.map(async e => {
      const out = { id: String(e.id || ''), stage: String(e.stage || '') };
      const ev = buildEvent(e);
      if (ev.error) return { ...out, ok: false, error: ev.error };
      try {
        const r = await fetch(`${G}/${cfg.dataset}/events`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfg.token }, body: JSON.stringify({ data: [ev.event] }).replace(/"lead_id":"(\d+)"/, '"lead_id":$1') }); // número, como a Meta documenta (passa do limite seguro do JS)
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.events_received === 1) return { ...out, ok: true };
        const m = (j.error && (j.error.error_user_msg || j.error.message)) || 'erro ' + r.status;
        return { ...out, ok: false, error: String(m).slice(0, 180) };
      } catch { return { ...out, ok: false, error: 'sem resposta da Meta' }; }
    }));
    console.log('ad-feedback', results.map(r => r.stage + ':' + (r.ok ? 'ok' : r.error)).join(' | '));
    return res.status(200).json({ ok: true, on: true, results });
  }
  return res.status(400).json({ ok: false, error: 'bad_action' });
}
