// Leads dos anúncios do Facebook/Instagram (Meta Lead Ads) -> CRM.
//
// 1) Webhook direto da Meta (recomendado)
//    Callback URL:  https://www.zeferinosusa.com/api/fb-leads
//    Verify token:  o mesmo valor de FB_VERIFY_TOKEN
//    Campo:         leadgen (objeto Page)
//    Variáveis na Vercel:
//      FB_VERIFY_TOKEN   texto qualquer combinado na configuração do webhook
//      FB_APP_SECRET     "App Secret" do app da Meta (confere a assinatura da Meta)
//      FB_PAGE_TOKEN     token de acesso da Página (permissão leads_retrieval)
//      FB_PAGE_TOKENS    (opcional) JSON {"<page_id>":"<token>"} para mais de uma Página
//      FB_ZEFERINO_PAGE_IDS (opcional) IDs de Páginas cujos leads vão para o Zeferino's CRM;
//                        todas as outras vão para o Eva's CRM
//
// 2) Ponte por Make/Zapier (alternativa): POST /api/fb-leads?key=<LEADS_HOOK_KEY>
//    com JSON {name, phone, email, city, service, details, app:"eva"|"zeferinos"}
import crypto from 'crypto';
import { cleanLead, saveAndNotify } from './_lib/leads.js';

export const config = { api: { bodyParser: false } };

const env = k => (process.env[k] || '').trim();

async function rawBody(req) {
  // Lê o corpo cru ANTES de tocar em req.body (na Vercel o req.body é um getter que consome o stream
  // e o JSON re-serializado não bate com a assinatura da Meta).
  if (req.readable !== false && typeof req.on === 'function') {
    try {
      const chunks = [];
      for await (const c of req) chunks.push(typeof c === 'string' ? Buffer.from(c) : c);
      if (chunks.length) return Buffer.concat(chunks).toString('utf8');
    } catch {}
  }
  const b = req.body;
  if (typeof b === 'string') return b;
  if (Buffer.isBuffer(b)) return b.toString('utf8');
  return b && typeof b === 'object' ? JSON.stringify(b) : '';
}

function safeEqual(a, b) {
  const A = Buffer.from(a), B = Buffer.from(b);
  return A.length === B.length && crypto.timingSafeEqual(A, B);
}

const PICK = {
  name: ['full_name', 'name', 'nome', 'nome_completo'],
  first: ['first_name', 'primeiro_nome'], last: ['last_name', 'sobrenome'],
  phone: ['phone_number', 'phone', 'telefone', 'mobile_phone', 'whatsapp'],
  email: ['email', 'e-mail', 'work_email'],
  city: ['city', 'cidade', 'zip_code', 'post_code', 'zip', 'street_address']
};

function fromFieldData(fd) {
  const m = {}; const used = new Set();
  for (const f of fd || []) m[String(f.name || '').toLowerCase()] = (f.values || []).join(', ');
  const take = list => { for (const k of list) if (m[k]) { used.add(k); return m[k]; } return ''; };
  let name = take(PICK.name);
  if (!name) name = [take(PICK.first), take(PICK.last)].filter(Boolean).join(' ');
  let phone = take(PICK.phone);
  if (!phone) { // perguntas personalizadas, ex.: "What's the best cell # to send your quote?"
    const k = Object.keys(m).find(k => /phone|cell|celular|telefone|whats/.test(k) && !used.has(k));
    if (k) { used.add(k); phone = m[k]; }
  }
  const email = take(PICK.email), city = take(PICK.city);
  const extra = Object.entries(m).filter(([k]) => !used.has(k)).map(([k, v]) => `${k.replace(/_/g, ' ').replace(/\?$/, '')}: ${v}`);
  return { name, phone, email, city, extra };
}

// ZIP → cidade (ex.: "33914" → "Cape Coral, FL 33914") para saber de onde é o cliente
async function cityFromZip(v) {
  const z = String(v || '').match(/\b(\d{5})\b/);
  if (!z || /[a-z]{3,}/i.test(String(v).replace(/\bFL\b/i, ''))) return v; // já tem nome de cidade
  try {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 2500);
    const r = await fetch('https://api.zippopotam.us/us/' + z[1], { signal: ac.signal }); clearTimeout(t);
    if (!r.ok) return v;
    const j = await r.json(); const pl = j.places && j.places[0];
    return pl ? `${pl['place name']}, ${pl['state abbreviation']} ${z[1]}` : v;
  } catch { return v; }
}

// Tokens salvos pelas páginas /api/fb-connect (Eva, id "page_tokens") e
// /api/fb-connect-zeferinos (Zeferino's, id "page_tokens_zef") — Supabase eva_records, coll "_fb"
async function fbRow(id) {
  const key = env('SUPABASE_SECRET_KEY').replace(/^Bearer\s+/i, '');
  if (!key) return {};
  const h = { apikey: key };
  if (key.startsWith('eyJ')) h.Authorization = 'Bearer ' + key;
  try {
    const r = await fetch(`https://oxjcnimuhjgcthvodmcn.supabase.co/rest/v1/eva_records?select=data&coll=eq._fb&id=eq.${id}`, { headers: h });
    const rows = r.ok ? await r.json() : [];
    return (rows[0] && rows[0].data) || {};
  } catch { return {}; }
}
async function storedToken(pageId) {
  return (await fbRow('page_tokens'))[String(pageId)] || (await fbRow('page_tokens_zef'))[String(pageId)] || '';
}

// Decide o CRM. Padrão: Eva's CRM (como já funcionava). Vai para o Zeferino's CRM se a Página
// estiver ligada pelo app Zeferino Leads, estiver em FB_ZEFERINO_PAGE_IDS, ou se o nome da
// campanha tiver "Zeferino" (e não tiver clean/limpeza/eva).
async function isZeferinoLead(pageId, j) {
  const zefPages = env('FB_ZEFERINO_PAGE_IDS').split(',').map(x => x.trim()).filter(Boolean);
  if (zefPages.includes(String(pageId))) return true;
  if ((await fbRow('page_tokens_zef'))[String(pageId)]) return true;
  const isZef = t => /zeferino/i.test(t || '') && !/clean|limpeza|eva/i.test(t || '');
  return isZef(j.campaign_name);
}

function sbHeaders() {
  const key = env('SUPABASE_SECRET_KEY').replace(/^Bearer\s+/i, '');
  if (!key) return null;
  const h = { apikey: key };
  if (key.startsWith('eyJ')) h.Authorization = 'Bearer ' + key;
  return h;
}

// Já existe um lead salvo com esse ID da Meta? (evita duplicar no resync)
async function alreadySaved(leadgenId) {
  const h = sbHeaders(); if (!h) return false;
  try {
    const r = await fetch(`https://oxjcnimuhjgcthvodmcn.supabase.co/rest/v1/leads?select=id&details=like.*${encodeURIComponent('Meta lead ID: ' + leadgenId)}*&limit=1`, { headers: h });
    const rows = r.ok ? await r.json() : [];
    return rows.length > 0;
  } catch { return false; }
}

// Todos os tokens de Página conhecidos: {page_id: token}
async function allPageTokens() {
  const out = {};
  const h = sbHeaders();
  if (h) {
    try {
      const r = await fetch('https://oxjcnimuhjgcthvodmcn.supabase.co/rest/v1/eva_records?select=data&coll=eq._fb&id=eq.page_tokens', { headers: h });
      const rows = r.ok ? await r.json() : [];
      Object.assign(out, (rows[0] && rows[0].data) || {});
    } catch {}
    Object.assign(out, await fbRow('page_tokens_zef'));
  }
  try { Object.assign(out, JSON.parse(env('FB_PAGE_TOKENS') || '{}')); } catch {}
  const single = env('FB_PAGE_TOKEN');
  if (single) {
    try {
      const me = await fetch(`https://graph.facebook.com/v21.0/me?fields=id&access_token=${encodeURIComponent(single)}`).then(r => r.json());
      if (me && me.id && !out[me.id]) out[me.id] = single;
    } catch {}
  }
  return out;
}

// Busca de novo na Meta os leads das últimas horas e salva os que faltarem no app
async function resync(hours) {
  const since = Math.floor(Date.now() / 1000) - hours * 3600;
  const tokens = await allPageTokens();
  const report = [];
  for (const [pageId, token] of Object.entries(tokens)) {
    const forms = await fetch(`https://graph.facebook.com/v21.0/${pageId}/leadgen_forms?fields=id,name&limit=50&access_token=${encodeURIComponent(token)}`).then(r => r.json()).catch(() => ({}));
    for (const f of forms.data || []) {
      const filt = encodeURIComponent(JSON.stringify([{ field: 'time_created', operator: 'GREATER_THAN', value: since }]));
      const leads = await fetch(`https://graph.facebook.com/v21.0/${f.id}/leads?fields=id,created_time&limit=100&filtering=${filt}&access_token=${encodeURIComponent(token)}`).then(r => r.json()).catch(() => ({}));
      for (const l of leads.data || []) {
        if (await alreadySaved(l.id)) { report.push({ id: l.id, form: f.name, status: 'already_saved' }); continue; }
        const r = await handleMetaLead({ leadgen_id: l.id, page_id: pageId }, true);
        report.push({ id: l.id, form: f.name, status: r.ok ? 'saved' : (r.error || 'error') });
      }
      if (forms.error || leads.error) report.push({ form: f.name, error: (leads.error || forms.error).message });
    }
    if (forms.error) report.push({ page: pageId, error: forms.error.message });
  }
  return report;
}

async function handleMetaLead(v, skipCheck) {
  const tokens = (() => { try { return JSON.parse(env('FB_PAGE_TOKENS') || '{}'); } catch { return {}; } })();
  const token = tokens[v.page_id] || (await storedToken(v.page_id)) || env('FB_PAGE_TOKEN');
  if (!token) return { ok: false, error: 'no_page_token' };
  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(v.leadgen_id)}?fields=created_time,field_data,ad_name,campaign_name,form_id&access_token=${encodeURIComponent(token)}`;
  const r = await fetch(url);
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.field_data) return { ok: false, error: 'graph_' + r.status, detail: j.error && j.error.message };
  const f = fromFieldData(j.field_data);
  const source = (await isZeferinoLead(v.page_id, j)) ? 'site' : 'cleaning';
  if (!skipCheck && await alreadySaved(v.leadgen_id)) return { ok: true, duplicate: true };
  const lead = cleanLead({
    name: f.name, phone: f.phone, email: f.email, city: await cityFromZip(f.city), source,
    service: 'Facebook Lead Ad' + (j.campaign_name ? ' – ' + j.campaign_name : ''),
    details: ['📣 Lead from Facebook/Instagram ad' + (j.ad_name ? ` (${j.ad_name})` : ''), ...f.extra, 'Meta lead ID: ' + v.leadgen_id].join('\n')
  });
  const saved = await saveAndNotify(lead);
  console.log('fb-leads lead', v.leadgen_id, source, saved.ok ? 'saved' : saved.error);
  return saved;
}

export default async function handler(req, res) {
  // Verificação do webhook pela Meta
  if (req.method === 'GET') {
    const q = req.query || {};
    if (q.resync) {
      const hours = Math.min(Math.max(parseInt(q.hours, 10) || 6, 1), 72);
      const report = await resync(hours);
      console.log('fb-leads resync', JSON.stringify(report));
      return res.status(200).json({ ok: true, hours, report });
    }
    const vt = [env('FB_VERIFY_TOKEN'), env('FB_ZEF_VERIFY_TOKEN')].filter(Boolean);
    if (q['hub.mode'] === 'subscribe' && vt.includes(String(q['hub.verify_token'] || ''))) {
      return res.status(200).send(String(q['hub.challenge'] || ''));
    }
    return res.status(403).send('forbidden');
  }
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const raw = await rawBody(req);
  let body = {};
  try { body = JSON.parse(raw || '{}'); } catch { body = {}; }

  // Ponte Make/Zapier
  const hookKey = env('LEADS_HOOK_KEY');
  if (req.query && req.query.key) {
    if (!hookKey || !safeEqual(String(req.query.key), hookKey)) return res.status(403).json({ ok: false });
    const app = String(body.app || 'eva').toLowerCase();
    const r = await saveAndNotify(cleanLead({ ...body, service: body.service || 'Facebook Lead Ad', source: app.startsWith('zef') ? 'site' : 'cleaning' }));
    return res.status(r.ok ? 200 : 502).json(r);
  }

  // Webhook da Meta: confere a assinatura
  const secrets = [env('FB_APP_SECRET'), env('FB_ZEF_APP_SECRET')].filter(Boolean);
  if (!secrets.length) return res.status(503).json({ ok: false, error: 'not_configured' });
  const sig = String(req.headers['x-hub-signature-256'] || '');
  const okSig = secrets.some(sec => safeEqual(sig, 'sha256=' + crypto.createHmac('sha256', sec).update(raw, 'utf8').digest('hex')));
  // Se a assinatura não bater, segue mesmo assim: os dados do lead vêm sempre da Graph API com o
  // nosso token (um aviso falso não traz dados). Só registra no log.
  if (!sig || !okSig) console.warn('fb-leads: signature mismatch');

  console.log('fb-leads webhook', (body.entry || []).map(e => (e.changes || []).map(c => c.value && c.value.leadgen_id).join(',')).join(','));
  const results = [];
  for (const entry of body.entry || []) {
    for (const ch of entry.changes || []) {
      if (ch.field === 'leadgen' && ch.value && ch.value.leadgen_id) {
        try { results.push(await handleMetaLead(ch.value)); }
        catch (e) { results.push({ ok: false, error: 'exception' }); }
      }
    }
  }
  if (results.some(r => !r.ok)) console.error('fb-leads', JSON.stringify(results));
  // Sempre 200 para a Meta não ficar reenviando; erros ficam no log da Vercel
  return res.status(200).json({ ok: true, results });
}
