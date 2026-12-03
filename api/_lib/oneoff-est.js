// Temporário: cria o estimate do Guilherme no Zeferino's CRM. Será removido em seguida.
const SB = 'https://oxjcnimuhjgcthvodmcn.supabase.co';
const TOKEN = '36f37399f57ea6ebfbb2fe9509ae708a';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const DEF_TERMS = "This estimate is valid for 30 days. Prices include labor only unless materials are listed. Any work not described above will be quoted separately. Hidden conditions discovered during the work (rot, out-of-level floors or walls, termite or water damage) may require a change order.";
export default async function handler(req, res) {
  if ((req.query || {}).t !== TOKEN) return res.status(404).send('not found');
  const key = (process.env.SUPABASE_SECRET_KEY || '').trim();
  const h = { apikey: key, 'Content-Type': 'application/json' };
  if (key.startsWith('eyJ')) h.Authorization = 'Bearer ' + key;
  const get = async q => { const r = await fetch(`${SB}/rest/v1/crm_records?${q}`, { headers: h }); return r.ok ? r.json() : Promise.reject(new Error('get ' + r.status + ' ' + await r.text())); };
  const up = async row => { const r = await fetch(`${SB}/rest/v1/crm_records?on_conflict=owner,coll,id`, { method: 'POST', headers: { ...h, Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ ...row, updated_at: new Date().toISOString() }) }); if (!r.ok) throw new Error('up ' + r.status + ' ' + await r.text()); };
  try {
    const st = await get('select=owner,data&coll=eq.settings&id=eq.main');
    if (st.length !== 1) return res.status(500).json({ ok: false, error: 'settings rows: ' + st.length });
    const owner = st[0].owner, S = st[0].data || {};
    const docs = await get(`select=data&owner=eq.${owner}&coll=eq.docs`);
    const exists = docs.map(r => r.data).find(d => d && d.kind === 'estimate' && d.title === 'Door Removal, Knee Wall & Impact Window');
    if (exists) return res.json({ ok: true, already: exists.number });
    const clients = await get(`select=data&owner=eq.${owner}&coll=eq.clients`);
    let c = clients.map(r => r.data).find(x => x && /^guilherme\b/i.test((x.name || '').trim()));
    if (!c) { c = { id: uid(), name: 'Guilherme', city: 'Fort Myers', state: 'FL', type: 'Homeowner', updatedAt: new Date().toISOString() }; await up({ owner, coll: 'clients', id: c.id, data: c }); }
    const n = (S.next && S.next.estimate) || 1001;
    S.next = { ...(S.next || {}), estimate: n + 1 };
    await up({ owner, coll: 'settings', id: 'main', data: S });
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    const vu = new Date(Date.parse(today + 'T12:00:00Z') + (+S.validDays || 30) * 864e5).toISOString().slice(0, 10);
    const L = (name, desc, rate) => ({ name, desc, unit: 'LS', qty: 1, rate, type: 'labor' });
    const d = {
      id: uid(), kind: 'estimate', status: 'draft', date: today, payments: [], clientId: c.id,
      jobAddress: [c.address, c.city || 'Fort Myers', c.state || 'FL', c.zip].filter(Boolean).join(', '),
      validUntil: vu, terms: S.estTerms || DEF_TERMS, number: 'EST-' + n,
      title: 'Door Removal, Knee Wall & Impact Window',
      lines: [
        L('Remove existing French door unit', 'Carefully remove the existing double French door, frame and threshold at the rear patio wall. Protect floors and work area. Haul away and dispose of all debris.', 300),
        L('Frame knee wall for new window opening', 'Frame a new half wall (knee wall) below the new window: pressure-treated bottom plate anchored to the concrete slab, 2x4 studs 16" O.C., double sill/top plate, and window bucks sized to the new impact window. All framing lumber, anchors and fasteners included.', 650),
        L('Install exterior cement board on knee wall', 'Install weather barrier and flashing tape, then cement board on the exterior side of the new knee wall, fastened with corrosion-resistant screws and joints taped, ready for the stucco/texture finish by others. Cement board and fasteners included.', 200),
        L("Install customer-supplied impact window (8'x5' or 8'x6')", "Set, level, square and shim the new impact window into the framed opening. Anchor per the manufacturer's approved installation instructions (NOA), seal with low-expansion foam, and caulk interior and exterior perimeters. Window furnished by owner.", 650)
      ],
      taxRate: S.taxRate ?? 6.5, depositPct: 30, discount: 0,
      notes: "Payment terms: 30% deposit to schedule the work and the remaining 70% balance upon completion.\nImpact window (8'x5' or 8'x6') to be purchased and delivered to the site by the owner. Final window size to be confirmed before framing; this price assumes the window fits within the existing opening width (no header change).\nNot included: window supply; interior drywall, insulation, trim and paint; stucco/texture finish and exterior paint over the cement board; electrical or plumbing work; permits and engineering.",
      updatedAt: new Date().toISOString()
    };
    await up({ owner, coll: 'docs', id: d.id, data: d });
    return res.json({ ok: true, number: d.number, client: c.name, newClient: !clients.length || undefined });
  } catch (e) { return res.status(500).json({ ok: false, error: String(e.message || e).slice(0, 300) }); }
}
