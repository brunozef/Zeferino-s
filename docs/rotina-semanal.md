# Rotina semanal de auditoria (toda segunda-feira, ~30 minutos)

1. **Técnico (automático):** `node scripts/weekly-audit.mjs`
   Gera `docs/auditorias/AAAA-MM-DD.md` com status, tempo, título, descrição, canonical, H1, JSON-LD,
   noindex de todas as URLs do sitemap, robots.txt, llms.txt, redirecionamentos e acesso dos robôs
   (Googlebot, Bingbot, OAI-SearchBot, PerplexityBot, ClaudeBot, Applebot). Não envia formulário nem cria lead.
2. **Search Console:** páginas indexadas, cliques, impressões, consultas novas (anotar no relatório gerado).
   Consulta nova com impressões e sem página própria = oportunidade de conteúdo.
3. **Bing Webmaster:** indexação e cliques.
4. **Google Business Profile:** chamadas, cliques no site, rotas, avaliações novas (responder em 48 h).
5. **CRM:** leads da semana por origem (linha "First visit from" de cada lead): Google, AI, redes, construtoras.
6. **Teste de IA:** as cinco perguntas fixas do relatório (ChatGPT, Perplexity, Gemini, Copilot, Google),
   em janela anônima. Anotar se a Zeferino's aparece e qual página é citada.
7. **Conteúdo:** projeto novo com fotos reais? Adicionar em `js/projects.js` e rodar `node scripts/build-seo-pages.mjs`.

Comparar sempre com a semana anterior e com a linha de base
`docs/auditorias/2026-12-18-linha-de-base-antes-da-publicacao.md`.
