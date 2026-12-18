# Relatório de SEO, SEO local, GEO e AEO — Zeferino's Precision Finish

Data: 18/12/2026 · Site: https://www.zeferinosusa.com · Branch: `claude/fervent-edison-q1ahl8`

Documentos relacionados: `google-business-profile.md`, `diretorios.md`, `redes-sociais-calendario-30-dias.md`,
`auditorias/2026-12-18-linha-de-base-antes-da-publicacao.md`, `rotina-semanal.md`.

---

## 1. Auditoria inicial (antes das mudanças)

Fontes: código do repositório, site ao vivo (testado com `curl` e navegador), busca pública na web,
Instagram (dados reais via Supermetrics). Não tive acesso a Search Console, GA4, Bing Webmaster,
Google Business Profile nem a ferramentas de volume de palavras-chave, então **não há métricas
inventadas**: onde o dado não existe, está escrito "sem dado".

### Situação técnica
| Item | Situação encontrada |
|---|---|
| Hospedagem | Vercel, site estático. HTTPS ok; `http://` e domínio sem `www` redirecionam (308) para `https://www.` |
| robots.txt | Libera tudo, bloqueia só `/api/`. Aponta o sitemap. Sem bloqueio de robôs |
| Robôs de IA | Googlebot, Bingbot, OAI-SearchBot, PerplexityBot, ClaudeBot, GPTBot, Applebot: **todos recebem 200** (sem bloqueio no servidor/CDN) |
| Sitemap | **8 URLs** (home, 6 páginas de serviço, limpeza) |
| Indexação | Sem acesso ao Search Console: **sem dado** de páginas indexadas. Busca pelo nome da empresa não trouxe o site nem perfis |
| Arquitetura | A home é um app de página única: serviços, projetos, cidades, "para construtoras" e "sobre" ficam em `/#...`. **O Google ignora o que vem depois do `#`**, então 9 projetos e todas as cidades **não tinham URL indexável** |
| Títulos/descrições | Bons nas 7 páginas existentes; algumas descrições acima de 160 caracteres |
| H1 | Home tem 6 H1 (um por aba oculta). Não alterei para não mexer na estrutura da home |
| Canonical | Correto em todas as páginas |
| Schema | `HomeAndConstructionBusiness` + `WebSite` na home; `Service` + `BreadcrumbList` nas 6 páginas. **Nome no schema ("& Remodeling") diferente do nome no Google** ("Zeferino's Precision Finish") |
| Imagens | Páginas de serviço usavam JPG originais (100–280 KB). Já existiam versões WebP otimizadas em `opt/` sem uso nessas páginas |
| Links quebrados | Nenhum encontrado |
| Conteúdo duplicado | `index (3).html` (cópia antiga) já excluída do deploy. Nada duplicado publicado |
| Página 404 | Padrão da Vercel, sem navegação |
| Conversão | Formulário só na home. Páginas de serviço mandavam o visitante para a home |
| Medição | Meta Pixel + Vercel Analytics. **Sem GA4, sem Search Console, sem Bing Webmaster.** Cliques no telefone não eram medidos. Origem do lead (Google, IA, redes) não chegava ao CRM |
| Velocidade | Home 113 KB de HTML, resposta 0,2–0,4 s no servidor. Sem medição de Core Web Vitals de campo (precisa do Search Console) |

### Presença local e em IA
- Busca na web por "Zeferino's Precision Finish Fort Myers": **nenhum resultado** com a empresa.
- Nenhum diretório (Yelp, Houzz, BBB, Angi, Thumbtack, Nextdoor) apareceu nas buscas.
- Google Business Profile existe (link no site). Não consegui reabrir a visualização pública daqui;
  os dados da sua auditoria preliminar (Carpenter, 5,0, 3 avaliações, 31 fotos, sem telefone) **não foram
  reconfirmados por mim**.
- Instagram: 229 seguidores, 65 posts, **sem site no perfil**.
- Conclusão: a empresa tem um site tecnicamente limpo, mas pouca "superfície" para Google e IAs
  encontrarem e citarem, e quase nenhuma presença externa (avaliações, diretórios, menções).

### Concorrentes (busca pública, 18/12/2026)
| Nome pedido | O que encontrei |
|---|---|
| Grain & Co. | Não encontrado com esse nome em Naples/Fort Myers |
| Sanibel Decks | Não encontrado com esse nome. Em Sanibel aparecem H&C Docks and Decks (Angi/HomeAdvisor) e Island Exterior Services |
| Sunset Builders, Promark Construction | Não pesquisados individualmente nesta rodada |
| William Bennett Carpentry, Inc. | Perfil no Houzz, Naples, atende Naples e Fort Myers |
| Banyan Carpentry, Carpentry of SWFL, Finishing by Franco | Não encontrados na busca |
| Brothers Interior Carpentry LLC | Perfil HomeAdvisor com nota 5,0 (avaliações citam tetos coffered/tray); cidade não confirmada |
| Outros que aparecem para "finish carpentry Fort Myers" | B.J. Trim Carpentry (Cape Coral, Houzz/HomeAdvisor), House Doctors of Fort Myers (página de serviço própria), Green Horizon Carpentry (Thumbtack) |

**O que faz esses concorrentes aparecerem:** não é o site, é a presença em **diretórios com avaliações**
(Houzz, HomeAdvisor/Angi, Thumbtack, BBB). As páginas de resultado do Google para essas buscas são
dominadas por diretórios. Para IAs, o padrão é o mesmo: elas citam diretórios e páginas com respostas
diretas. Estratégia da Zeferino's: (1) páginas próprias com respostas diretas e fotos reais (feito);
(2) perfis gratuitos nos diretórios com o mesmo NAP; (3) avaliações reais constantes; (4) nicho B2B
(subcontratação labor-only), onde quase não há concorrentes com página dedicada.

### Palavras-chave
**Volume de busca: sem dado verificável.** O Planejador de Palavras-chave exige uma conta Google Ads
conectada, que não está disponível aqui. Não estimei volumes. Priorizei por intenção de contratação:

| Grupo | Exemplos | Intenção | Página |
|---|---|---|---|
| Serviço + cidade (alta) | finish carpenter Fort Myers · finish carpentry Naples FL · crown molding installation Naples · kitchen cabinet installation Fort Myers · cabinet installation Naples FL · baseboard installation Fort Myers | Contratar | cidade + serviço |
| B2B (menor concorrência) | finish carpentry subcontractor Florida · trim subcontractor Southwest Florida · cabinet installation subcontractor · labor-only cabinet installers · new construction trim carpentry | Subcontratar | /finish-carpentry-subcontractor/ |
| "Near me" | cabinet installers near me · finish carpentry near me | Contratar | depende do Google Business Profile |
| Oportunidades novas (cauda longa) | tray ceiling crown molding · flex molding arches · stair treads over existing stairs · baseboards after vinyl plank · cabinet installer for cabinet dealers · vanity installation Punta Gorda | Contratar | páginas de serviço |
| Fora do escopo (não trabalhar) | deck installation · Trex deck · deck railing installation · window installation · impact doors | — | sem página (licença) |

Medir de verdade: depois de 2–4 semanas no Search Console, o relatório "Desempenho" mostra as consultas
reais e as impressões. Essa será a fonte de palavras-chave daqui em diante.

---

## 2. Correções e implementações feitas

### Páginas criadas (22 novas URLs; sitemap foi de 8 para 30)
**Serviços:** `/kitchen-cabinet-installation/` (armários + gabinetes de banheiro) · `/interior-door-installation/` ·
`/door-and-window-casing/` · `/stair-and-handrail-installation/` · `/shiplap-accent-wall-installation/` ·
`/decorative-ceiling-beams/` · `/vinyl-laminate-flooring-installation/`

**Construtoras:** `/finish-carpentry-subcontractor/` — página B2B com formulário próprio (empresa, cargo,
tipo de obra, escopo, unidades, início, link de plantas). O lead vai para o mesmo CRM e e-mail, com o
serviço "Builder / Subcontractor" e os detalhes organizados.

**Cidades (só onde há projeto real):** `/carpentry-sanibel-island/` · `/carpentry-cape-coral/` ·
`/carpentry-punta-gorda-port-charlotte/` · `/service-area/` (todas as 9 cidades; Estero, Bonita Springs e
Babcock Ranch aparecem aqui, dizendo honestamente que ainda não há projeto publicado).
Fort Myers e Naples continuam nas páginas existentes, ampliadas.

**Projetos:** `/projects/` + 9 páginas de projeto com todas as fotos, vídeo quando existe, links para
serviços e cidade. Os projetos de janelas (Arcadia) e portas de impacto (Sanibel) **continuam na galeria
da home**, mas não ganharam página indexável, porque esses serviços foram retirados.

**Outros:** página 404 com navegação.

### Em cada página nova ou ampliada
- Título e descrição próprios (≤ 70 / ≤ 165 caracteres), canonical, Open Graph, Twitter Card.
- Bloco **"In short"**: resposta direta de 2–3 frases (formato que Google AI Overviews, ChatGPT,
  Perplexity e Copilot usam para citar), com nome, serviço, cidades e telefone.
- FAQ com as perguntas pedidas ("Who installs kitchen cabinets in Fort Myers?", "Are there labor-only
  cabinet installers…?", "Where can I find a trim carpentry subcontractor…?" etc.).
- Schema: `Service` + `BreadcrumbList` + `FAQPage`; projetos com `CreativeWork` e `VideoObject`
  (data de envio real, tirada do histórico do git).
- Fotos reais em WebP (800/1600 px, `srcset`, `lazy`), ALT descritivo com a cidade.
- Formulário de orçamento na própria página + botão de ligação.
- Links internos: serviços ↔ projetos ↔ cidades.
- Tudo "labor only": o site diz que a empresa instala e que o material é do cliente/construtora.

### Páginas existentes (preservadas e melhoradas)
As 6 páginas de serviço mantiveram URL, título e conteúdo; ganharam formulário, resposta direta, FAQ
schema, projetos relacionados, imagens WebP e mais cidades.

### Home (`index.html`) — mudanças mínimas
- Schema: nome **igual ao Google** (`Zeferino's Precision Finish`), "& Remodeling" como nome alternativo;
  9 cidades + 3 condados; catálogo com os 12 serviços.
- Listas de links de serviços (aba Serviços, faixa da home, rodapé) agora incluem as novas páginas.
- Aba "For builders": link para a nova página de construtoras.
- O formulário continua idêntico (Web3Forms + `/api/lead` + Supabase). Só acrescentei uma linha
  "First visit from: …" nos detalhes do lead.
- Logotipo, cores preto/dourado, fotos, CRM, Eva's Cleaning: **sem alteração**.

### Medição
- `js/site-tracking.js` (todas as páginas): registra a origem da primeira visita (Google, **ChatGPT,
  Perplexity, Gemini, Copilot, Claude**, Instagram, Facebook, Google Ads, UTM) e envia ao CRM junto com o
  lead. Mede cliques em telefone, SMS e e-mail (Meta Pixel "Contact" + Vercel Analytics).
- GA4 pronto: basta colocar o ID `G-XXXXXXX` na linha `GA4_ID` do arquivo.
- `js/lead-form.js`: formulários das páginas novas, mesmo destino do formulário da home; dispara
  "Lead" no Meta Pixel.

### Arquivos
- Novos: `js/site-tracking.js`, `js/lead-form.js`, `404.html`, as pastas das páginas novas, `projects/`,
  `scripts/weekly-audit.mjs`, `docs/` (não é publicado; está no `.vercelignore`).
- Modificados: `index.html`, `scripts/build-seo-pages.mjs`, `css/site.css`, as 6 páginas de serviço,
  `sitemap.xml`, `llms.txt` (reescrito com fatos, perguntas e respostas, todos os links),
  `robots.txt` (comentário), `vercel.json` (redireciona qualquer `/x/index.html` para `/x/`; cache
  de 7 dias para fontes e imagens otimizadas), `SEO.md`, `.vercelignore`.
- Backup: commit anterior `9b0c47d` (restaurável a qualquer momento) + cópia compactada feita antes das mudanças.

---

## 3. Testes realizados

| Teste | Resultado |
|---|---|
| 30 páginas no navegador (Playwright, celular 390 px) | Todas 200, 1 H1 por página, canonical correto, JSON-LD válido, sem rolagem horizontal, sem erro de JavaScript |
| Links e arquivos internos | 232 verificados, **0 quebrados** |
| Imagens sem ALT | 0 |
| Formulário de construtoras | Enviado com dados "TEST QA" e **requisições interceptadas** (nada chegou ao CRM nem ao e-mail). Conteúdo conferido: nome + empresa, serviço "Builder / Subcontractor", escopo, origem |
| Deploy de pré-visualização na Vercel | Construído e conferido (página de construtoras com schema e formulário) |
| Produção | **Ainda não publicada** — veja "Bloqueios" |

---

## 4. Bloqueios e o que preciso de você

| Bloqueio | Por quê | Como resolver |
|---|---|---|
| **Publicar em produção** | Só posso enviar para o branch `claude/fervent-edison-q1ahl8`. A produção sai do `main` | Me autorize a juntar o branch no `main`, ou faça o merge pelo GitHub |
| Google Search Console | Sem acesso à conta Google | search.google.com/search-console > Adicionar propriedade > Domínio `zeferinosusa.com` > registro TXT no DNS (ou prefixo de URL + meta tag, que eu coloco no site se você me passar o código). Depois: Sitemaps > `sitemap.xml` |
| Bing Webmaster Tools | Sem acesso | bing.com/webmasters > "Importar do Search Console" (um clique depois do item acima). Alimenta Bing e Copilot |
| GA4 | Sem ID | Crie a propriedade e me passe o ID `G-...` (ou cole em `js/site-tracking.js`) |
| Google Business Profile | Sem acesso ao painel | Aplique `docs/google-business-profile.md` (telefone primeiro) |
| Diretórios | Exigem login e verificação do dono | `docs/diretorios.md`, na ordem indicada |
| Instagram | Edição do perfil só no app | Colocar `https://www.zeferinosusa.com/` no campo de site |
| Volume de palavras-chave | Precisa de Google Ads conectado | Conectar Google Ads ao Supermetrics, ou esperar os dados reais do Search Console |
| Decks / Trex / deck railing | Na Flórida, construir deck é em geral trabalho que exige contratante licenciado (Cap. 489). Vocês retiraram janelas e portas externas pelo mesmo motivo, e o único projeto de deck é um reparo como subcontratado | **Não criei** essas páginas. Se a empresa tiver licença ou trabalhar sob o alvará de um contratante licenciado, me mostre e eu crio páginas que digam isso com exatidão |
| Tongue and groove ceiling | Não há foto real desse serviço | Envie fotos reais de um forro T&G e crio a página |
| Seguro | Não há documento no site | Se houver apólice válida, me diga o que pode ser publicado ("insured" só com documento) |

---

## 5. Situação da indexação
- Antes: 8 URLs no sitemap; páginas indexadas **sem dado** (sem Search Console).
- Depois da publicação: 30 URLs no sitemap. Com o Search Console, pedir indexação manual de:
  `/finish-carpentry-subcontractor/`, `/kitchen-cabinet-installation/`, `/finish-carpentry-fort-myers/`,
  `/trim-carpentry-naples/`, `/projects/`.

---

## 6. Linha de base e metas para 30, 60 e 90 dias

Valores de hoje (medidos): 8 URLs; Instagram 229 seguidores, 65 posts; avaliações Google: 3 (sua
auditoria, não reconfirmado); diretórios encontrados: 0. Sem dado: impressões, cliques, leads por origem.

| Prazo | O que medir | Meta (realista, sem promessa de posição) |
|---|---|---|
| 30 dias | Páginas indexadas no Search Console; NAP em GBP, Bing, Apple, Instagram; leads com "First visit from" | ≥ 20 das 30 URLs indexadas; 4 perfis com NAP idêntico; origem registrada em 100% dos leads do site |
| 60 dias | Impressões e consultas no Search Console; avaliações | Primeiras impressões para "cabinet installation" e "finish carpentry" + cidade; +4 a 6 avaliações reais |
| 90 dias | Cliques orgânicos; leads de construtoras; menções em IA (teste semanal) | Leads orgânicos e de construtoras registrados no CRM; Zeferino's citada em pelo menos uma das perguntas de teste em IA |

Nenhuma posição no Google ou em respostas de IA pode ser garantida.

---

## 7. Próximas prioridades (ordem)
1. Publicar em produção (sua autorização).
2. Search Console + sitemap + Bing Webmaster (30 min).
3. Telefone e descrição no Google Business Profile; site no Instagram.
4. Bing Places e Apple Business Connect.
5. Pedido de avaliação a cada cliente concluído.
6. Calendário de redes sociais (começa 21/12).
7. A cada novo projeto real: fotos em `images/`, bloco em `js/projects.js`, `node scripts/build-seo-pages.mjs`.
   Primeiro projeto em Naples, Estero ou Bonita Springs vira página de cidade própria.
