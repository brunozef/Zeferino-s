// Builds every indexable page of the site except the home page and /cleaning/:
// service pages, city pages, project pages, the builders page, the service-area
// page, 404.html, css/site.css and sitemap.xml.
// Run from the repository root:  node scripts/build-seo-pages.mjs
//
// Why: the home page is a single-page app with hash routes (#services, #project-...).
// Google ignores everything after "#", so those views are not separate URLs and
// cannot rank or be cited on their own. Each page built here is a real URL with its
// own title, description, canonical, H1, content, photos and structured data.
//
// Content rules (do not break them):
// - Only facts already verified: services, real project photos and their cities,
//   phone, email, service area. No street address, licence numbers, insurance
//   claims, ratings, review counts or years in business unless they are real and
//   documented. Projects done as a subcontractor say so.
// - Zeferino's installs (labor). It does not manufacture or sell cabinets, doors,
//   trim or flooring. Materials are supplied by the client, builder or supplier.
// - No deck building, window or exterior door installation pages: those were
//   removed from the services on purpose (licensing). See docs/ for details.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';
import { execSync } from 'node:child_process';

const SITE = 'https://www.zeferinosusa.com';
const NAME = "Zeferino's Precision Finish";          // must match Google Business Profile
const PHONE = '(239) 324-1224';
const TEL = '+12393241224';
const EMAIL = 'zeferinosprecisionfinish@gmail.com';
const IG = 'https://www.instagram.com/zeferinosprecisionfinish/';
const FB = 'https://www.facebook.com/profile.php?id=61594475332697';
const GMAPS = 'https://maps.google.com/?cid=7350958101376127604';
const BIZ_ID = SITE + '/#business';
const AREA = ['Fort Myers', 'Naples', 'Estero', 'Bonita Springs', 'Cape Coral', 'Sanibel Island', 'Punta Gorda', 'Port Charlotte', 'Babcock Ranch'];
const YEAR = new Date().getFullYear();
// First commit date of a file (used as the real upload date of a video).
const gitDate = f => { try { return execSync(`git log --diff-filter=A --format=%cs -- "${f}"`).toString().trim().split('\n').pop() || undefined; } catch { return undefined; } };

/* ---------- shared stylesheet: the home page's own styles + page rules ---------- */
const home = readFileSync('index.html', 'utf8');
const baseCss = home.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/url\(fonts\//g, 'url(/fonts/');
const pageCss = `
/* ---- generated pages ---- */
.svc-page .page-head h1{max-width:20ch}
.prose{max-width:68ch}
.prose p{margin:0 0 22px;font-size:17.5px;color:var(--ink)}
.prose h2{margin:0 0 26px}
.prose h3{font-family:var(--serif);font-weight:400;font-size:24px;margin:34px 0 14px}
.prose ul{margin:0 0 26px;padding-left:20px}.prose li{margin:0 0 8px}
.two{display:grid;grid-template-columns:1.25fr 1fr;gap:80px;align-items:start}
@media(max-width:900px){.two{grid-template-columns:1fr;gap:48px}}
.aside-box{background:var(--linen);border:1px solid var(--hair);padding:36px 34px}
.aside-box h2{font-size:28px;margin:0 0 18px}
.aside-box ul{list-style:none;margin:0 0 26px;padding:0}
.aside-box li{padding:10px 0;border-bottom:1px solid var(--hair);font-size:15.5px}
.aside-box .btn{width:100%;justify-content:center;margin-top:10px}
.answer{border-left:2px solid var(--brass);padding:4px 0 4px 26px;margin:0 0 44px;max-width:72ch}
.answer .kicker{margin-bottom:10px}
.answer p{font-family:var(--serif);font-size:21px;line-height:1.55;margin:0;color:var(--ink)}
.photo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:22px}
.photo-grid figure{margin:0}
.photo-grid .ph{position:relative;aspect-ratio:4/3;overflow:hidden;background:#ddd}
.photo-grid img{width:100%;height:100%;object-fit:cover}
.photo-grid figcaption{font-size:14px;color:var(--stone);margin-top:10px;line-height:1.5}
.photo-grid figcaption b{font-weight:500;color:var(--ink)}
.photo-grid.tall .ph{aspect-ratio:3/4}
.faq{max-width:820px}
.faq details{border-bottom:1px solid var(--hair);padding:22px 0}
.faq summary{cursor:pointer;font-family:var(--serif);font-size:22px;list-style:none}
.faq summary::-webkit-details-marker{display:none}
.faq details p{margin-top:12px;color:var(--stone)}
.svc-links{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px;list-style:none;margin:0;padding:0}
.svc-links a{display:block;padding:20px 22px;border:1px solid var(--hair-dark);text-decoration:none;font-family:var(--serif);font-size:20px;background:var(--paper);color:var(--ink);height:100%}
.svc-links a small{display:block;font-family:var(--sans);font-size:13.5px;color:var(--stone);margin-top:6px;line-height:1.45}
.svc-links a:hover{border-color:var(--brass)}
.svc-links a[aria-current]{background:var(--linen)}
.area-list{display:flex;flex-wrap:wrap;gap:10px 22px;list-style:none;margin:18px 0 0;padding:0;color:var(--stone)}
.area-list a{color:var(--ink)}
.proj-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:26px;list-style:none;margin:0;padding:0}
.proj-cards a{display:block;text-decoration:none;color:var(--ink);background:var(--paper);border:1px solid var(--hair)}
.proj-cards .ph{position:relative;aspect-ratio:4/3;overflow:hidden;background:#ddd}
.proj-cards img{width:100%;height:100%;object-fit:cover}
.proj-cards .t{padding:18px 20px 22px}
.proj-cards .t b{display:block;font-family:var(--serif);font-weight:400;font-size:21px;margin-bottom:6px}
.proj-cards .t span{font-size:14px;color:var(--stone)}
.proj-cards a:hover{border-color:var(--brass)}
.facts{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0;border-top:1px solid var(--hair)}
.facts li{padding:18px 0;border-bottom:1px solid var(--hair);font-size:15.5px}
.facts li b{display:block;font-size:12px;letter-spacing:.14em;text-transform:uppercase;font-weight:500;color:var(--stone);margin-bottom:6px}
.note-box{background:var(--linen);border:1px solid var(--hair);padding:22px 26px;font-size:15.5px;color:var(--stone);max-width:72ch}
form.estimate fieldset{border:0;margin:0;padding:0;grid-column:1/-1}
form.estimate legend{font-size:12px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:var(--stone);margin-bottom:10px}
form.estimate .checks{display:flex;flex-wrap:wrap;gap:10px 22px}
form.estimate .checks label{flex-direction:row;align-items:center;gap:8px;font-size:15px;letter-spacing:0;text-transform:none;font-weight:300;color:var(--ink)}
form.estimate .checks input{width:auto}
form.estimate .sent-msg{grid-column:1/-1;background:var(--linen);padding:14px 18px;color:var(--ink)}
@media(max-width:640px){form.estimate{padding:30px 22px;grid-template-columns:1fr}form.estimate label,form.estimate fieldset{grid-column:1/-1}}
.nf{padding:120px 0}
@media(max-width:640px){.answer{padding-left:18px}.answer p{font-size:18px}}
`;
mkdirSync('css', { recursive: true });
writeFileSync('css/site.css', baseCss.trim() + '\n' + pageCss);

/* ---------- project data: read js/projects.js, the same file the home page uses ---------- */
const projSrc = readFileSync('js/projects.js', 'utf8');
const { projects } = vm.runInNewContext(projSrc + '\n;({ projects });');
// Projects that get their own indexable page. Window and impact door projects stay on the
// home page gallery but are not promoted, because those services are not offered anymore.
const PROJECT_PAGES = ['fort-myers-crown-molding', 'north-forum-reserve', 'punta-gorda-deep-creek-cabinets', 'cape-coral',
  'sanibel-flooring', 'sanibel-handrail', 'sanibel-deck-railing', 'tampa', 'southaven-hospital'];
const PROJ = Object.fromEntries(projects.filter(p => PROJECT_PAGES.includes(p.id)).map(p => [p.id, p]));

// Extra, verified context per project page (from the project text and photos).
const PROJ_EXTRA = {
  'fort-myers-crown-molding': { h1: 'Crown molding and tray ceiling trim at Esplanade Lake Club, Fort Myers', services: ['crown-molding-installation', 'finish-carpentry-fort-myers', 'decorative-ceiling-beams', 'interior-trim-installation'], cityPage: 'finish-carpentry-fort-myers' },
  'north-forum-reserve': { h1: 'Interior doors, casing and handrail at North Forum Reserve, Fort Myers', services: ['interior-door-installation', 'door-and-window-casing', 'stair-and-handrail-installation', 'finish-carpentry-fort-myers'], cityPage: 'finish-carpentry-fort-myers' },
  'punta-gorda-deep-creek-cabinets': { h1: 'Kitchen cabinets and bathroom vanities in Deep Creek, Punta Gorda', services: ['kitchen-cabinet-installation', 'finish-carpentry-subcontractor'], cityPage: 'carpentry-punta-gorda-port-charlotte' },
  'cape-coral': { h1: 'Vinyl plank flooring and stairs in Cape Coral', services: ['vinyl-laminate-flooring-installation', 'stair-and-handrail-installation', 'baseboard-installation'], cityPage: 'carpentry-cape-coral' },
  'sanibel-flooring': { h1: 'Vinyl plank flooring throughout a Sanibel Island residence', services: ['vinyl-laminate-flooring-installation', 'baseboard-installation'], cityPage: 'carpentry-sanibel-island' },
  'sanibel-handrail': { h1: 'Exterior wood handrail on Sanibel Island', services: ['stair-and-handrail-installation', 'custom-carpentry-southwest-florida'], cityPage: 'carpentry-sanibel-island' },
  'sanibel-deck-railing': { h1: 'Deck railing repair on Sanibel Island', services: ['stair-and-handrail-installation', 'custom-carpentry-southwest-florida'], cityPage: 'carpentry-sanibel-island' },
  'tampa': { h1: 'Flex molding casing on arched openings, Tampa', services: ['door-and-window-casing', 'interior-trim-installation', 'trim-carpentry-naples'], cityPage: null },
  'southaven-hospital': { h1: 'Hospital interior finish carpentry, Southaven, Mississippi', services: ['shiplap-accent-wall-installation', 'decorative-ceiling-beams', 'door-and-window-casing', 'interior-trim-installation'], cityPage: null }
};

/* ---------- real project photos (captions as published on the site) ---------- */
const P = (file, caption, city) => ({ src: '/images/' + file, caption, city });
const ph = {
  fmTrayAfter: P('fort-myers-crown-02-after-tray-ceiling-crown.jpg', 'Tray ceiling with crown molding', 'Fort Myers, FL'),
  fmTrayBefore: P('fort-myers-crown-01-before-tray-ceiling.jpg', 'Before: tray ceiling without trim', 'Fort Myers, FL'),
  fmBay: P('fort-myers-crown-03-tray-ceiling-bay-windows.jpg', 'Tray ceiling with crown over a bay window', 'Fort Myers, FL'),
  fmFoyer: P('fort-myers-crown-04-foyer-triple-frame-ceiling.jpg', 'Foyer ceiling with three layered trim frames', 'Fort Myers, FL'),
  fmCoffer: P('fort-myers-crown-05-coffered-frame-detail.jpg', 'Layered frame ceiling detail', 'Fort Myers, FL'),
  fmHall: P('fort-myers-crown-06-hallway-frame-ceiling.jpg', 'Hallway ceiling with double trim frame', 'Fort Myers, FL'),
  fmGreat: P('fort-myers-crown-10-great-room-crown.jpg', 'Crown molding through the great room', 'Fort Myers, FL'),
  fmCorner: P('fort-myers-crown-13-crown-corner-detail.jpg', 'Crown molding returns on a wall column', 'Fort Myers, FL'),
  fmColumn: P('fort-myers-crown-14-crown-kitchen-column.jpg', 'Crown molding around a kitchen column', 'Fort Myers, FL'),
  fmBedroom: P('fort-myers-crown-09-bedroom-tray-crown.jpg', 'Bedroom tray ceiling with crown', 'Fort Myers, FL'),
  nfr02: P('north-forum-reserve/nfr-02.jpg', 'Hallway with casing on three door openings', 'Fort Myers, FL'),
  nfr03: P('north-forum-reserve/nfr-03.jpg', 'Hallway doors with casing, front door at the end', 'Fort Myers, FL'),
  nfr04: P('north-forum-reserve/nfr-04.jpg', 'Interior door and bifold closet doors with casing', 'Fort Myers, FL'),
  nfr05: P('north-forum-reserve/nfr-05.jpg', 'Bifold closet doors under a sloped ceiling', 'Fort Myers, FL'),
  nfr06: P('north-forum-reserve/nfr-06.jpg', 'Bifold closet door with casing beside a window', 'Fort Myers, FL'),
  nfr07: P('north-forum-reserve/nfr-07.jpg', 'Bedroom door and double bifold closet doors', 'Fort Myers, FL'),
  nfr10: P('north-forum-reserve/nfr-10.jpg', 'Wall-mounted wood handrail on the staircase', 'Fort Myers, FL'),
  pg01: P('punta-gorda-deep-creek-cabinets/pgdc-01.jpg', 'Tall oven cabinet with upper cabinets and crown', 'Punta Gorda, FL'),
  pg02: P('punta-gorda-deep-creek-cabinets/pgdc-02.jpg', 'Kitchen corner with wall cabinets and crown molding', 'Punta Gorda, FL'),
  pg03: P('punta-gorda-deep-creek-cabinets/pgdc-03.jpg', 'Staggered-height wall cabinets with crown', 'Punta Gorda, FL'),
  pg04: P('punta-gorda-deep-creek-cabinets/pgdc-04.jpg', 'Wall and base cabinets ready for the countertop', 'Punta Gorda, FL'),
  pg05: P('punta-gorda-deep-creek-cabinets/pgdc-05.jpg', 'Bathroom vanity wall with base cabinets and a tall linen cabinet', 'Punta Gorda, FL'),
  pg06: P('punta-gorda-deep-creek-cabinets/pgdc-06.jpg', 'Vanity base cabinet beside the bathroom door', 'Punta Gorda, FL'),
  ccBefore: P('cape-coral-01-stairs-before.jpg', 'Stairs before the work', 'Cape Coral, FL'),
  ccStairs: P('cape-coral-02-stairs-finished.jpg', 'Finished stairs with dark wood treads and white risers', 'Cape Coral, FL'),
  ccLiving: P('cape-coral-03-living-area.jpg', 'Open living area with vinyl plank flooring', 'Cape Coral, FL'),
  ccHall: P('cape-coral-05-hallway.jpg', 'Hallway with vinyl plank flooring', 'Cape Coral, FL'),
  ccCorner: P('cape-coral-07-bedroom-corner.jpg', 'Flooring and trim in a bedroom corner', 'Cape Coral, FL'),
  ccTop: P('cape-coral-08-stairs-top-view.jpg', 'Finished stairs seen from the hallway', 'Cape Coral, FL'),
  sbVinylPrep: P('sanibel-vinyl-01-prep-living-room.jpg', 'Preparation: sound membrane in the living room', 'Sanibel Island, FL'),
  sbVinylLiving: P('sanibel-vinyl-07-installed-living-room.jpg', 'Vinyl plank flooring installed in the living room', 'Sanibel Island, FL'),
  sbVinylWater: P('sanibel-vinyl-08-installed-living-water-view.jpg', 'Vinyl plank flooring in the living area with water view', 'Sanibel Island, FL'),
  sbVinylKitchen: P('sanibel-vinyl-11-installed-kitchen.jpg', 'Vinyl plank flooring installed in the kitchen', 'Sanibel Island, FL'),
  sbVinylHall: P('sanibel-vinyl-10-installed-hallway.jpg', 'Vinyl plank flooring installed in the hallway', 'Sanibel Island, FL'),
  sbRailBefore: P('sanibel-deck-railing-02-before-railing.jpg', 'Before: damaged railing section', 'Sanibel Island, FL'),
  sbRail: P('sanibel-deck-railing-03-after-railing.jpg', 'New deck railing section built and fitted', 'Sanibel Island, FL'),
  sbHandrail: P('sanibel-exterior-handrail/4EA3DBFF-8CCE-4055-ACD4-BB834CF81EDC_1_105_c.jpeg', 'Exterior wood handrail on stairs and porch', 'Sanibel Island, FL'),
  sbHandrail2: P('sanibel-exterior-handrail/6342C326-B229-47BE-9545-8562816ABA6C_1_105_c.jpeg', 'Exterior wood handrail along the porch', 'Sanibel Island, FL'),
  tpArch: P('tampa-flex-molding-01-arch-column.jpg', 'Flex molding casing on an arched opening', 'Tampa, FL'),
  tpKitchen: P('tampa-flex-molding-02-arch-kitchen.jpg', 'Arched opening to the kitchen', 'Tampa, FL'),
  tpDining: P('tampa-flex-molding-07-arch-dining.jpg', 'Arched opening to the dining area', 'Tampa, FL'),
  shBeam: P('southaven-hospital-01-ceiling-beam.jpg', 'Decorative ceiling beam', 'Southaven, MS'),
  shBeams: P('southaven-hospital-02-ceiling-beams-lobby.jpg', 'Decorative ceiling beams at the entrance', 'Southaven, MS'),
  shBeamDetail: P('southaven-hospital-03-beam-detail.jpg', 'Ceiling beam detail', 'Southaven, MS'),
  shBeamsShiplap: P('southaven-hospital-04-beams-shiplap-wall.jpg', 'Ceiling beams over a shiplap wall', 'Southaven, MS'),
  shSlat: P('southaven-hospital-05-slat-accent-wall.jpg', 'Wood slat accent wall', 'Southaven, MS'),
  shMolding: P('southaven-hospital-06-wall-molding.jpg', 'Picture-frame wall molding', 'Southaven, MS'),
  shPanels: P('southaven-hospital-07-wall-molding-panels.jpg', 'Wall molding panels', 'Southaven, MS'),
  shMoldHall: P('southaven-hospital-08-wall-molding-hallway.jpg', 'Wall molding along a hallway', 'Southaven, MS'),
  shCasing: P('southaven-hospital-11-door-casing.jpg', 'Door casing with shiplap surround', 'Southaven, MS'),
  shShiplap: P('southaven-hospital-12-shiplap-wall-in-progress.jpg', 'Shiplap wall during installation', 'Southaven, MS')
};

const FM_PROJECT = 'Our Fort Myers work includes crown molding, tray ceiling trim and layered frame ceilings installed in new construction homes at Esplanade Lake Club, from foyers and hallways to great rooms and bedrooms.';
const LABOR = "Zeferino's installs: we provide the labor and the finish. Cabinets, doors, trim and flooring are supplied by the homeowner, the builder or the supplier.";
const EST_FAQ = ['How do I get an estimate?', `Call or text ${PHONE}, email ${EMAIL}, or send the form on this page with the scope, the city and a few photos. Estimates are free.`];

/* ---------- pages ---------- */
// kind: 'service' | 'city' | 'hub'.  short: one-line summary used in link lists.
const pages = [
  /* ===== existing pages (kept, extended) ===== */
  {
    slug: 'finish-carpentry-fort-myers', kind: 'city', cityName: 'Fort Myers',
    nav: 'Finish Carpentry in Fort Myers', short: 'Crown, tray ceilings, doors, casing, stairs in Lee County',
    service: 'Finish carpentry',
    title: "Finish Carpentry in Fort Myers, FL | Zeferino's Precision Finish",
    description: `Finish carpentry in Fort Myers, FL: crown molding, tray ceiling trim, baseboards, interior doors, casing and stairs for homes and builders. Free estimates.`,
    h1: 'Finish carpentry in Fort Myers, FL',
    lead: 'Crown molding, tray ceiling trim, baseboards, casings, interior doors and stairs, installed for homeowners, builders and contractors in Fort Myers and across Lee County.',
    answer: `${NAME} is a finish carpentry company that installs crown molding, tray ceiling trim, baseboards, interior doors, casing, stairs and cabinets in Fort Myers, FL. It has completed new construction finish work at Esplanade Lake Club and North Forum Reserve in Fort Myers. Free estimates: ${PHONE}.`,
    area: ['Fort Myers'],
    intro: [
      `${NAME} installs the interior finish work that makes a house look complete: crown molding, ceiling trim, baseboards, door and window casing, interior doors, stairs and handrails. We work on new construction and on remodels in Fort Myers.`,
      FM_PROJECT,
      'At North Forum Reserve, also in Fort Myers, we installed prehung interior doors, bifold closet doors, door casing, the front entry door and a wall-mounted wood handrail on the stairs of a new construction home.',
      'For builders and general contractors we provide labor-only finish carpentry: you supply the materials and the schedule, we install. Homeowners get the same crew and the same attention to joints, alignment and clean transitions.'
    ],
    includes: ['Crown molding and tray ceiling trim', 'Layered frame ceiling trim', 'Baseboards and shoe molding', 'Interior doors, bifold doors and casing', 'Stair treads, risers and handrails', 'Kitchen cabinets and vanities (installation)'],
    photos: [ph.fmTrayAfter, ph.fmFoyer, ph.nfr03, ph.fmGreat, ph.nfr10, ph.fmColumn],
    photosTitle: 'Finish carpentry in Fort Myers',
    projects: ['fort-myers-crown-molding', 'north-forum-reserve'],
    faq: [
      ['Who installs crown molding and trim in Fort Myers?', `${NAME} installs crown molding, tray ceiling trim, baseboards, casing and interior doors in Fort Myers, for homeowners and as a labor-only subcontractor for builders.`],
      ['Do you work with builders and contractors in Lee County?', 'Yes. Our Fort Myers projects at Esplanade Lake Club and North Forum Reserve are new construction homes. We provide labor-only finish carpentry for builders, general contractors and millwork suppliers.'],
      ['Which nearby areas do you serve?', 'Fort Myers, Cape Coral, Estero, Bonita Springs, Sanibel Island, Naples, Punta Gorda, Port Charlotte and Babcock Ranch.'],
      EST_FAQ
    ]
  },
  {
    slug: 'trim-carpentry-naples', kind: 'city', cityName: 'Naples',
    nav: 'Trim Carpentry in Naples', short: 'Crown, baseboards, casing, wall molding in Collier County',
    service: 'Trim carpentry',
    title: "Trim Carpentry in Naples, FL | Zeferino's Precision Finish",
    description: `Trim carpentry in Naples, FL: crown molding, baseboards, door and window casing, wall molding, arched trim and cabinet installation. Free estimates: ${PHONE}.`,
    h1: 'Trim carpentry in Naples, FL',
    lead: 'Crown molding, baseboards, casings, wall molding and arched trim for homeowners, builders and contractors in Naples and Collier County.',
    answer: `${NAME} provides trim and finish carpentry in Naples, FL: crown molding, baseboards, door and window casing, wall molding, flex molding on arches, interior doors and cabinet installation, for homeowners and as a labor-only subcontractor for builders. Free estimates: ${PHONE}.`,
    area: ['Naples'],
    intro: [
      `Naples is part of our regular service area. ${NAME} installs interior trim for homes being built or remodeled: crown molding, baseboards, door and window casing, wall molding and flex molding on arched openings.`,
      'Trim is where small errors show. We focus on tight miters and copes, consistent reveals on casings, and baseboards that run clean along walls and floors, so the trim is ready for paint.',
      'Builders and general contractors can book us for labor-only trim and cabinet installation. The photos below are from our projects in Southwest Florida and beyond; each caption shows where the work was done.'
    ],
    includes: ['Crown molding', 'Baseboards and shoe molding', 'Door and window casing', 'Picture-frame wall molding and paneling', 'Flex molding on arched openings', 'Interior doors and cabinet installation'],
    photos: [ph.fmTrayAfter, ph.tpArch, ph.fmCorner, ph.ccCorner, ph.shMolding, ph.fmFoyer],
    photosTitle: 'Trim work from our projects',
    projects: ['fort-myers-crown-molding', 'tampa', 'southaven-hospital'],
    faq: [
      ['Who provides finish carpentry in Naples?', `${NAME} provides finish and trim carpentry in Naples: crown molding, baseboards, casing, wall molding, arched trim, interior doors and cabinet installation.`],
      ['Can you match the trim already in my home?', 'Tell us about the existing profiles and send photos. We review the scope with you before the free estimate.'],
      ['Do you work with builders in Collier County?', 'Yes. We work labor-only for builders, general contractors and cabinet and millwork suppliers: you supply the materials, we install.'],
      EST_FAQ
    ]
  },
  {
    slug: 'crown-molding-installation', kind: 'service',
    nav: 'Crown Molding Installation', short: 'Tray ceilings, layered frames, columns',
    service: 'Crown molding installation',
    title: "Crown Molding Installation in Fort Myers & Naples | Zeferino's",
    description: `Crown molding installation in Southwest Florida: tray ceilings, layered frame ceilings and crown in every room. Fort Myers, Naples and nearby. Free estimates.`,
    h1: 'Crown molding installation in Southwest Florida',
    lead: 'Crown molding and ceiling trim cut and fitted to every corner, for new construction and remodels in Fort Myers, Naples and the surrounding area.',
    answer: `${NAME} installs crown molding in Fort Myers, Naples and Southwest Florida, including crown on tray ceilings, layered frame ceilings, columns and kitchens. It works for homeowners and as a labor-only installer for builders. Free estimates: ${PHONE}.`,
    area: AREA,
    intro: [
      'Crown molding is cut to the angle of each wall and ceiling, coped or mitered at every corner and fitted so the joints close cleanly. We install crown in single rooms and throughout whole homes, including tray ceilings, columns and wall returns.',
      FM_PROJECT,
      'We install for homeowners and work labor-only for builders, general contractors and millwork suppliers.'
    ],
    includes: ['Crown molding in living areas, bedrooms and hallways', 'Tray ceiling crown and trim', 'Layered frame ceilings', 'Crown around columns and wall returns', 'Crown in kitchens and on cabinets'],
    photos: [ph.fmTrayBefore, ph.fmTrayAfter, ph.fmBay, ph.fmBedroom, ph.fmCorner, ph.fmColumn],
    photosTitle: 'Crown molding in Fort Myers',
    projects: ['fort-myers-crown-molding'],
    faq: [
      ['Who installs crown molding near me in Southwest Florida?', `${NAME} installs crown molding in Fort Myers, Naples, Estero, Bonita Springs, Cape Coral, Sanibel Island and nearby communities.`],
      ['Do you install crown molding on tray ceilings?', 'Yes. Our Fort Myers projects include crown on octagonal and rectangular tray ceilings and layered frame ceilings.'],
      ['Do you supply the crown molding?', 'We install. The molding is supplied by you, your builder or your supplier, and we can tell you how much to order for the rooms.'],
      EST_FAQ
    ]
  },
  {
    slug: 'baseboard-installation', kind: 'service',
    nav: 'Baseboard Installation', short: 'Baseboards, shoe molding, after new floors',
    service: 'Baseboard installation',
    title: "Baseboard Installation in Fort Myers & Naples, FL | Zeferino's",
    description: `Baseboard installation in Southwest Florida: new baseboards and shoe molding with tight joints and clean transitions, for new floors, remodels and new construction.`,
    h1: 'Baseboard installation in Southwest Florida',
    lead: 'New baseboards with tight joints and seamless transitions room to room, for new construction, remodels and new floors.',
    answer: `${NAME} installs baseboards and shoe molding in Fort Myers, Naples and Southwest Florida, including new baseboards after vinyl plank or laminate flooring, and labor-only baseboard installation for builders. Free estimates: ${PHONE}.`,
    area: AREA,
    intro: [
      'Baseboards finish the line where wall meets floor. We install new baseboards and shoe molding with coped or mitered inside corners, clean outside corners and neat returns at door casings.',
      'Baseboards are often replaced together with a new floor. We also install vinyl plank and laminate flooring, so the floor and the trim can be planned as one job.',
      'For builders and general contractors we provide labor-only baseboard and trim installation on new construction.'
    ],
    includes: ['New baseboards in any room', 'Shoe molding and quarter round', 'Baseboards after new flooring', 'Returns at door casings', 'Labor-only baseboards for builders'],
    photos: [ph.ccCorner, ph.ccHall, ph.shCasing, ph.sbVinylHall],
    photosTitle: 'Baseboards and trim from our projects',
    projects: ['cape-coral', 'sanibel-flooring'],
    faq: [
      ['Can you install baseboards after new flooring?', 'Yes. We install vinyl plank and laminate flooring as well, so the floor and the baseboards can be done as one job.'],
      ['Who installs baseboards and crown molding near me?', `${NAME} installs both in Fort Myers, Naples, Estero, Bonita Springs, Cape Coral, Sanibel Island and nearby communities.`],
      EST_FAQ
    ]
  },
  {
    slug: 'interior-trim-installation', kind: 'service',
    nav: 'Interior Trim Installation', short: 'Complete trim packages, new construction',
    service: 'Interior trim installation',
    title: "Interior Trim Installation in Southwest Florida | Zeferino's",
    description: `Interior trim installation in Fort Myers and Naples: crown, baseboards, casing, wall molding, arches and doors. New construction trim for builders.`,
    h1: 'Interior trim installation',
    lead: 'Crown, baseboards, casings, wall molding, arches and interior doors, installed as one complete trim package for homes and builders in Southwest Florida.',
    answer: `${NAME} installs complete interior trim packages (crown, baseboards, casing, interior doors, wall molding and arched trim) on new construction and remodels in Southwest Florida, including labor-only new construction trim for builders. Free estimates: ${PHONE}.`,
    area: AREA,
    intro: [
      'Interior trim covers every piece that frames a room: crown molding at the ceiling, baseboards at the floor, casing around doors and windows, wall molding and paneling, and curved casing on arched openings. We install the full package or any part of it.',
      'Our work includes crown and tray ceiling trim in Fort Myers, flex molding casing on arched openings in Tampa, and picture-frame wall molding, shiplap and door casing on a commercial interior in Southaven, Mississippi.',
      'On new construction we work house by house behind the builder schedule, labor-only, with materials supplied by the builder or the millwork supplier.'
    ],
    includes: ['Crown molding and ceiling trim', 'Baseboards and shoe molding', 'Door and window casing', 'Interior doors', 'Picture-frame wall molding, paneling and shiplap', 'Flex molding on arched openings'],
    photos: [ph.fmFoyer, ph.tpArch, ph.shMolding, ph.shCasing, ph.nfr02, ph.tpKitchen],
    photosTitle: 'Interior trim from our projects',
    projects: ['north-forum-reserve', 'fort-myers-crown-molding', 'tampa', 'southaven-hospital'],
    faq: [
      ['Do you do new construction trim carpentry?', 'Yes. Our Fort Myers projects at Esplanade Lake Club and North Forum Reserve are new construction homes.'],
      ['Do you install trim on arched openings?', 'Yes. We fit flex molding casing to the curve of each arch.'],
      ['Do you work on commercial interiors?', 'Our projects include interior finish carpentry at a hospital in the Memphis area: wall molding, shiplap, ceiling beams and door casing.'],
      EST_FAQ
    ]
  },
  {
    slug: 'custom-carpentry-southwest-florida', kind: 'service',
    nav: 'Custom Carpentry in Southwest Florida', short: 'Accent walls, beams, arches, handrails',
    service: 'Custom carpentry',
    title: "Custom Carpentry in Southwest Florida | Zeferino's Precision Finish",
    description: `Custom carpentry in Southwest Florida: accent walls, paneling, decorative beams, arched trim, stairs and handrails. Fort Myers, Naples, Sanibel. Free estimates.`,
    h1: 'Custom carpentry in Southwest Florida',
    lead: 'Accent walls, wall paneling, decorative beams, arched openings, stairs and handrails: the details that give a room character.',
    answer: `${NAME} installs custom finish details in Southwest Florida: wood slat accent walls, shiplap and paneling, decorative ceiling beams, layered ceiling trim, arched trim, stairs and handrails. Free estimates: ${PHONE}.`,
    area: AREA,
    intro: [
      `Beyond standard trim, ${NAME} builds the project-specific details that change how a room feels: wood slat accent walls, picture-frame wall molding and shiplap, decorative ceiling beams, flex molding on arches, stairs and handrails.`,
      'In Southwest Florida our work includes layered frame ceilings in Fort Myers, stairs with new treads and risers in Cape Coral, and an exterior wood handrail and a rebuilt deck railing section on Sanibel Island.',
      'Tell us what you have in mind, with photos or plans, and we will review the scope with you before the free estimate.'
    ],
    includes: ['Wood slat accent walls', 'Wall paneling, picture-frame molding and shiplap', 'Decorative ceiling beams', 'Layered frame ceilings', 'Flex molding on arched openings', 'Stairs, interior and exterior handrails'],
    photos: [ph.shSlat, ph.shBeams, ph.fmFoyer, ph.ccStairs, ph.sbHandrail, ph.sbRail],
    photosTitle: 'Custom carpentry from our projects',
    projects: ['southaven-hospital', 'fort-myers-crown-molding', 'cape-coral', 'sanibel-handrail'],
    faq: [
      ['What kind of custom carpentry do you do?', 'Accent walls, wall paneling, decorative beams, layered ceiling trim, arched openings, stairs and handrails.'],
      ['Do you build furniture or cabinets in a shop?', 'No. We are installers: we build and fit finish details on site. Cabinets and millwork come from your supplier.'],
      EST_FAQ
    ]
  },

  /* ===== new service pages ===== */
  {
    slug: 'kitchen-cabinet-installation', kind: 'service',
    nav: 'Kitchen Cabinet & Vanity Installation', short: 'Kitchen cabinets, vanities, crown on cabinets',
    service: 'Cabinet installation',
    title: "Kitchen Cabinet Installation in Fort Myers & Naples | Zeferino's",
    description: `Kitchen cabinet and vanity installation in Fort Myers, Naples and SW Florida: set level and ready for countertops. Labor-only for builders and suppliers.`,
    h1: 'Kitchen cabinet and bathroom vanity installation',
    lead: 'Base, wall and tall cabinets, bathroom vanities and cabinet crown, set level and ready for countertops, for homeowners, builders and cabinet suppliers in Southwest Florida.',
    answer: `${NAME} installs kitchen cabinets and bathroom vanities in Fort Myers, Naples, Cape Coral, Punta Gorda and Southwest Florida. It is a labor-only installer: the cabinets come from the homeowner, builder or cabinet supplier. Recent work: a new construction home in Deep Creek, Punta Gorda. Free estimates: ${PHONE}.`,
    area: AREA,
    intro: [
      'A cabinet job is judged by what happens next: the countertop template, the appliance fit and the doors lining up. We set base cabinets level and in plane, hang wall cabinets on a straight line, scribe fillers and panels to the walls, and finish with crown and trim where the design calls for it.',
      'In a new construction home in Deep Creek, Punta Gorda, we installed white shaker kitchen base and wall cabinets with crown on top, staggered-height wall cabinets, a tall oven cabinet and the bathroom vanities with a tall linen cabinet, all set level and ready for countertops.',
      LABOR + ' We work with cabinet dealers and manufacturers who need an installation crew, and with builders and remodelers.'
    ],
    sections: [
      ['Bathroom vanity installation', 'Vanities are set to the planned height, leveled, and fastened to the wall with the plumbing openings cut cleanly, so the plumber and the top installer can finish without rework. Tall linen cabinets and side panels are scribed to the wall.'],
      ['For cabinet suppliers and builders', 'Send the cabinet layout, the delivery date and the job address. We confirm the scope, check the delivery against the layout and install on your schedule. We do not sell cabinets and we do not compete with your showroom.']
    ],
    includes: ['Kitchen base, wall and tall cabinets', 'Bathroom vanities and linen cabinets', 'Fillers, panels and scribe molding', 'Crown molding on cabinets', 'Labor-only for builders and suppliers'],
    photos: [ph.pg02, ph.pg01, ph.pg03, ph.pg04, ph.pg05, ph.pg06],
    photosTall: true,
    photosTitle: 'Cabinet installation in Punta Gorda',
    projects: ['punta-gorda-deep-creek-cabinets'],
    faq: [
      ['Who installs kitchen cabinets in Fort Myers, Florida?', `${NAME} installs kitchen cabinets and vanities in Fort Myers, Naples, Cape Coral, Estero, Bonita Springs, Punta Gorda and nearby communities, as a labor-only installer.`],
      ['Are there labor-only cabinet installers in Southwest Florida?', `Yes. ${NAME} installs cabinets labor-only for homeowners, builders, remodelers and cabinet suppliers. You supply the cabinets and hardware; we install them.`],
      ['Do you sell or build cabinets?', 'No. We install cabinets supplied by you, your builder or your cabinet dealer.'],
      ['Do you install countertops or plumbing?', 'No. We leave the cabinets level and ready for the countertop template; countertops and plumbing are done by those trades.'],
      EST_FAQ
    ]
  },
  {
    slug: 'interior-door-installation', kind: 'service',
    nav: 'Interior Door Installation', short: 'Prehung, bifold and closet doors',
    service: 'Interior door installation',
    title: "Interior Door Installation in Southwest Florida | Zeferino's",
    description: `Interior door installation in Fort Myers, Naples and SW Florida: prehung doors, bifold and closet doors, casing and hardware. Homeowners and builders.`,
    h1: 'Interior door installation in Southwest Florida',
    lead: 'Prehung interior doors, bifold and closet doors, casing and hardware, hung plumb with even gaps, for new construction and remodels.',
    answer: `${NAME} installs interior doors in Fort Myers, Naples and Southwest Florida: prehung doors, bifold closet doors, door casing and hardware. Recent work: a new construction home at North Forum Reserve in Fort Myers. Free estimates: ${PHONE}.`,
    area: AREA,
    intro: [
      'An interior door should swing freely, latch without a push and show the same gap from top to bottom. We set prehung units plumb and square in the opening, shim at the hinges and the strike, and finish with casing on both sides.',
      'At North Forum Reserve in Fort Myers we installed the prehung interior doors, bifold closet doors (including doors under a sloped ceiling), the door casing throughout and the wall-mounted handrail on the stairs of a new construction home.',
      LABOR
    ],
    includes: ['Prehung interior doors', 'Bifold and closet doors', 'Door casing, both sides', 'Hinges, locksets and door stops', 'Door replacement in existing homes'],
    photos: [ph.nfr04, ph.nfr02, ph.nfr07, ph.nfr05, ph.nfr06, ph.nfr03],
    photosTall: true,
    photosTitle: 'Interior doors in Fort Myers',
    projects: ['north-forum-reserve'],
    faq: [
      ['Do you install exterior or impact doors?', 'No. Our door work is interior doors, closet doors and their casing and hardware.'],
      ['Can you replace old interior doors in an existing home?', 'Yes. Send photos of the doors and the openings and we will review the scope with you.'],
      ['Do you work for builders?', 'Yes. We install doors and casing labor-only on new construction, with doors supplied by the builder or the millwork supplier.'],
      EST_FAQ
    ]
  },
  {
    slug: 'door-and-window-casing', kind: 'service',
    nav: 'Door & Window Casing', short: 'Interior casing, arched casing, window trim',
    service: 'Door and window casing installation',
    title: "Door and Window Casing Installation in SW Florida | Zeferino's",
    description: `Door and window casing in Fort Myers, Naples and SW Florida: straight and arched casing, interior window trim and stools, tight miters, even reveals.`,
    h1: 'Door and window casing installation',
    lead: 'Interior door casing, window casing and stools, and flex molding on arched openings, with tight miters and the same reveal all around.',
    answer: `${NAME} installs interior door and window casing in Fort Myers, Naples and Southwest Florida, including flex molding casing on arched openings. Its casing work can be seen in Fort Myers, Tampa and a commercial interior in Southaven, Mississippi. Free estimates: ${PHONE}.`,
    area: AREA,
    intro: [
      'Casing is the trim people look at most. We keep the same reveal on the jamb all the way around, close the miters tight, and make the casing meet the baseboard cleanly at the floor.',
      'Our casing work includes door casing throughout a new construction home at North Forum Reserve in Fort Myers, flex molding casing bent to the curve of each arched opening in a Tampa residence, and door casing with a shiplap surround on a hospital interior in Southaven, Mississippi.',
      'Window casing here means interior trim around windows that are already installed: casing, stools and aprons. We do not install windows.'
    ],
    includes: ['Interior door casing', 'Interior window casing, stools and aprons', 'Flex molding casing on arched openings', 'Head casing and decorative caps', 'Casing to match existing profiles'],
    photos: [ph.nfr02, ph.tpArch, ph.shCasing, ph.tpDining, ph.nfr06, ph.tpKitchen],
    photosTitle: 'Casing from our projects',
    projects: ['north-forum-reserve', 'tampa', 'southaven-hospital'],
    faq: [
      ['Can you trim an arched opening?', 'Yes. We use flex molding that bends to the curve of the arch and joins the straight casing without a visible break.'],
      ['Do you install windows?', 'No. We install interior trim around existing windows.'],
      EST_FAQ
    ]
  },
  {
    slug: 'stair-and-handrail-installation', kind: 'service',
    nav: 'Stairs & Handrail Installation', short: 'Treads, risers, interior and exterior handrails',
    service: 'Stair finishing and handrail installation',
    title: "Stair and Handrail Installation in SW Florida | Zeferino's",
    description: `Stair finishing and handrail installation in Fort Myers, Cape Coral, Sanibel and Southwest Florida: new treads and risers, wall-mounted and exterior wood handrails.`,
    h1: 'Stair finishing and handrail installation',
    lead: 'New treads and risers over existing stairs, wall-mounted handrails and exterior wood handrails, finished with clean, tight joints.',
    answer: `${NAME} finishes stairs (new treads and risers) and installs handrails in Fort Myers, Cape Coral, Sanibel Island and Southwest Florida. Its work includes stairs with dark wood treads and white risers in Cape Coral and an exterior wood handrail on Sanibel Island. Free estimates: ${PHONE}.`,
    area: AREA,
    intro: [
      'Stairs combine the hardest cuts in a house: every tread and riser is scribed to the walls and stringers, and the nosing has to line up from bottom to top. In Cape Coral we refinished a staircase with dark wood treads and white risers to match a new vinyl plank floor.',
      'We install wall-mounted wood handrails on interior stairs, as in a new construction home at North Forum Reserve in Fort Myers, and exterior wood handrails on stairs and porches, as on a residential property on Sanibel Island.',
      'On Sanibel we also rebuilt a damaged section of deck railing on a raised home, as a subcontractor for another company. Structural stair or deck framing is not part of our scope.'
    ],
    includes: ['New stair treads and risers', 'Stair nosing and skirt trim', 'Wall-mounted interior handrails', 'Exterior wood handrails', 'Railing section repair (non-structural)', 'Stairs matched to new flooring'],
    photos: [ph.ccBefore, ph.ccStairs, ph.ccTop, ph.nfr10, ph.sbHandrail, ph.sbRail],
    photosTitle: 'Stairs and handrails from our projects',
    projects: ['cape-coral', 'north-forum-reserve', 'sanibel-handrail', 'sanibel-deck-railing'],
    faq: [
      ['Can you put new treads on my existing stairs?', 'Yes. In Cape Coral we finished a staircase with new dark wood treads and white risers to go with a new floor.'],
      ['Who installs handrails in Sanibel Island?', `${NAME} has installed an exterior wood handrail on stairs and a porch on Sanibel Island and repaired a deck railing section there.`],
      ['Do you build decks or structural stairs?', 'No. We do finish work on stairs and handrails; structural framing is done by a licensed contractor.'],
      EST_FAQ
    ]
  },
  {
    slug: 'shiplap-accent-wall-installation', kind: 'service',
    nav: 'Shiplap, Accent Walls & Paneling', short: 'Shiplap, slat walls, picture-frame molding',
    service: 'Shiplap and accent wall installation',
    title: "Shiplap & Accent Wall Installation in SW Florida | Zeferino's",
    description: `Shiplap, wood slat accent walls, wall paneling and picture-frame molding in Fort Myers, Naples and SW Florida, for homes and commercial interiors.`,
    h1: 'Shiplap, accent walls and wall paneling',
    lead: 'Shiplap, wood slat accent walls, picture-frame wall molding and paneling, laid out so the lines stay straight and the spacing stays even across the wall.',
    answer: `${NAME} installs shiplap, wood slat accent walls, wall paneling and picture-frame wall molding in Fort Myers, Naples and Southwest Florida. Its work includes a slat accent wall, shiplap walls and wall molding on a hospital interior in Southaven, Mississippi. Free estimates: ${PHONE}.`,
    area: AREA,
    intro: [
      'An accent wall depends on layout more than on material. Before the first board goes up we find the level line, plan the spacing so the last board is not a sliver, and work out how the boards meet outlets, windows and corners.',
      'On a hospital interior in Southaven, Mississippi, we installed a wood slat accent wall, shiplap walls, picture-frame wall molding along the hallways and decorative ceiling beams.',
      'At home the same work suits a living room or bedroom feature wall, a dining room with wall molding, or shiplap in a hallway or entry.'
    ],
    includes: ['Shiplap walls and ceilings sections', 'Vertical wood slat accent walls', 'Picture-frame wall molding', 'Accent walls for homes and commercial interiors'],
    photos: [ph.shSlat, ph.shShiplap, ph.shMolding, ph.shPanels, ph.shBeamsShiplap, ph.shMoldHall],
    photosTitle: 'Accent walls and paneling',
    projects: ['southaven-hospital'],
    faq: [
      ['Do you install accent walls in homes?', 'Yes. Most of our work is residential; the photos here are from a commercial project that shows the same techniques.'],
      ['Do you paint the wall after installation?', 'We leave the work ready for paint. Painting is done by your painter.'],
      EST_FAQ
    ]
  },
  {
    slug: 'decorative-ceiling-beams', kind: 'service',
    nav: 'Decorative Ceiling Beams & Ceiling Trim', short: 'Beams, tray ceilings, layered frames',
    service: 'Decorative ceiling beam installation',
    title: "Decorative Ceiling Beams & Ceiling Trim in SW Florida | Zeferino's",
    description: `Decorative ceiling beams, tray ceiling trim and layered frame ceilings installed in Fort Myers, Naples and Southwest Florida, for homes and commercial interiors.`,
    h1: 'Decorative ceiling beams and ceiling trim',
    lead: 'Non-structural decorative beams, tray ceiling trim and layered frame ceilings that give a room depth and structure.',
    answer: `${NAME} installs decorative (non-structural) ceiling beams, tray ceiling trim and layered frame ceilings in Fort Myers, Naples and Southwest Florida. Examples: layered frame ceilings at Esplanade Lake Club in Fort Myers and ceiling beams on a hospital interior in Southaven, Mississippi. Free estimates: ${PHONE}.`,
    area: AREA,
    intro: [
      'Decorative beams are boxed and fitted to the ceiling so they read as solid timber, with the spacing laid out to the room. Ceiling trim works the same way: we build layered frames and tray ceiling trim so every line runs parallel to the walls.',
      'In Fort Myers we built triple and double layered frame ceilings in foyers and hallways and crown on tray ceilings at Esplanade Lake Club. In Southaven, Mississippi, we installed decorative ceiling beams at a hospital entrance, over a shiplap wall.',
      'These beams are decorative and carry no load.'
    ],
    includes: ['Decorative box beams', 'Tray ceiling trim and crown', 'Layered frame and coffered-style ceilings', 'Beams over accent walls', 'Ceiling trim for homes and commercial interiors'],
    photos: [ph.shBeams, ph.fmFoyer, ph.shBeam, ph.fmCoffer, ph.shBeamDetail, ph.fmHall],
    photosTitle: 'Ceiling beams and ceiling trim',
    projects: ['southaven-hospital', 'fort-myers-crown-molding'],
    faq: [
      ['Are the beams structural?', 'No. These are decorative beams fastened to the ceiling. Structural beams are designed and installed by a licensed contractor.'],
      ['Can you add trim to an existing tray ceiling?', 'Yes. Most of our Fort Myers ceiling work is crown and frames added to tray ceilings.'],
      EST_FAQ
    ]
  },
  {
    slug: 'vinyl-laminate-flooring-installation', kind: 'service',
    nav: 'Vinyl & Laminate Flooring', short: 'Underlayment, vinyl plank, laminate',
    service: 'Vinyl and laminate flooring installation',
    title: "Vinyl Plank & Laminate Flooring Installation SW Florida | Zeferino's",
    description: `Vinyl plank and laminate flooring installation in Cape Coral, Sanibel, Fort Myers and Southwest Florida: underlayment, flooring, baseboards and stairs as one job.`,
    h1: 'Vinyl plank and laminate flooring installation',
    lead: 'Underlayment and sound membrane, vinyl plank and laminate flooring, then baseboards and stairs, planned as one job.',
    answer: `${NAME} installs vinyl plank and laminate flooring in Cape Coral, Sanibel Island, Fort Myers and Southwest Florida, together with baseboards and stair treads. Its projects include a full residence on Sanibel Island and a home with new stairs in Cape Coral. Free estimates: ${PHONE}.`,
    area: AREA,
    intro: [
      'Flooring is only as flat as what is under it. We prepare the subfloor and lay the underlayment or sound membrane first, then plan the plank layout so the rows run straight through doorways and the end joints stay staggered.',
      'On Sanibel Island we installed vinyl plank flooring throughout a residence, from the sound membrane to the finished floor in the living area, bedroom, kitchen and hallway. In Cape Coral we installed vinyl plank throughout a home and finished the stairs with dark wood treads and white risers.',
      'Because we are finish carpenters, the baseboards, transitions and stairs are done by the same crew. ' + LABOR
    ],
    includes: ['Subfloor check and underlayment', 'Sound membrane', 'Vinyl plank flooring', 'Laminate flooring', 'Baseboards, shoe molding and transitions', 'Stair treads to match'],
    photos: [ph.sbVinylPrep, ph.sbVinylLiving, ph.sbVinylWater, ph.sbVinylKitchen, ph.ccLiving, ph.ccHall],
    photosTitle: 'Flooring from our projects',
    projects: ['sanibel-flooring', 'cape-coral'],
    faq: [
      ['Do you install hardwood or tile?', 'Our flooring work is vinyl plank and laminate.'],
      ['Can you install the baseboards too?', 'Yes. Baseboards, shoe molding and stair treads are part of our finish carpentry work.'],
      EST_FAQ
    ]
  },
  {
    slug: 'finish-carpentry-subcontractor', kind: 'builders',
    nav: 'For Builders: Trim & Cabinet Subcontractor', short: 'Labor-only trim, doors and cabinets',
    service: 'Finish carpentry subcontracting',
    title: "Trim & Cabinet Installation Subcontractor, SW Florida | Zeferino's",
    description: `Labor-only finish carpentry and cabinet installation subcontractor for builders, GCs and cabinet suppliers in SW Florida: trim, doors, cabinets, stairs.`,
    h1: 'Finish carpentry and cabinet installation subcontractor',
    lead: 'Labor-only trim, interior doors, cabinets, stairs and finish details for builders, general contractors, remodelers, cabinet manufacturers and millwork suppliers in Southwest Florida.',
    answer: `${NAME} (Zeferino's Inc.) is a labor-only finish carpentry and cabinet installation subcontractor in Southwest Florida. It installs trim, baseboards, crown molding, interior doors, casing, cabinets, vanities and stair finishes for builders, general contractors and cabinet and millwork suppliers, with materials supplied by the contractor. Contact: ${PHONE}.`,
    area: AREA,
    intro: [
      "Zeferino's Inc. is a finish carpentry company that works as a subcontractor. We install; you or your supplier provide the materials. That keeps our price to labor and keeps the material choice with you.",
      'Our new construction work includes crown and layered ceiling trim at Esplanade Lake Club and doors, casing and a stair handrail at North Forum Reserve, both in Fort Myers, and kitchen cabinets and vanities in a new home in Deep Creek, Punta Gorda. We have also worked as a subcontractor for other companies on Sanibel Island, and on a commercial hospital interior in Southaven, Mississippi.',
      'Send us the plans, the scope and the schedule. We confirm what is included, the start date and the crew, and we review the finished work with your superintendent before closing out.'
    ],
    sections: [
      ['What we install', 'Baseboards, shoe molding and casing; crown molding and tray ceiling trim; interior doors, bifold doors and hardware; kitchen cabinets, vanities, fillers and cabinet crown; stair treads, risers and handrails; shiplap, wall molding, accent walls and decorative beams; vinyl plank and laminate flooring.'],
      ['How we work with you', 'Labor-only pricing per house, per unit or per scope. Materials are delivered by the builder or supplier. We check deliveries against the plans before we start, keep the job site clean, and leave the work ready for paint, countertops or the next trade.'],
      ['Who we work for', 'Home builders, general contractors, remodeling companies, cabinet dealers and manufacturers, and millwork and door suppliers who need an installation crew in Lee, Collier and Charlotte counties.']
    ],
    includes: ['Labor-only installation', 'Trim packages and interior doors', 'Cabinets and vanities', 'Stairs and handrails', 'Residential and light commercial interiors', 'Lee, Collier and Charlotte counties'],
    photos: [ph.fmFoyer, ph.nfr02, ph.pg02, ph.fmTrayAfter, ph.shSlat, ph.pg05],
    photosTitle: 'Work for builders and contractors',
    projects: ['fort-myers-crown-molding', 'north-forum-reserve', 'punta-gorda-deep-creek-cabinets', 'southaven-hospital'],
    faq: [
      ['Where can I find a trim carpentry subcontractor in Southwest Florida?', `${NAME} is a labor-only trim and finish carpentry subcontractor serving Fort Myers, Naples, Estero, Bonita Springs, Cape Coral, Sanibel Island, Punta Gorda, Port Charlotte and Babcock Ranch. Call ${PHONE} or send the form on this page.`],
      ['Do you supply materials?', 'No. We are labor-only. Trim, doors, cabinets and flooring are supplied by the builder, the contractor or the supplier.'],
      ['Can you provide documents for our vendor file?', 'Ask for the documents your vendor file needs and we will send current copies of the company documents we hold.'],
      ['Do you hire subcontractors?', 'No. This page is for companies that want to hire us for installation work.'],
      ['How do you price new construction?', 'Per house, per unit or per scope, from the plans and the trim or cabinet schedule. Send them with the form and we will reply with a labor price.']
    ]
  },

  /* ===== new city pages (only cities with real projects) ===== */
  {
    slug: 'carpentry-sanibel-island', kind: 'city', cityName: 'Sanibel Island',
    nav: 'Finish Carpentry on Sanibel Island', short: 'Flooring, handrails, railing repair',
    service: 'Finish carpentry',
    title: "Finish Carpentry & Flooring on Sanibel Island, FL | Zeferino's",
    description: `Finish carpentry on Sanibel Island, FL: vinyl plank flooring, exterior wood handrails, railing repair, trim, doors and cabinets. Free estimates.`,
    h1: 'Finish carpentry and flooring on Sanibel Island',
    lead: 'Vinyl plank flooring, exterior wood handrails, railing repair, trim, interior doors and cabinets for homes on Sanibel Island.',
    answer: `${NAME} has completed finish carpentry projects on Sanibel Island, FL: vinyl plank flooring throughout a residence, an exterior wood handrail on stairs and a porch, and a deck railing repair on a raised home. Free estimates: ${PHONE}.`,
    area: ['Sanibel Island'],
    intro: [
      'Sanibel homes are often raised, with exterior stairs, porches and decks, and many interiors are being redone. Our Sanibel work reflects that: interior floors, exterior handrails and railing repair.',
      'In one residence we installed vinyl plank flooring throughout, starting with a sound membrane and finishing in the living area with its water view, the bedroom, the kitchen and the hallway. On another property we installed an exterior wood handrail on the stairs and porch.',
      'We also rebuilt a damaged section of deck railing on a raised home, with new wood railing and balusters fitted to the existing rails and stairs, working as a subcontractor for another company.',
      'Inside, we install the same trim, doors and cabinets we install across Southwest Florida. Sanibel is reached from Fort Myers over the Sanibel Causeway, and it is part of our regular service area.'
    ],
    includes: ['Vinyl plank and laminate flooring', 'Exterior wood handrails', 'Railing section repair (non-structural)', 'Baseboards and trim', 'Interior doors and casing', 'Cabinet installation'],
    photos: [ph.sbVinylWater, ph.sbHandrail, ph.sbRail, ph.sbVinylKitchen, ph.sbHandrail2, ph.sbRailBefore],
    photosTitle: 'Our work on Sanibel Island',
    projects: ['sanibel-flooring', 'sanibel-handrail', 'sanibel-deck-railing'],
    faq: [
      ['Who installs decks and railings in Sanibel Island?', `${NAME} repairs railing sections and installs exterior wood handrails on Sanibel. We do not build new decks; deck construction is done by a licensed contractor.`],
      ['Do you install flooring on Sanibel?', 'Yes. We installed vinyl plank flooring throughout a Sanibel Island residence, including the sound membrane.'],
      EST_FAQ
    ]
  },
  {
    slug: 'carpentry-cape-coral', kind: 'city', cityName: 'Cape Coral',
    nav: 'Finish Carpentry in Cape Coral', short: 'Flooring, stairs, trim, cabinets',
    service: 'Finish carpentry',
    title: "Finish Carpentry, Flooring & Stairs in Cape Coral, FL | Zeferino's",
    description: `Finish carpentry in Cape Coral, FL: vinyl plank flooring, stair treads and risers, baseboards, crown molding, doors and cabinets. Free estimates.`,
    h1: 'Finish carpentry, flooring and stairs in Cape Coral',
    lead: 'Vinyl plank flooring, stairs, baseboards, crown molding, interior doors and cabinets for homes in Cape Coral.',
    answer: `${NAME} provides finish carpentry in Cape Coral, FL. It installed vinyl plank flooring throughout a Cape Coral home and finished the stairs with dark wood treads and white risers, and it installs baseboards, crown molding, interior doors and cabinets. Free estimates: ${PHONE}.`,
    area: ['Cape Coral'],
    intro: [
      'In a Cape Coral home we installed vinyl plank flooring through the open living and kitchen area, the hallway and the bedrooms, then finished the staircase with dark wood treads and white risers so the stairs match the new floor.',
      'The photos show the stairs before and after, the flooring as it was installed and the trim at the bedroom corners.',
      'Across Cape Coral we also install baseboards, crown molding, interior doors, casing and cabinets, for homeowners and for builders working on new homes.'
    ],
    includes: ['Vinyl plank and laminate flooring', 'Stair treads and risers', 'Baseboards and shoe molding', 'Crown molding', 'Interior doors and casing', 'Cabinet installation'],
    photos: [ph.ccStairs, ph.ccBefore, ph.ccLiving, ph.ccHall, ph.ccCorner, ph.ccTop],
    photosTitle: 'Our work in Cape Coral',
    projects: ['cape-coral'],
    faq: [
      ['Can you redo stairs when you install a new floor?', 'Yes. In Cape Coral we finished the stairs with new treads and risers as part of the flooring job.'],
      ['Do you work with Cape Coral builders?', 'Yes. We work labor-only for builders and contractors on new homes.'],
      EST_FAQ
    ]
  },
  {
    slug: 'carpentry-punta-gorda-port-charlotte', kind: 'city', cityName: 'Punta Gorda',
    nav: 'Punta Gorda & Port Charlotte', short: 'Cabinets, vanities, trim, doors',
    service: 'Cabinet installation and finish carpentry',
    title: "Cabinet Installation, Punta Gorda & Port Charlotte | Zeferino's",
    description: `Cabinet installation and finish carpentry in Punta Gorda and Port Charlotte, FL: kitchen cabinets, vanities, trim and interior doors. Free estimates.`,
    h1: 'Cabinet installation and finish carpentry in Punta Gorda and Port Charlotte',
    lead: 'Kitchen cabinets, bathroom vanities, trim and interior doors for homes and builders in Charlotte County.',
    answer: `${NAME} installs kitchen cabinets, bathroom vanities, trim and interior doors in Punta Gorda and Port Charlotte, FL. It installed the kitchen cabinets and vanities in a new construction home in Deep Creek, Punta Gorda. Free estimates: ${PHONE}.`,
    area: ['Punta Gorda', 'Port Charlotte'],
    intro: [
      'In a new construction home in Deep Creek, Punta Gorda, we installed white shaker kitchen cabinets with crown on top, staggered-height wall cabinets and a tall oven cabinet, plus the bathroom vanities and a tall linen cabinet, all set level and ready for countertops.',
      'Charlotte County has a lot of new construction, and builders there need cabinet and trim installers who show up on schedule. We work labor-only, with cabinets and trim supplied by the builder or the cabinet supplier.',
      'For homeowners in Punta Gorda and Port Charlotte we install cabinets, baseboards, crown molding, interior doors and vinyl plank flooring.'
    ],
    includes: ['Kitchen cabinets and vanities', 'Cabinet crown and fillers', 'Baseboards and crown molding', 'Interior doors and casing', 'Vinyl plank and laminate flooring', 'Labor-only for builders'],
    photos: [ph.pg02, ph.pg01, ph.pg03, ph.pg05, ph.pg04, ph.pg06],
    photosTall: true,
    photosTitle: 'Cabinet installation in Punta Gorda',
    projects: ['punta-gorda-deep-creek-cabinets'],
    faq: [
      ['Do you install cabinets in Port Charlotte?', 'Yes. Port Charlotte and Punta Gorda are part of our service area.'],
      ['Do you work for cabinet suppliers in Charlotte County?', 'Yes. We install labor-only for cabinet dealers, manufacturers and builders.'],
      EST_FAQ
    ]
  },

  /* ===== service area hub ===== */
  {
    slug: 'service-area', kind: 'hub',
    nav: 'Service Area', short: 'All cities we serve',
    service: 'Finish carpentry',
    title: "Service Area: Fort Myers, Naples & Southwest Florida | Zeferino's",
    description: `Finish carpentry and cabinet installation in Fort Myers, Naples, Estero, Bonita Springs, Cape Coral, Sanibel, Punta Gorda, Port Charlotte, Babcock Ranch.`,
    h1: 'Where we work in Southwest Florida',
    lead: 'Finish carpentry, trim, doors, cabinets, stairs and flooring in Lee, Collier and Charlotte counties.',
    answer: `${NAME} serves Fort Myers, Naples, Estero, Bonita Springs, Cape Coral, Sanibel Island, Punta Gorda, Port Charlotte and Babcock Ranch in Southwest Florida. It is a service-area business with no public showroom: the crew works at the client's job site. Phone: ${PHONE}.`,
    area: AREA,
    intro: [
      'We are a service-area business: we come to the job site, and there is no showroom to visit. The list below shows every city we serve and, where we have one, a completed project in that city.',
      'Projects in other states or outside our area (Tampa, FL and Southaven, MS) are shown in our portfolio because they show the work, not because we advertise there.'
    ],
    cities: [
      ['Fort Myers', '/finish-carpentry-fort-myers/', 'Crown molding and tray ceilings at Esplanade Lake Club; doors, casing and handrail at North Forum Reserve.'],
      ['Naples', '/trim-carpentry-naples/', 'Trim, crown, baseboards, casing, wall molding, doors and cabinets in Naples and Collier County.'],
      ['Estero', null, 'Between Fort Myers and Naples. Trim, doors, cabinets and flooring. No published Estero project yet.'],
      ['Bonita Springs', null, 'Trim, crown molding, doors, cabinets and flooring. No published Bonita Springs project yet.'],
      ['Cape Coral', '/carpentry-cape-coral/', 'Vinyl plank flooring throughout a home and stairs with new treads and risers.'],
      ['Sanibel Island', '/carpentry-sanibel-island/', 'Vinyl plank flooring, an exterior wood handrail and a deck railing repair.'],
      ['Punta Gorda', '/carpentry-punta-gorda-port-charlotte/', 'Kitchen cabinets and vanities in a new construction home in Deep Creek.'],
      ['Port Charlotte', '/carpentry-punta-gorda-port-charlotte/', 'Cabinets, trim, doors and flooring in Charlotte County.'],
      ['Babcock Ranch', null, 'New construction trim, doors and cabinets for homeowners and builders. No published Babcock Ranch project yet.']
    ],
    includes: ['Lee County', 'Collier County', 'Charlotte County'],
    photos: [ph.fmTrayAfter, ph.pg02, ph.sbVinylWater, ph.ccStairs],
    photosTitle: 'Work from across our service area',
    projects: ['fort-myers-crown-molding', 'north-forum-reserve', 'punta-gorda-deep-creek-cabinets', 'sanibel-flooring', 'cape-coral'],
    faq: [
      ['Do you have an office or showroom?', 'No. We are a service-area business and work at the job site. Contact us by phone, text, email or the form.'],
      ['Do you travel outside Southwest Florida?', 'For builders and contractors we review projects outside the area case by case.'],
      EST_FAQ
    ]
  }
];
const BY = Object.fromEntries(pages.map(p => [p.slug, p]));
const SERVICE_PAGES = pages.filter(p => p.kind === 'service' || p.kind === 'builders');
const CITY_PAGES = pages.filter(p => p.kind === 'city');

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const opt = (src, w) => '/opt' + src.replace(/\.(jpe?g|png)$/i, '') + '-' + w + '.webp';
const img = (src, alt, attrs = '') => `<img src="${opt(src, 800)}" srcset="${opt(src, 800)} 800w, ${opt(src, 1600)} 1600w" sizes="(max-width:640px) 100vw, 400px" alt="${esc(alt)}" loading="lazy" decoding="async"${attrs}>`;
const WM = '<span class="wm sm"><img class="wz" src="/images/wm-z.webp" alt=""><img class="ww" src="/images/wm-word.webp" alt=""></span>';
const placeOf = n => n === 'Sanibel Island' || n === 'Babcock Ranch' || n === 'Estero' ? { '@type': 'Place', name: n + ', FL' } : { '@type': 'City', name: n, containedInPlace: { '@type': 'State', name: 'Florida' } };
const PROVIDER = { '@type': 'HomeAndConstructionBusiness', '@id': BIZ_ID, name: NAME, url: SITE + '/', telephone: '+1-239-324-1224' };
const projUrl = id => `/projects/${id}/`;
const projTitle = p => (PROJ_EXTRA[p.id] && PROJ_EXTRA[p.id].h1) || p.title;
const projCover = p => {
  const ph0 = p.photos[p.cover || 0] || p.photos[0];
  return '/' + ph0.url;
};
const breadcrumb = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + item }))
});
const faqLd = faq => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
});

const svcLinks = current => `<ul class="svc-links">${SERVICE_PAGES.map(p => `<li><a href="/${p.slug}/"${p.slug === current ? ' aria-current="page"' : ''}>${esc(p.nav)}<small>${esc(p.short)}</small></a></li>`).join('')}</ul>`;
const cityLinks = () => `<ul class="area-list">${AREA.map(a => {
  const pg = CITY_PAGES.find(c => c.cityName === a) || (a === 'Port Charlotte' ? BY['carpentry-punta-gorda-port-charlotte'] : null);
  return `<li>${pg ? `<a href="/${pg.slug}/">${esc(a)}</a>` : esc(a)}</li>`;
}).join('')}<li><a href="/service-area/">See the full service area</a></li></ul>`;
const projCards = ids => `<ul class="proj-cards">${ids.filter(id => PROJ[id]).map(id => {
  const p = PROJ[id];
  return `<li><a href="${projUrl(id)}"><div class="ph">${img(projCover(p), projTitle(p))}${WM}</div><div class="t"><b>${esc(p.title)}</b><span>${esc(p.city)}, ${p.state} · ${esc(p.service)}</span></div></a></li>`;
}).join('')}</ul>`;

/* ---------- shared chrome ---------- */
const PIXEL = `<script>
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','1800695024307524');fbq('track','PageView');
</script>
<noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=1800695024307524&ev=PageView&noscript=1" alt=""></noscript>`;

function head({ title, description, url, ogImage, ld, noindex }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#161514">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(NAME)}">
<meta property="og:locale" content="en_US">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImage}">
${ld ? `<script type="application/ld+json">\n${JSON.stringify(ld.length === 1 ? ld[0] : ld)}\n</script>` : ''}
<link rel="preload" href="/fonts/pagella-regular.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="/fonts/inter-300.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="/css/site.css">
<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>
<script defer src="/_vercel/insights/script.js"></script>
${PIXEL}
<script src="/js/ad-click.js" defer></script>
<script src="/js/site-tracking.js" defer></script>
</head>`;
}

const topAndHeader = `<a class="skip" href="#main">Skip to content</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-phone" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5" width="18" height="14"/><path d="m3 6 9 7 9-7"/></g></symbol>
  <symbol id="i-ig" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".9" fill="currentColor" stroke="none"/></g></symbol>
</svg>
<div class="topbar">
  <div class="wrap">
    <span class="area">Finish carpentry, trim and cabinet installation in Southwest Florida</span>
    <div class="topbar-links">
      <a href="tel:${TEL}"><svg class="icon"><use href="#i-phone"/></svg>${PHONE}</a>
      <a class="wide" href="mailto:${EMAIL}"><svg class="icon"><use href="#i-mail"/></svg>${EMAIL}</a>
      <a href="${IG}" target="_blank" rel="noopener" aria-label="Instagram"><svg class="icon"><use href="#i-ig"/></svg><span class="wide">Instagram</span></a>
    </div>
  </div>
</div>
<header class="site">
  <div class="wrap">
    <a class="brand" href="/" aria-label="${esc(NAME)} home">
      <img class="brand-logo" src="/images/logo-horizontal-640.webp" alt="Zeferino's Precision Finish &amp; Remodeling" width="640" height="208">
      <span class="brand-compact" aria-hidden="true"><img class="bz" src="/images/wm-z.webp" alt="" width="160" height="135"><img class="bw" src="/images/wm-word.webp" alt="" width="420" height="66"></span>
    </a>
    <nav class="main" aria-label="Main">
      <a href="/#services">Services</a>
      <a href="/projects/">Projects</a>
      <a href="/finish-carpentry-subcontractor/">Builders</a>
      <a href="/service-area/">Service area</a>
      <a class="btn" href="#estimate">Free estimate</a>
    </nav>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobileNav" aria-label="Open menu" onclick="toggleMenu()">
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" stroke="currentColor" stroke-width="1.4"/></svg>
    </button>
  </div>
  <nav class="mobile-nav" id="mobileNav" aria-label="Mobile">
    <a href="/">Home</a>
    <a href="/#services">Services</a>
    <a href="/projects/">Projects</a>
    <a href="/finish-carpentry-subcontractor/">For builders</a>
    <a href="/service-area/">Service area</a>
    <a href="tel:${TEL}">Call ${PHONE}</a>
    <a class="btn" href="#estimate">Request a free estimate</a>
  </nav>
</header>`;

const footer = `<footer class="site">
  <div class="wrap">
    <div class="foot-top">
      <img class="foot-logo" src="/images/logo-horizontal.webp" alt="Zeferino's Precision Finish &amp; Remodeling" width="1000" height="324" loading="lazy">
      <div><p>Precision in every detail.</p></div>
    </div>
    <div class="foot-grid">
      <div class="foot-about">
        <h4>Zeferino's Inc.</h4>
        <p>${esc(NAME)}. Finish carpentry, trim, doors, cabinet and flooring installation for homeowners, builders and contractors in Southwest Florida. Labor-only installation.</p>
      </div>
      <div>
        <h4>Services</h4>
        <ul>${SERVICE_PAGES.map(p => `<li><a href="/${p.slug}/">${esc(p.nav)}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h4>Areas &amp; company</h4>
        <ul>${CITY_PAGES.map(p => `<li><a href="/${p.slug}/">${esc(p.nav)}</a></li>`).join('')}<li><a href="/service-area/">Service area</a></li><li><a href="/projects/">Projects</a></li><li><a href="https://g.page/r/CXTSTTdy2QNmEAI/review" target="_blank" rel="noopener">Leave a Google review</a></li></ul>
      </div>
      <div class="foot-contact">
        <h4>Contact</h4>
        <ul>
          <li><a href="tel:${TEL}">${PHONE}</a></li>
          <li><a href="mailto:${EMAIL}">${EMAIL}</a></li>
          <li><a href="${IG}" target="_blank" rel="noopener">@zeferinosprecisionfinish</a></li>
          <li><a href="${FB}" target="_blank" rel="noopener">Facebook</a></li>
          <li><a href="${GMAPS}" target="_blank" rel="noopener">Google Maps</a></li>
          <li><span>Southwest Florida</span></li>
        </ul>
      </div>
    </div>
  </div>
  <div class="foot-bottom"><div class="wrap"><span>© ${YEAR} Zeferino's Inc. All rights reserved.</span><span><a href="/privacy/">Privacy</a> · zeferinosusa.com</span></div></div>
</footer>
<script>
function toggleMenu(){const n=document.querySelector('#mobileNav'),b=document.querySelector('.menu-btn');const o=!n.classList.contains('open');n.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Open menu')}
document.querySelectorAll('#mobileNav a').forEach(a=>a.addEventListener('click',()=>{const n=document.querySelector('#mobileNav');if(n.classList.contains('open'))toggleMenu()}));
</script>
<script src="/js/lead-form.js" defer></script>
</body>
</html>
`;

/* ---------- estimate form (same delivery as the home page: Web3Forms email + CRM) ---------- */
const SERVICE_OPTIONS = ['Baseboards & trim', 'Doors & casings', 'Cabinet installation', 'Crown molding', 'Arches & flex molding', 'Accent walls, shiplap & paneling', 'Decorative beams', 'Stairs & handrails', 'Vinyl & laminate flooring', 'Builder / Subcontractor', 'Other'];
const DEFAULT_SERVICE = {
  'crown-molding-installation': 'Crown molding', 'baseboard-installation': 'Baseboards & trim', 'interior-trim-installation': 'Baseboards & trim',
  'kitchen-cabinet-installation': 'Cabinet installation', 'interior-door-installation': 'Doors & casings', 'door-and-window-casing': 'Doors & casings',
  'stair-and-handrail-installation': 'Stairs & handrails', 'shiplap-accent-wall-installation': 'Accent walls, shiplap & paneling',
  'decorative-ceiling-beams': 'Decorative beams', 'vinyl-laminate-flooring-installation': 'Vinyl & laminate flooring',
  'custom-carpentry-southwest-florida': 'Accent walls, shiplap & paneling', 'carpentry-punta-gorda-port-charlotte': 'Cabinet installation',
  'carpentry-cape-coral': 'Vinyl & laminate flooring', 'carpentry-sanibel-island': 'Vinyl & laminate flooring'
};
function estimateForm(p) {
  const sel = DEFAULT_SERVICE[p.slug] || 'Baseboards & trim';
  const cityVal = p.kind === 'city' ? `${p.cityName}, FL` : '';
  return `<form class="estimate" data-lead-form action="https://api.web3forms.com/submit" method="POST" data-page="${p.slug}">
        <h2>Request a free estimate</h2>
        <input type="hidden" name="access_key" value="14784ad0-2f80-48e4-be6f-91205cb402f9">
        <input type="hidden" name="subject" value="New estimate request - ${esc(p.nav)}">
        <input type="hidden" name="from_name" value="Zeferino's website">
        <input type="hidden" name="Page" value="${SITE}/${p.slug}/">
        <input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off">
        <label>Full name<input name="Name" required autocomplete="name"></label>
        <label>Phone<input name="Phone" required type="tel" autocomplete="tel" placeholder="(239) 000-0000"></label>
        <label class="full">Email<input name="email" type="email" required autocomplete="email"></label>
        <label>Project city<input name="City" required placeholder="Naples, FL" value="${esc(cityVal)}"></label>
        <label>Service needed<select name="Service">${SERVICE_OPTIONS.map(o => `<option${o === sel ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
        <label class="full">About the project<textarea name="Project details" rows="4" placeholder="Rooms, approximate size, materials, timeline"></textarea></label>
        <div class="full"><button class="btn" type="submit">Send request</button></div>
        <p class="full note">Have photos of the space? Text them to <a href="sms:${TEL}">${PHONE}</a>. Your request goes straight to the Zeferino’s team.</p>
      </form>`;
}
function buildersForm() {
  const scopes = ['Baseboards & casing', 'Crown & ceiling trim', 'Interior doors', 'Cabinets & vanities', 'Stairs & handrails', 'Shiplap & accent walls', 'Vinyl & laminate flooring'];
  return `<form class="estimate" data-lead-form data-builders action="https://api.web3forms.com/submit" method="POST" data-page="finish-carpentry-subcontractor">
        <h2>Send a project for pricing</h2>
        <input type="hidden" name="access_key" value="14784ad0-2f80-48e4-be6f-91205cb402f9">
        <input type="hidden" name="subject" value="New subcontract opportunity - builders page">
        <input type="hidden" name="from_name" value="Zeferino's website - builders">
        <input type="hidden" name="Service" value="Builder / Subcontractor">
        <input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off">
        <label>Company<input name="Company" required autocomplete="organization"></label>
        <label>Your name<input name="Name" required autocomplete="name"></label>
        <label>Role<select name="Role"><option>Purchasing / procurement</option><option>Project or construction manager</option><option>Superintendent</option><option>Owner</option><option>Cabinet or millwork supplier</option><option>Other</option></select></label>
        <label>Phone<input name="Phone" required type="tel" autocomplete="tel" placeholder="(239) 000-0000"></label>
        <label class="full">Email<input name="email" type="email" required autocomplete="email"></label>
        <label>Project location<input name="City" required placeholder="Fort Myers, FL"></label>
        <label>Project type<select name="Project type"><option>New construction, single-family</option><option>New construction, multi-family</option><option>Remodel</option><option>Commercial interior</option></select></label>
        <fieldset><legend>Scope (labor only)</legend><div class="checks">${scopes.map(s => `<label><input type="checkbox" name="Scope" value="${esc(s)}">${esc(s)}</label>`).join('')}</div></fieldset>
        <label>Number of homes or units<input name="Units" inputmode="numeric" placeholder="e.g. 1, 12, 40"></label>
        <label>Expected start<input name="Start" placeholder="e.g. March 2027"></label>
        <label class="full">Plans, schedule and notes<textarea name="Project details" rows="4" placeholder="Link to plans or the trim / cabinet schedule, materials supplier, timeline"></textarea></label>
        <div class="full"><button class="btn" type="submit">Send project</button></div>
        <p class="full note">Prefer email? Send plans to <a href="mailto:${EMAIL}?subject=Subcontract%20opportunity">${EMAIL}</a> or call <a href="tel:${TEL}">${PHONE}</a>.</p>
      </form>`;
}

/* ---------- page templates ---------- */
const photoGrid = (photos, tall) => `<div class="photo-grid${tall ? ' tall' : ''}">
        ${photos.map(x => `<figure><div class="ph">${img(x.src, `${x.caption}, ${x.city}`)}${WM}</div><figcaption><b>${esc(x.city)}</b> · ${esc(x.caption)}</figcaption></figure>`).join('\n        ')}
      </div>`;

const processBand = `<section class="band">
    <div class="wrap">
      <div class="section-head">
        <div><div class="kicker">How we work</div><h2>From free estimate to final inspection</h2></div>
      </div>
      <div class="steps">
        <div class="step"><div class="num">i.</div><h3>Tell us about the project</h3><p>Call, text, email or send the form with the scope, the city and a few photos if you have them.</p></div>
        <div class="step"><div class="num">ii.</div><h3>Free estimate</h3><p>We review the scope with you and send a free estimate for the work.</p></div>
        <div class="step"><div class="num">iii.</div><h3>Installation</h3><p>We schedule the job and install with attention to alignment, joints and clean transitions.</p></div>
        <div class="step"><div class="num">iv.</div><h3>Final inspection</h3><p>We review the finished work with you before the job is closed out.</p></div>
      </div>
    </div>
  </section>`;

function page(p) {
  const url = `${SITE}/${p.slug}/`;
  const crumbName = p.nav;
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Service', '@id': url + '#service',
      name: p.h1, serviceType: p.service, url, description: p.description,
      provider: PROVIDER, areaServed: p.area.map(placeOf),
      ...(p.kind === 'builders' ? { audience: { '@type': 'BusinessAudience', audienceType: 'Home builders, general contractors, remodelers, cabinet and millwork suppliers' } } : {})
    },
    breadcrumb([['Home', '/'], [crumbName, `/${p.slug}/`]]),
    faqLd(p.faq)
  ];
  const og = SITE + p.photos[0].src;
  const form = p.kind === 'builders' ? buildersForm() : estimateForm(p);
  const ctaLabel = p.kind === 'builders' ? 'Send a project for pricing' : 'Request a free estimate';
  return `${head({ title: p.title, description: p.description, url, ogImage: og, ld })}
<body class="svc-page">
${topAndHeader}

<main id="main">
  <section class="page-head dark">
    <img class="watermark" src="/images/logo-z-600.webp" alt="">
    <div class="wrap">
      <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> &nbsp;/&nbsp; <a href="${p.kind === 'city' || p.kind === 'hub' ? '/service-area/' : '/#services'}">${p.kind === 'city' || p.kind === 'hub' ? 'Service area' : 'Services'}</a> &nbsp;/&nbsp; ${esc(crumbName)}</nav>
      <h1>${esc(p.h1)}</h1>
      <p class="lead">${esc(p.lead)}</p>
      <div class="cta-row" style="margin-top:36px">
        <a class="btn" href="#estimate">${ctaLabel}</a>
        <a class="btn line" href="tel:${TEL}">Call ${PHONE}</a>
      </div>
    </div>
  </section>

  <section class="band">
    <div class="wrap">
      <div class="answer"><div class="kicker">In short</div><p>${esc(p.answer)}</p></div>
      <div class="two">
        <div class="prose">
          <div class="kicker">${esc(p.service)}</div>
          <h2>${p.kind === 'hub' ? 'A service-area business' : p.kind === 'city' ? `Our work in ${esc(p.cityName)}` : 'What we install'}</h2>
          ${p.intro.map(t => `<p>${esc(t)}</p>`).join('\n          ')}
          ${(p.sections || []).map(([h, t]) => `<h3>${esc(h)}</h3><p>${esc(t)}</p>`).join('\n          ')}
        </div>
        <aside class="aside-box" aria-label="Summary">
          <h2>${p.kind === 'hub' ? 'Counties' : 'Included'}</h2>
          <ul>${p.includes.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
          <p style="font-size:15px;color:var(--stone)">For homeowners, builders and general contractors. Labor-only installation: materials are supplied by the client or the contractor.</p>
          <a class="btn ink" href="#estimate">${ctaLabel}</a>
          <a class="btn line" style="margin-top:10px;width:100%;justify-content:center;color:var(--ink)" href="tel:${TEL}">Call ${PHONE}</a>
        </aside>
      </div>
    </div>
  </section>
${p.cities ? `
  <section class="band linen">
    <div class="wrap">
      <div class="kicker">Cities we serve</div>
      <h2 style="margin-bottom:28px">Service area</h2>
      <ul class="facts">${p.cities.map(([c, href, t]) => `<li><b>${href ? `<a href="${href}">${esc(c)}, FL</a>` : `${esc(c)}, FL`}</b>${esc(t)}</li>`).join('')}</ul>
    </div>
  </section>` : ''}
  <section class="band${p.cities ? '' : ' linen'}">
    <div class="wrap">
      <div class="section-head">
        <div><div class="kicker">Real job-site photographs</div><h2>${esc(p.photosTitle)}</h2></div>
        <p class="lead">Every photo is from a project completed by our crew. The caption shows where the work was done.</p>
      </div>
      ${photoGrid(p.photos, p.photosTall)}
    </div>
  </section>

  <section class="band">
    <div class="wrap">
      <div class="section-head" style="margin-bottom:40px">
        <div><div class="kicker">Related projects</div><h2>See the full projects</h2></div>
        <a class="more" href="/projects/">All projects</a>
      </div>
      ${projCards(p.projects)}
    </div>
  </section>

${processBand}

  <section class="band linen">
    <div class="wrap">
      <div class="kicker">Questions</div>
      <h2 style="margin-bottom:24px">Common questions</h2>
      <div class="faq">
        ${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="band" id="estimate">
    <div class="wrap two">
      <div class="prose">
        <div class="kicker">${p.kind === 'builders' ? 'Subcontract opportunities' : 'Free estimate'}</div>
        <h2>${p.kind === 'builders' ? 'Send the plans, scope and schedule.' : 'Tell us about your project.'}</h2>
        <p>${p.kind === 'builders' ? 'We reply with questions or a labor price. We do not sell materials and we do not hire subcontractors.' : "Send the scope, the city and a few photos, and we'll get back to you with a free estimate."}</p>
        <p><a href="tel:${TEL}">Call or text ${PHONE}</a><br><a href="mailto:${EMAIL}">${EMAIL}</a></p>
      </div>
      <div>${form}</div>
    </div>
  </section>

  <section class="band linen">
    <div class="wrap">
      <div class="kicker">Our services</div>
      <h2 style="margin-bottom:32px">Finish carpentry services</h2>
      ${svcLinks(p.slug)}
      <p style="margin-top:36px;color:var(--stone)">Service area:</p>
      ${cityLinks()}
    </div>
  </section>
</main>

${footer}`;
}

/* ---------- project pages ---------- */
function projectPage(p) {
  const x = PROJ_EXTRA[p.id];
  const url = `${SITE}${projUrl(p.id)}`;
  const h1 = x.h1;
  const loc = `${p.city}, ${p.state}`;
  const photos = p.photos.map((f, i) => ({ src: '/' + f.url, video: f.video ? '/' + f.video : null, alt: f.title || `${p.title}, photo ${i + 1}` }));
  const stills = photos.filter(f => !f.video);
  const video = photos.find(f => f.video);
  const desc = `${p.title} in ${loc} by ${NAME}: ${p.text}`.slice(0, 158).replace(/\s+\S*$/, '') + '.';
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'CreativeWork', '@id': url + '#project',
      name: h1, description: p.text, url,
      image: stills.slice(0, 6).map(s => SITE + s.src),
      locationCreated: { '@type': 'Place', name: loc },
      creator: PROVIDER, about: p.service
    },
    breadcrumb([['Home', '/'], ['Projects', '/projects/'], [p.title, projUrl(p.id)]])
  ];
  if (video) ld.push({ '@context': 'https://schema.org', '@type': 'VideoObject', name: video.alt, description: p.text, thumbnailUrl: SITE + video.src, contentUrl: SITE + video.video, uploadDate: gitDate(video.video.slice(1)) });
  const svc = x.services.map(s => BY[s]).filter(Boolean);
  const city = x.cityPage ? BY[x.cityPage] : null;
  const pairs = (p.pairs || []).map(pr => `<figure style="margin:0 0 40px"><div class="photo-grid"><figure><div class="ph">${img('/' + pr.before, 'Before: ' + pr.label)}${WM}</div><figcaption><b>Before</b></figcaption></figure><figure><div class="ph">${img('/' + pr.after, 'After: ' + pr.label)}${WM}</div><figcaption><b>After</b></figcaption></figure></div><figcaption style="margin-top:12px;color:var(--stone)">${esc(pr.label)}</figcaption></figure>`).join('');
  const others = PROJECT_PAGES.filter(id => id !== p.id && PROJ[id]).slice(0, 3);
  return `${head({ title: `${p.title}, ${loc} | Zeferino's`.length <= 65 ? `${p.title}, ${loc} | Zeferino's` : `${p.title}, ${p.city} | Zeferino's`, description: desc, url, ogImage: SITE + (stills[p.cover] || stills[0]).src, ld })}
<body class="svc-page">
${topAndHeader}
<main id="main">
  <section class="page-head dark">
    <img class="watermark" src="/images/logo-z-600.webp" alt="">
    <div class="wrap">
      <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> &nbsp;/&nbsp; <a href="/projects/">Projects</a> &nbsp;/&nbsp; ${esc(p.title)}</nav>
      <h1>${esc(h1)}</h1>
      <p class="lead">${esc(p.text)}</p>
      <div class="cta-row" style="margin-top:36px"><a class="btn" href="#estimate">Request a free estimate</a><a class="btn line" href="tel:${TEL}">Call ${PHONE}</a></div>
    </div>
  </section>
  <section class="band">
    <div class="wrap">
      <ul class="facts">
        <li><b>Location</b>${esc(loc)}</li>
        <li><b>Work</b>${esc(p.service)}</li>
        <li><b>Photos</b>${stills.length} job-site photos${video ? ' and a video' : ''}</li>
        <li><b>Services</b>${svc.map(s => `<a href="/${s.slug}/">${esc(s.nav)}</a>`).join(', ')}</li>
      </ul>
    </div>
  </section>
  <section class="band linen">
    <div class="wrap">
      ${pairs}
      ${video ? `<figure style="margin:0 0 40px;max-width:420px"><video controls preload="none" playsinline poster="${opt(video.src, 800)}" style="width:100%;display:block;background:#000"><source src="${video.video}" type="video/mp4"></video><figcaption style="margin-top:10px;color:var(--stone);font-size:14px">${esc(video.alt)}</figcaption></figure>` : ''}
      <div class="photo-grid">
        ${stills.map(s => `<figure><div class="ph">${img(s.src, `${s.alt}, ${loc}`)}${WM}</div><figcaption>${esc(s.alt)}</figcaption></figure>`).join('\n        ')}
      </div>
    </div>
  </section>
  <section class="band">
    <div class="wrap">
      <div class="kicker">Related</div>
      <h2 style="margin-bottom:28px">Services in this project</h2>
      <ul class="svc-links">${svc.map(s => `<li><a href="/${s.slug}/">${esc(s.nav)}<small>${esc(s.short)}</small></a></li>`).join('')}${city ? `<li><a href="/${city.slug}/">${esc(city.nav)}<small>Our work in ${esc(city.cityName)}</small></a></li>` : ''}</ul>
    </div>
  </section>
  <section class="band linen">
    <div class="wrap">
      <div class="section-head" style="margin-bottom:40px"><div><div class="kicker">Keep exploring</div><h2>More projects</h2></div><a class="more" href="/projects/">All projects</a></div>
      ${projCards(others)}
    </div>
  </section>
  <section class="band" id="estimate">
    <div class="wrap two">
      <div class="prose"><div class="kicker">Free estimate</div><h2>Want work like this?</h2><p>Send the scope, the city and a few photos, and we'll get back to you with a free estimate.</p><p><a href="tel:${TEL}">Call or text ${PHONE}</a></p></div>
      <div>${estimateForm({ slug: svc[0] ? svc[0].slug : 'project', nav: 'Project: ' + p.title, kind: 'project' })}</div>
    </div>
  </section>
</main>
${footer}`;
}

function projectsIndex() {
  const url = SITE + '/projects/';
  const ids = PROJECT_PAGES.filter(id => PROJ[id]);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: "Completed projects by Zeferino's Precision Finish", url,
      mainEntity: { '@type': 'ItemList', itemListElement: ids.map((id, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + projUrl(id), name: PROJ[id].title + ', ' + PROJ[id].city })) } },
    breadcrumb([['Home', '/'], ['Projects', '/projects/']])
  ];
  return `${head({ title: "Completed Finish Carpentry Projects in SW Florida | Zeferino's", description: 'Real projects by Zeferino\'s: crown molding in Fort Myers, cabinets in Punta Gorda, flooring and stairs in Cape Coral, flooring and handrails on Sanibel.', url, ogImage: SITE + '/images/fort-myers-crown-02-after-tray-ceiling-crown.jpg', ld })}
<body class="svc-page">
${topAndHeader}
<main id="main">
  <section class="page-head dark">
    <img class="watermark" src="/images/logo-z-600.webp" alt="">
    <div class="wrap">
      <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> &nbsp;/&nbsp; Projects</nav>
      <h1>Completed projects</h1>
      <p class="lead">Finish carpentry, cabinet and flooring projects completed by our crew. Every photo is from the job site.</p>
    </div>
  </section>
  <section class="band linen"><div class="wrap">${projCards(ids)}
    <div class="band-foot"><p>Browse every photo by city and service.</p><a class="more" href="/#projects">Photo gallery</a></div>
  </div></section>
  <section class="band" id="estimate">
    <div class="wrap two">
      <div class="prose"><div class="kicker">Free estimate</div><h2>Tell us about your project.</h2><p><a href="tel:${TEL}">Call or text ${PHONE}</a></p></div>
      <div>${estimateForm({ slug: 'projects', nav: 'Projects page', kind: 'project' })}</div>
    </div>
  </section>
  <section class="band linen"><div class="wrap"><div class="kicker">Our services</div><h2 style="margin-bottom:32px">Finish carpentry services</h2>${svcLinks('')}</div></section>
</main>
${footer}`;
}

function notFound() {
  return `${head({ title: "Page not found | Zeferino's Precision Finish", description: 'This page does not exist. Find our finish carpentry services, projects and contact details.', url: SITE + '/404', ogImage: SITE + '/images/og-home.jpg', noindex: true })}
<body class="svc-page">
${topAndHeader}
<main id="main">
  <section class="band nf"><div class="wrap">
    <div class="kicker">404</div>
    <h1 style="margin-bottom:24px">This page does not exist.</h1>
    <p class="lead" style="margin-bottom:40px">The link may be old. Here is where to go next, or call <a href="tel:${TEL}">${PHONE}</a>.</p>
    ${svcLinks('')}
    <p style="margin-top:36px"><a class="btn" href="/">Home page</a> <a class="btn line" style="color:var(--ink)" href="/projects/">Projects</a></p>
  </div></section>
</main>
${footer}`;
}

/* ---------- write everything ---------- */
for (const p of pages) {
  mkdirSync(p.slug, { recursive: true });
  writeFileSync(`${p.slug}/index.html`, page(p));
}
for (const id of PROJECT_PAGES) {
  if (!PROJ[id]) { console.warn('Missing project', id); continue; }
  mkdirSync(`projects/${id}`, { recursive: true });
  writeFileSync(`projects/${id}/index.html`, projectPage(PROJ[id]));
}
mkdirSync('projects', { recursive: true });
writeFileSync('projects/index.html', projectsIndex());
writeFileSync('404.html', notFound());

/* ---------- sitemap: only real, canonical, indexable URLs ---------- */
const today = new Date().toISOString().slice(0, 10);
const urls = ['/', ...pages.map(p => `/${p.slug}/`), '/projects/', ...PROJECT_PAGES.map(projUrl), '/cleaning/'];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);

/* ---------- export the page list for the home page and llms.txt ---------- */
writeFileSync('scripts/pages.json', JSON.stringify({
  services: SERVICE_PAGES.map(p => ({ slug: p.slug, nav: p.nav, short: p.short, answer: p.answer })),
  cities: CITY_PAGES.map(p => ({ slug: p.slug, nav: p.nav, city: p.cityName })),
  projects: PROJECT_PAGES.map(id => ({ id, title: PROJ[id].title, city: PROJ[id].city, state: PROJ[id].state }))
}, null, 2));

console.log(`Built ${pages.length} pages, ${PROJECT_PAGES.length} project pages, /projects/, 404.html, css/site.css and sitemap.xml (${urls.length} URLs)`);
