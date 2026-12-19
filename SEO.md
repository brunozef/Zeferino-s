# SEO notes

## Service pages (indexable URLs)
The home page is a single-page app with hash routes (`/#services`, `/#city-...`). Google ignores
everything after `#`, so those views are not separate URLs. These real pages target local searches:

| URL | Target search |
|---|---|
| /finish-carpentry-fort-myers/ | finish carpentry Fort Myers |
| /trim-carpentry-naples/ | trim carpentry Naples |
| /crown-molding-installation/ | crown molding installation |
| /baseboard-installation/ | baseboard installation |
| /interior-trim-installation/ | interior trim installation |
| /custom-carpentry-southwest-florida/ | custom carpentry Southwest Florida |
| /kitchen-cabinet-installation/ | kitchen cabinet installation |
| /bathroom-vanity-installation/ | bathroom vanity installation |
| /deck-railing-installation/ | deck railing / deck builder SWFL |
| /composite-trex-deck-installation/ | composite / Trex deck installation |
| /interior-door-installation/ | interior door installation |
| /stair-handrail-installation/ | stair treads and handrail installation |
| /finish-carpentry-subcontractor/ | finish carpentry subcontractor SWFL (builders, GCs) |
| /cabinet-installation-subcontractor/ | cabinet installation subcontractor |

They are generated. Edit `scripts/build-seo-pages.mjs`, then run:

    node scripts/build-seo-pages.mjs

This rewrites all service pages, `css/site.css` (copied from the home page styles) and `sitemap.xml`.
Run it again after changing the home page styles. Only publish facts that are verified:
no address, licence, insurance, ratings or review counts unless they are real.

## Structured data
- Home: `WebSite` + `HomeAndConstructionBusiness` (`@id` https://www.zeferinosusa.com/#business).
  Service-area business: no street address is published on purpose.
- Service pages: `Service` (provider = the business `@id`) + `BreadcrumbList`.
- The business `name` must match the Google Business Profile name exactly: "Zeferino's Precision Finish" (set 2026-12-19). The longer brand goes in `alternateName`.
- Service pages also carry `FAQPage` built from the visible questions.
- Licensing: no GC licence. Deck, stair and structural copy says permitted work is done under the licensed contractor.

## Crawling
- `robots.txt` allows everything except `/api/` and points to the sitemap.
- `/crm/` is sent with `X-Robots-Tag: noindex, nofollow` (and has a robots meta tag).
- `/index.html`, `/cleaning/index.html` and `/<service>/index.html` redirect (308) to the clean URL.
- `index (3).html` (an old copy of the site) and `scripts/` are excluded from deploys by `.vercelignore`.
- Eva's Expert Cleaning Services stays at `/cleaning/`, with its own canonical and content.

## Search engines
- Google Search Console: URL-prefix property https://www.zeferinosusa.com/ verified 2026-12-19 by file `google3f9841e9a31a1de5.html` (do not delete it). Domain property zeferinosusa.com is added but needs the TXT record at GoDaddy.
- IndexNow (Bing, Yandex): key file `bafc4673f7015cc375d8f871df65e45b.txt` at the site root.
