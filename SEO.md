# SEO notes

## Indexable pages (all generated)
The home page is a single-page app with hash routes (`/#services`, `/#project-...`). Google ignores
everything after `#`, so those views are not separate URLs. Every page below is a real URL with its
own title, description, canonical, H1, "In short" answer (for AI assistants), real photos, FAQ,
estimate form and structured data.

- Services: crown molding, baseboards, interior trim, custom carpentry, kitchen cabinets and vanities,
  interior doors, door and window casing, stairs and handrails, shiplap and accent walls, decorative
  ceiling beams, vinyl and laminate flooring.
- Builders: `/finish-carpentry-subcontractor/` (labor-only trim and cabinet subcontracting, own form).
- Cities (only where there is a real project): Fort Myers (`/finish-carpentry-fort-myers/`), Naples
  (`/trim-carpentry-naples/`), Sanibel Island, Cape Coral, Punta Gorda and Port Charlotte.
  Estero, Bonita Springs and Babcock Ranch are on `/service-area/` until a real project exists there.
- Projects: `/projects/` and `/projects/<id>/`, built from `js/projects.js`.
- `404.html` (noindex).

Edit `scripts/build-seo-pages.mjs`, then run:

    node scripts/build-seo-pages.mjs

It rewrites those pages, `css/site.css` (copied from the home page styles), `sitemap.xml` and
`scripts/pages.json`. Run it again after adding a project to `js/projects.js` or changing the home
page styles. To give a new project its own page, add its id to `PROJECT_PAGES` and `PROJ_EXTRA`.

Content rules: only verified facts. No address, licence, insurance, ratings or review counts unless
real and documented. Zeferino's is labor-only. Deck building, windows and exterior/impact doors are
not offered (licensing), so they get no pages.

## Structured data
- Home: `WebSite` + `HomeAndConstructionBusiness` (`@id` https://www.zeferinosusa.com/#business).
  `name` is "Zeferino's Precision Finish", the same as the Google Business Profile.
  Service-area business: no street address is published on purpose.
- Service and city pages: `Service` (provider = the business `@id`) + `BreadcrumbList` + `FAQPage`.
- Project pages: `CreativeWork` (+ `VideoObject` when there is a video) + `BreadcrumbList`.

## Tracking
- `js/site-tracking.js` (all pages): first-visit source (Google, AI assistants, social, ads, UTM),
  sent to the CRM with each lead as "First visit from: ..."; phone, SMS and email click events
  (Meta Pixel `Contact`, Vercel Analytics, GA4). GA4 loads only when `GA4_ID` is filled in.
- `js/lead-form.js`: forms on generated pages. Same delivery as the home form: `/api/lead`
  (CRM, source `site`, Supabase fallback) + Web3Forms email + Meta Pixel `Lead`.

## Crawling
- `robots.txt` allows everything except `/api/` and points to the sitemap. AI search crawlers are allowed.
- `/crm/` is sent with `X-Robots-Tag: noindex, nofollow` (and has a robots meta tag).
- Any `/<path>/index.html` redirects (308) to `/<path>/`.
- `index (3).html` (an old copy of the site) and `scripts/` are excluded from deploys by `.vercelignore`.
- Eva's Expert Cleaning Services stays at `/cleaning/`, with its own canonical and content.
