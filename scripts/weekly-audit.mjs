// Weekly technical audit of the live site. Run:  node scripts/weekly-audit.mjs
// Writes docs/auditorias/AAAA-MM-DD.md (Portuguese) and prints a summary.
// Checks every URL in the live sitemap: status, response time, title, description, canonical,
// one H1, valid JSON-LD, noindex; robots.txt and llms.txt; access for search and AI crawlers;
// redirects (http, non-www, /index.html). Read-only: it sends no form and creates no lead.
import { mkdirSync, writeFileSync } from 'node:fs';

const SITE = 'https://www.zeferinosusa.com';
const BOTS = { Googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', Bingbot: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)', 'OAI-SearchBot': 'Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)', PerplexityBot: 'Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)', ClaudeBot: 'Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)', 'Applebot': 'Mozilla/5.0 (compatible; Applebot/0.1; +http://www.apple.com/go/applebot)' };

async function get(url, opts = {}) {
  const t = Date.now();
  const r = await fetch(url, { redirect: 'manual', ...opts });
  const body = r.status === 200 ? await r.text() : '';
  return { status: r.status, ms: Date.now() - t, body, loc: r.headers.get('location'), robots: r.headers.get('x-robots-tag') };
}
const pick = (re, s) => (s.match(re) || [])[1] || '';

const sm = await get(SITE + '/sitemap.xml');
const urls = [...sm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const rows = [], issues = [];
for (const u of urls) {
  const r = await get(u);
  const title = pick(/<title>([^<]*)<\/title>/, r.body).replace(/&amp;/g, '&');
  const desc = pick(/<meta name="description" content="([^"]*)"/, r.body);
  const can = pick(/<link rel="canonical" href="([^"]*)"/, r.body);
  const h1 = (r.body.match(/<h1[\s>]/g) || []).length;
  let ld = 'ok';
  for (const m of r.body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { ld = 'ERRO'; } }
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(r.body) || /noindex/.test(r.robots || '');
  const p = [];
  if (r.status !== 200) p.push('status ' + r.status);
  if (!title || title.length > 70) p.push('título ' + title.length);
  if (desc.length < 70 || desc.length > 170) p.push('descrição ' + desc.length);
  if (can && can !== u) p.push('canonical diferente');
  if (u !== SITE + '/' && h1 !== 1) p.push('H1=' + h1);
  if (ld !== 'ok') p.push('JSON-LD inválido');
  if (noindex) p.push('NOINDEX');
  if (r.ms > 1500) p.push('lento ' + r.ms + 'ms');
  rows.push(`| ${u.replace(SITE, '') || '/'} | ${r.status} | ${r.ms} ms | ${p.join(', ') || 'ok'} |`);
  if (p.length) issues.push(u + ': ' + p.join(', '));
}

const extra = [];
for (const [path, want] of [['/robots.txt', 'Sitemap:'], ['/llms.txt', "Zeferino's Precision Finish"]]) {
  const r = await get(SITE + path); extra.push(`| ${path} | ${r.status} | ${r.body.includes(want) ? 'ok' : 'conteúdo inesperado'} |`);
}
for (const [from, to] of [['http://www.zeferinosusa.com/', SITE + '/'], ['https://zeferinosusa.com/', SITE + '/'], [SITE + '/index.html', '/']]) {
  const r = await get(from); extra.push(`| redirect ${from} | ${r.status} | ${r.loc && (r.loc === to || r.loc.endsWith(to)) ? 'ok → ' + r.loc : 'verificar: ' + r.loc} |`);
}
const bots = [];
for (const [n, ua] of Object.entries(BOTS)) { const r = await get(SITE + '/', { headers: { 'user-agent': ua } }); bots.push(`| ${n} | ${r.status} |`); if (r.status !== 200) issues.push('Robô bloqueado: ' + n); }

const day = new Date().toISOString().slice(0, 10);
const md = `# Auditoria técnica semanal — ${day}

URLs no sitemap: **${urls.length}** · Problemas: **${issues.length}**

${issues.length ? issues.map(i => '- ' + i).join('\n') : 'Nenhum problema técnico encontrado.'}

## Páginas
| URL | Status | Tempo | Observação |
|---|---|---|---|
${rows.join('\n')}

## Arquivos e redirecionamentos
| Item | Status | Resultado |
|---|---|---|
${extra.join('\n')}

## Acesso de robôs de busca e de IA
| Robô | Status |
|---|---|
${bots.join('\n')}

## Verificação manual desta semana (preencher)
- Google Search Console: páginas indexadas ___ / ${urls.length}; cliques ___; impressões ___; consultas novas ___
- Bing Webmaster Tools: páginas indexadas ___; cliques ___
- Google Business Profile: avaliações ___; chamadas ___; cliques no site ___; pedidos de rota ___
- Leads no CRM (7 dias): total ___; origem "AI: ..." ___; origem Google ___; construtoras ___
- Teste de IA (mesmas perguntas toda semana, em janela anônima; anotar se a Zeferino's aparece e qual página é citada):
  - ChatGPT: "Who installs kitchen cabinets in Fort Myers, Florida?" ___
  - Perplexity: "trim carpentry subcontractor Southwest Florida" ___
  - Gemini: "finish carpentry Naples FL" ___
  - Copilot: "labor-only cabinet installers Southwest Florida" ___
  - Google (AI Overview): "crown molding installation Fort Myers" ___
`;
mkdirSync('docs/auditorias', { recursive: true });
writeFileSync(`docs/auditorias/${day}.md`, md);
console.log(`${urls.length} URLs, ${issues.length} problemas. Relatório: docs/auditorias/${day}.md`);
issues.forEach(i => console.log(' - ' + i));
