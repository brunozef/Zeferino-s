// Builds the indexable service pages, css/site.css and sitemap.xml.
// Run from the repository root:  node scripts/build-seo-pages.mjs
//
// Why: the home page is a single-page app with hash routes (#services, #city-...).
// Google ignores everything after "#", so those views are not separate URLs and
// cannot rank on their own. Each page built here is a real URL with its own
// title, description, canonical, H1, content and structured data.
//
// Content rule: only facts already published on the site (services, real project
// photos and their cities, phone, email, service area). No address, licence,
// reviews, ratings or years in business are stated, because none is verified.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const SITE = 'https://www.zeferinosusa.com';
const PHONE = '(239) 324-1224';
const TEL = '+12393241224';
const EMAIL = 'zeferinosprecisionfinish@gmail.com';
const IG = 'https://www.instagram.com/zeferinosprecisionfinish/';
const FB = 'https://www.facebook.com/profile.php?id=61594475332697';
const BIZ_ID = SITE + '/#business';
const AREA = ['Fort Myers', 'Naples', 'Estero', 'Bonita Springs', 'Cape Coral', 'Sanibel Island', 'Punta Gorda', 'Port Charlotte', 'Babcock Ranch'];
// Must match the Google Business Profile name exactly.
const BIZ_NAME = "Zeferino's Precision Finish";

/* ---------- shared stylesheet: the home page's own styles + a few page rules ---------- */
const home = readFileSync('index.html', 'utf8');
const baseCss = home.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/url\(fonts\//g, 'url(/fonts/');
const pageCss = `
/* ---- service pages ---- */
.svc-page .page-head h1{max-width:18ch}
.prose{max-width:68ch}
.prose p{margin:0 0 22px;font-size:17.5px;color:var(--ink)}
.prose h2{margin:0 0 26px}
.prose ul{margin:0 0 26px;padding-left:20px}.prose li{margin:0 0 8px}
.two{display:grid;grid-template-columns:1.25fr 1fr;gap:80px;align-items:start}
@media(max-width:900px){.two{grid-template-columns:1fr;gap:48px}}
.aside-box{background:var(--linen);border:1px solid var(--hair);padding:36px 34px}
.aside-box h2{font-size:28px;margin:0 0 18px}
.aside-box ul{list-style:none;margin:0 0 26px;padding:0}
.aside-box li{padding:10px 0;border-bottom:1px solid var(--hair);font-size:15.5px}
.aside-box .btn{width:100%;justify-content:center;margin-top:10px}
.photo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:22px}
.photo-grid figure{margin:0}
.photo-grid .ph{position:relative;aspect-ratio:4/3;overflow:hidden;background:#ddd}
.photo-grid img{width:100%;height:100%;object-fit:cover}
.photo-grid figcaption{font-size:14px;color:var(--stone);margin-top:10px;line-height:1.5}
.photo-grid figcaption b{font-weight:500;color:var(--ink)}
.faq{max-width:820px}
.faq details{border-bottom:1px solid var(--hair);padding:22px 0}
.faq summary{cursor:pointer;font-family:var(--serif);font-size:22px;list-style:none}
.faq summary::-webkit-details-marker{display:none}
.faq details p{margin-top:12px;color:var(--stone)}
.svc-links{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px;list-style:none;margin:0;padding:0}
.svc-links a{display:block;padding:20px 22px;border:1px solid var(--hair-dark);text-decoration:none;font-family:var(--serif);font-size:20px;background:var(--paper);color:var(--ink)}
.svc-links a:hover{border-color:var(--brass)}
.svc-links a[aria-current]{background:var(--linen)}
.area-list{display:flex;flex-wrap:wrap;gap:10px 22px;list-style:none;margin:18px 0 0;padding:0;color:var(--stone)}
`;
mkdirSync('css', { recursive: true });
writeFileSync('css/site.css', baseCss.trim() + '\n' + pageCss);

/* ---------- real project photos (captions as published on the site) ---------- */
const P = (file, caption, city) => ({ src: '/images/' + file, caption, city });
const ph = {
  fmTrayAfter: P('fort-myers-crown-02-after-tray-ceiling-crown.jpg', 'Tray ceiling with crown molding', 'Fort Myers, FL'),
  fmTrayBefore: P('fort-myers-crown-01-before-tray-ceiling.jpg', 'Before: tray ceiling without trim', 'Fort Myers, FL'),
  fmBay: P('fort-myers-crown-03-tray-ceiling-bay-windows.jpg', 'Tray ceiling with crown over a bay window', 'Fort Myers, FL'),
  fmFoyer: P('fort-myers-crown-04-foyer-triple-frame-ceiling.jpg', 'Foyer ceiling with three layered trim frames', 'Fort Myers, FL'),
  fmHall: P('fort-myers-crown-06-hallway-frame-ceiling.jpg', 'Hallway ceiling with double trim frame', 'Fort Myers, FL'),
  fmGreat: P('fort-myers-crown-10-great-room-crown.jpg', 'Crown molding through the great room', 'Fort Myers, FL'),
  fmCorner: P('fort-myers-crown-13-crown-corner-detail.jpg', 'Crown molding returns on a wall column', 'Fort Myers, FL'),
  fmColumn: P('fort-myers-crown-14-crown-kitchen-column.jpg', 'Crown molding around a kitchen column', 'Fort Myers, FL'),
  fmBedroom: P('fort-myers-crown-09-bedroom-tray-crown.jpg', 'Bedroom tray ceiling with crown', 'Fort Myers, FL'),
  ccCorner: P('cape-coral-07-bedroom-corner.jpg', 'Flooring and trim in a bedroom corner', 'Cape Coral, FL'),
  ccHall: P('cape-coral-05-hallway.jpg', 'Hallway with vinyl plank flooring', 'Cape Coral, FL'),
  tpCloset3: P('tampa-flex-molding-03-arch-closet.jpg', 'Flex molding casing on a hallway arch', 'Tampa, FL'),
  tpRoom: P('tampa-flex-molding-04-arch-room.jpg', 'Arched opening into a room, cased on the curve', 'Tampa, FL'),
  tpBath: P('tampa-flex-molding-06-arch-bathroom.jpg', 'Arched opening to the bathroom', 'Tampa, FL'),
  tpDining: P('tampa-flex-molding-07-arch-dining.jpg', 'Arched opening to the dining area', 'Tampa, FL'),
  shBeam: P('southaven-hospital-01-ceiling-beam.jpg', 'Decorative beam on a white plank ceiling', 'Southaven, MS'),
  shBeamDetail: P('southaven-hospital-03-beam-detail.jpg', 'Beam end with trim at the ceiling', 'Southaven, MS'),
  shBeamsWall: P('southaven-hospital-04-beams-shiplap-wall.jpg', 'Ceiling beams and a tall shiplap wall', 'Southaven, MS'),
  shPanels: P('southaven-hospital-07-wall-molding-panels.jpg', 'Wall molding panels on an angled wall', 'Southaven, MS'),
  shShiplap: P('southaven-hospital-12-shiplap-wall-in-progress.jpg', 'Shiplap wall during installation', 'Southaven, MS'),
  ccLiving: P('cape-coral-03-living-area.jpg', 'Dark vinyl plank flooring through an open living area and kitchen', 'Cape Coral, FL'),
  ccBedroom: P('cape-coral-06-bedroom.jpg', 'Bedroom with vinyl plank flooring and baseboards', 'Cape Coral, FL'),
  svPrep: P('sanibel-vinyl-04-prep-wide-living.jpg', 'Preparation: sound membrane laid over the living area', 'Sanibel Island, FL'),
  svLiving: P('sanibel-vinyl-08-installed-living-water-view.jpg', 'Vinyl plank flooring installed in the living area', 'Sanibel Island, FL'),
  svBedroom: P('sanibel-vinyl-09-installed-bedroom.jpg', 'Vinyl plank flooring installed in a bedroom', 'Sanibel Island, FL'),
  ccStairs: P('cape-coral-02-stairs-finished.jpg', 'Finished stairs with dark wood treads and white risers', 'Cape Coral, FL'),
  tpArch: P('tampa-flex-molding-01-arch-column.jpg', 'Flex molding casing on an arched opening', 'Tampa, FL'),
  tpKitchen: P('tampa-flex-molding-02-arch-kitchen.jpg', 'Arched opening to the kitchen', 'Tampa, FL'),
  shCasing: P('southaven-hospital-11-door-casing.jpg', 'Door casing with shiplap surround', 'Southaven, MS'),
  shMolding: P('southaven-hospital-06-wall-molding.jpg', 'Picture-frame wall molding', 'Southaven, MS'),
  shSlat: P('southaven-hospital-05-slat-accent-wall.jpg', 'Wood slat accent wall', 'Southaven, MS'),
  shBeams: P('southaven-hospital-02-ceiling-beams-lobby.jpg', 'Decorative ceiling beams at the entrance', 'Southaven, MS'),
  sbRail: P('sanibel-deck-railing-03-after-railing.jpg', 'New deck railing section built and fitted', 'Sanibel Island, FL'),
  sbHandrail: P('sanibel-exterior-handrail/4EA3DBFF-8CCE-4055-ACD4-BB834CF81EDC_1_105_c.jpeg', 'Exterior wood handrail on stairs and porch', 'Sanibel Island, FL'),
  sbRailView: P('sanibel-deck-railing-04-after-view.jpg', 'New railing seen from the deck', 'Sanibel Island, FL'),
  sbRailExt: P('sanibel-deck-railing-05-after-exterior.jpg', 'Rebuilt deck railing seen from outside', 'Sanibel Island, FL'),
  ccStairsBefore: P('cape-coral-01-stairs-before.jpg', 'Before: staircase before the work', 'Cape Coral, FL'),
  ccStairsTop: P('cape-coral-08-stairs-top-view.jpg', 'Finished stairs seen from the top', 'Cape Coral, FL'),
  tpCloset: P('tampa-flex-molding-05-closet-door.jpg', 'Louvered closet door with casing', 'Tampa, FL'),
  pgOven: P('punta-gorda-deep-creek-cabinets/pgdc-01.jpg', 'Tall oven cabinet with upper cabinets and crown', 'Punta Gorda, FL'),
  pgCorner: P('punta-gorda-deep-creek-cabinets/pgdc-02.jpg', 'Kitchen corner with wall cabinets and crown molding', 'Punta Gorda, FL'),
  pgStagger: P('punta-gorda-deep-creek-cabinets/pgdc-03.jpg', 'Staggered-height wall cabinets with crown', 'Punta Gorda, FL'),
  pgReady: P('punta-gorda-deep-creek-cabinets/pgdc-04.jpg', 'Wall and base cabinets ready for the countertop', 'Punta Gorda, FL'),
  pgVanity: P('punta-gorda-deep-creek-cabinets/pgdc-05.jpg', 'Bathroom vanity wall with base cabinets and a tall linen cabinet', 'Punta Gorda, FL'),
  pgVanityDoor: P('punta-gorda-deep-creek-cabinets/pgdc-06.jpg', 'Vanity base cabinet beside the bathroom door', 'Punta Gorda, FL'),
  nfrHall: P('north-forum-reserve/nfr-02.jpg', 'Hallway with casing on three door openings', 'Fort Myers, FL'),
  nfrBifold: P('north-forum-reserve/nfr-04.jpg', 'Interior door and bifold closet doors with casing', 'Fort Myers, FL'),
  nfrSloped: P('north-forum-reserve/nfr-05.jpg', 'Bifold closet doors under a sloped ceiling', 'Fort Myers, FL'),
  nfrBedroom: P('north-forum-reserve/nfr-07.jpg', 'Bedroom door and double bifold closet doors', 'Fort Myers, FL'),
  nfrHandrail: P('north-forum-reserve/nfr-10.jpg', 'Wall-mounted wood handrail on the staircase', 'Fort Myers, FL'),
};

const FM_PROJECT = 'Our Fort Myers work includes crown molding, tray ceiling trim and layered frame ceilings installed in new construction homes at Esplanade Lake Club, from foyers and hallways to great rooms and bedrooms.';

/* ---------- the pages ---------- */
const pages = [
  {
    slug: 'finish-carpentry-fort-myers',
    nav: 'Finish Carpentry in Fort Myers',
    service: 'Finish carpentry',
    title: "Finish Carpentry in Fort Myers, FL | Zeferino's Precision Finish",
    description: `Finish carpentry in Fort Myers, FL: crown molding, tray ceiling trim, baseboards, casing and stairs for homeowners and builders. Free estimates: ${PHONE}.`,
    h1: 'Finish carpentry in Fort Myers, FL',
    lead: 'Crown molding, tray ceiling trim, baseboards, casings, doors and stairs, installed for homeowners, builders and contractors in Fort Myers and across Lee County.',
    area: ['Fort Myers'],
    intro: [
      "Zeferino's Precision Finish installs the interior finish work that makes a house look complete: crown molding, ceiling trim, baseboards, door and window casing, interior doors, stairs and handrails. We work on new construction and on remodels in Fort Myers.",
      FM_PROJECT,
      'For builders and general contractors we provide labor-only finish carpentry: you supply the materials and the schedule, we install. Homeowners get the same crew and the same attention to joints, alignment and clean transitions.'
    ],
    includes: ['Crown molding and tray ceiling trim', 'Layered frame and coffered-style ceiling trim', 'Baseboards and shoe molding', 'Door and window casing', 'Interior doors and door trim', 'Stair treads, risers and handrails'],
    photos: [ph.fmTrayAfter, ph.fmFoyer, ph.fmGreat, ph.fmBay, ph.fmHall, ph.fmColumn],
    photosTitle: 'Finish carpentry in Fort Myers',
    faq: [
      ['Do you work in Fort Myers?', 'Yes. Fort Myers is one of our main service areas, along with Naples, Cape Coral, Bonita Springs, Estero and Sanibel Island.'],
      ['Do you work with builders and contractors?', 'Yes. We provide labor-only finish carpentry for builders, general contractors and millwork suppliers on new construction and remodels.'],
      ['What is the difference between finish carpentry and rough carpentry?', 'Rough carpentry is the framing behind the walls. Finish carpentry is the part you see every day: crown molding, baseboards, casing, doors, cabinets and stairs.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with the scope, the city and a few photos. Estimates are free.`]
    ]
  },
  {
    slug: 'flooring-installation-fort-myers',
    nav: 'Flooring Installation in Fort Myers',
    service: 'Vinyl plank and laminate flooring installation',
    title: 'Flooring Installation in Fort Myers, FL | Vinyl Plank & Laminate',
    description: `Flooring installers in Fort Myers, FL for luxury vinyl plank (LVP) and laminate, with baseboards and stairs done by the same crew. Free estimates: ${PHONE}.`,
    h1: 'Flooring installation in Fort Myers, FL',
    lead: 'Vinyl plank and laminate flooring for homeowners, builders and contractors in Fort Myers and Lee County, with the baseboards, stairs and trim finished by the same crew.',
    area: ['Fort Myers', 'Cape Coral', 'Sanibel Island', 'Estero', 'Bonita Springs', 'Naples', 'Punta Gorda', 'Port Charlotte', 'Babcock Ranch'],
    intro: [
      "Zeferino's installs luxury vinyl plank (LVP) and laminate flooring in Fort Myers and across Southwest Florida. We prepare the underlayment, lay the planks and finish the edges at doorways, glass doors and walls.",
      'On Sanibel Island we installed vinyl plank flooring throughout a residence: first a sound membrane over the floor, then the planks in the living area, kitchen, hallway and bedroom. In Cape Coral we installed a dark vinyl plank floor through the open living area, hallway and bedrooms, together with new stair treads and risers.',
      'A new floor usually means new baseboards, shoe molding and sometimes stair nosing. We are finish carpenters, so that work does not need a second company: the floor, the trim and the stairs are planned and installed as one job.'
    ],
    includes: ['Luxury vinyl plank (LVP) flooring', 'Laminate flooring', 'Underlayment and sound membrane', 'Baseboards and shoe molding', 'Stair treads, risers and nosing', 'Labor-only flooring for builders'],
    photos: [ph.svLiving, ph.svPrep, ph.svBedroom, ph.ccLiving, ph.ccBedroom, ph.ccStairs],
    photosTitle: 'Flooring we installed near Fort Myers',
    related: [['baseboard-installation', 'Baseboard installation'], ['stair-handrail-installation', 'Stair treads and handrails'], ['interior-trim-installation', 'Interior trim']],
    faq: [
      ['What types of flooring do you install?', 'Luxury vinyl plank (LVP) and laminate, including the underlayment, baseboards, shoe molding and stair nosing that go with the floor.'],
      ['Do you work for homeowners or as a flooring subcontractor?', 'Both. We install directly for homeowners, and labor-only for builders and general contractors who supply the materials.'],
      ['Can you install flooring in a condo that needs a sound barrier?', 'We install sound membrane under vinyl plank, as we did in a residence on Sanibel Island. Check with your association which membrane it requires before you order the materials.'],
      ['Can you replace the baseboards at the same time?', 'Yes. Baseboards and shoe molding go in after the floor, so the joint along the wall is clean and ready for paint.'],
      ['Is vinyl plank or laminate better for a Florida home?', 'Vinyl plank does not swell with water, so it suits kitchens, bathrooms and homes near the beach. Laminate has a wood-based core and is better kept to dry rooms, unless the product is rated for water.'],
      ['Can vinyl plank go over a concrete slab?', 'Yes, it is a common floor over concrete. The slab has to be clean, flat and dry, and the moisture limits and barrier in the manufacturer’s instructions have to be followed.'],
      ['Should I paint or install the floor first?', 'Many homeowners paint the walls first, then install the floor, then the baseboards, and finish with the trim touch-up. That keeps paint off the new floor.'],
      ['How much does flooring installation cost in Fort Myers?', `It depends on the square footage, the product, the condition of the floor underneath, and the stairs and baseboards. Send the room sizes and a few photos to ${PHONE} and we will prepare a free estimate.`],
      ['Which areas do you cover?', 'Fort Myers, Cape Coral, Sanibel Island, Estero, Bonita Springs, Naples, Punta Gorda, Port Charlotte, Babcock Ranch and nearby communities.']
    ]
  },
  {
    slug: 'trim-carpentry-naples',
    nav: 'Trim Carpentry in Naples',
    service: 'Trim carpentry',
    title: "Trim & Finish Carpenter in Naples, FL | Zeferino's",
    description: `Trim and finish carpenter in Naples, FL: crown molding, baseboards, door and window casing, wall molding and arched trim. Free estimates: ${PHONE}.`,
    h1: 'Trim and finish carpentry in Naples, FL',
    lead: 'Crown molding, baseboards, casings, wall molding and arched trim for homeowners, builders and contractors in Naples and Collier County.',
    area: ['Naples'],
    intro: [
      "Naples is part of our regular service area. Zeferino's Precision Finish installs interior trim for homes being built or remodeled: crown molding, baseboards, door and window casing, wall molding and flex molding on arched openings.",
      'Trim is where small errors show. We focus on tight miters and copes, consistent reveals on casings, and baseboards that run clean along walls and floors, so the trim is ready for paint.',
      'Builders and general contractors can book us for labor-only trim installation. The photos below are from our projects in Southwest Florida and beyond; each caption shows where the work was done.'
    ],
    includes: ['Crown molding', 'Baseboards and shoe molding', 'Door and window casing', 'Picture-frame wall molding and paneling', 'Flex molding on arched openings', 'Interior doors and trim'],
    photos: [ph.fmTrayAfter, ph.tpArch, ph.fmCorner, ph.ccCorner, ph.shMolding, ph.fmFoyer],
    photosTitle: 'Trim work from our projects',
    faq: [
      ['Do you install trim in Naples?', 'Yes. Naples is in our service area, together with Bonita Springs, Estero, Fort Myers, Cape Coral and Sanibel Island.'],
      ['Can you match the trim already in my home?', 'Tell us about the existing profiles and send photos. We review the scope with you before the free estimate.'],
      ['Does trim go in before or after painting?', 'Trim is usually installed before the final coat of paint. Nail holes and joints are filled and caulked first, then the trim and walls are painted.'],
      ['What is the difference between a trim carpenter and a finish carpenter?', 'The two names are often used for the same trade. Trim usually means moldings, baseboards and casing. Finish carpentry also covers doors, stairs, cabinets and built-in details.'],
      ['How much does a trim carpenter cost in Naples?', 'It depends on the linear feet of trim, the profiles, the ceiling height and the number of rooms, doors and windows. Send the scope and a few photos for a free estimate.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with the scope, the city and a few photos. Estimates are free.`]
    ]
  },
  {
    slug: 'crown-molding-installation',
    nav: 'Crown Molding Installation',
    service: 'Crown molding installation',
    title: "Crown Molding Installation in Fort Myers & Naples | Zeferino's",
    description: `Crown molding installation in Southwest Florida: tray ceilings, layered frame ceilings and crown in every room. Fort Myers, Naples and nearby. Free estimates.`,
    h1: 'Crown molding installation in Fort Myers and Naples',
    lead: 'Crown molding and ceiling trim cut and fitted to every corner, for new construction and remodels in Fort Myers, Naples and the surrounding area.',
    area: AREA,
    intro: [
      'Crown molding is cut to the angle of each wall and ceiling, coped or mitered at every corner and fitted so the joints close cleanly. We install crown in single rooms and throughout whole homes, including tray ceilings, columns and wall returns.',
      FM_PROJECT,
      'We install for homeowners and work labor-only for builders, general contractors and millwork suppliers.'
    ],
    includes: ['Crown molding in living areas, bedrooms and hallways', 'Tray ceiling crown and trim', 'Layered frame ceilings', 'Crown around columns and wall returns', 'Crown in kitchens'],
    photos: [ph.fmTrayBefore, ph.fmTrayAfter, ph.fmBay, ph.fmBedroom, ph.fmCorner, ph.fmColumn],
    photosTitle: 'Crown molding in Fort Myers',
    faq: [
      ['Do you install crown molding on tray ceilings?', 'Yes. Our Fort Myers projects include crown on octagonal and rectangular tray ceilings and layered frame ceilings.'],
      ['What size crown molding works with an 8-foot ceiling?', 'For 8-foot ceilings a smaller profile, around 2½ to 4 inches, usually looks balanced. Taller ceilings can carry wider or layered crown. Hold a sample up in the room before you order.'],
      ['Is MDF or wood crown better for a Florida home?', 'In air-conditioned living areas, painted MDF and wood are both common. Near showers or other damp spots, PVC or polyurethane handles moisture better. Stained crown has to be wood.'],
      ['Can crown molding go in if my walls are not straight?', 'Yes, few rooms are perfectly square. Each corner is measured and cut to its real angle, and small gaps along the wall are caulked before paint.'],
      ['Can crown molding be installed on a vaulted ceiling?', 'Yes. Where the wall meets a sloped ceiling the angle changes, so the crown needs special cuts or a transition piece at the corners. Send a photo of the ceiling and we will tell you what fits.'],
      ['Should crown molding match the ceiling or the walls?', 'It is your choice. Most homes paint the crown the same white as the baseboards and casing. Painting it like the ceiling makes the room look simpler, and like the walls makes the ceiling look taller.'],
      ['How much does crown molding installation cost?', 'It depends on the length of wall, the height of the ceiling, the number of corners, and the size and layers of the crown. Send the room sizes and a few photos for a free estimate.'],
      ['Which areas do you serve?', 'Fort Myers, Naples, Cape Coral, Bonita Springs, Estero, Sanibel Island and surrounding communities in Southwest Florida.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with the rooms, the city and a few photos. Estimates are free.`]
    ]
  },
  {
    slug: 'baseboard-installation',
    nav: 'Baseboard Installation',
    service: 'Baseboard installation',
    title: "Baseboard Installation in Fort Myers & Naples, FL | Zeferino's",
    description: `Baseboard installation in Fort Myers, Naples and Southwest Florida: new baseboards and shoe molding with tight joints, for new floors and remodels.`,
    h1: 'Baseboard installation in Fort Myers and Naples',
    lead: 'New baseboards with tight joints and seamless transitions room to room, for new construction, remodels and new floors.',
    area: AREA,
    intro: [
      'Baseboards finish the line where wall meets floor. We install new baseboards and shoe molding with coped or mitered inside corners, clean outside corners and neat returns at door casings.',
      'Baseboards are often replaced together with a new floor. We also install vinyl plank flooring, so the floor and the trim can be planned as one job.',
      'For builders and general contractors we provide labor-only baseboard and trim installation on new construction.'
    ],
    includes: ['New baseboards in any room', 'Shoe molding and quarter round', 'Baseboards after new flooring', 'Returns at door casings', 'Labor-only baseboards for builders'],
    photos: [ph.ccCorner, ph.ccHall, ph.shCasing, ph.ccStairs],
    photosTitle: 'Baseboards and trim from our projects',
    faq: [
      ['Can you install baseboards after new flooring?', 'Yes. We install vinyl plank flooring as well, so the floor and the baseboards can be done as one job.'],
      ['Should baseboards go in before or after the floor?', 'With vinyl plank, laminate, tile or wood floors, baseboards normally go in after the floor, so they cover the expansion gap along the wall. With carpet, they usually go in first.'],
      ['Is MDF or wood baseboard better in Florida?', 'Painted MDF is common in dry rooms, but it swells if water reaches a raw edge. In bathrooms, laundry rooms and areas that may get wet, PVC baseboard is the safer choice.'],
      ['How much does baseboard installation cost?', 'It depends on the linear feet, the height of the baseboard, the number of corners and doorways, and whether old baseboards have to come off. Send the room sizes and photos for a free estimate.'],
      ['Which areas do you serve?', 'Fort Myers, Naples, Cape Coral, Bonita Springs, Estero, Sanibel Island and surrounding communities.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with the rooms, the city and a few photos. Estimates are free.`]
    ]
  },
  {
    slug: 'interior-trim-installation',
    nav: 'Interior Trim Installation',
    service: 'Interior trim installation',
    title: "Interior Trim Installation in Fort Myers & Naples | Zeferino's",
    description: `Interior trim installation: crown molding, baseboards, door and window casing, wall molding, arches and interior doors. Fort Myers, Naples and Southwest Florida.`,
    h1: 'Interior trim installation in Fort Myers and Naples',
    lead: 'Crown, baseboards, casings, wall molding, arches and interior doors, installed as one complete trim package for homes and builders in Southwest Florida.',
    area: AREA,
    intro: [
      'Interior trim covers every piece that frames a room: crown molding at the ceiling, baseboards at the floor, casing around doors and windows, wall molding and paneling, and curved casing on arched openings. We install the full package or any part of it.',
      'Our work includes crown and tray ceiling trim in Fort Myers, flex molding casing on arched openings in Tampa, and picture-frame wall molding, shiplap and door casing on a commercial interior in Southaven, Mississippi.',
      'We install for homeowners and provide labor-only trim installation for builders, general contractors and millwork suppliers.'
    ],
    includes: ['Crown molding and ceiling trim', 'Baseboards and shoe molding', 'Door and window casing', 'Interior doors', 'Picture-frame wall molding, paneling and shiplap', 'Flex molding on arched openings'],
    photos: [ph.fmFoyer, ph.tpArch, ph.shMolding, ph.shCasing, ph.ccCorner, ph.tpKitchen],
    photosTitle: 'Interior trim from our projects',
    faq: [
      ['Do you install trim on arched openings?', 'Yes. We fit flex molding casing to the curve of each arch.'],
      ['Do you work on commercial interiors?', 'Our projects include interior finish carpentry at a hospital in the Memphis area: wall molding, shiplap, ceiling beams and door casing.'],
      ['In what order is interior trim installed?', 'Usually doors and casing first, then baseboards once hard floors are in, with crown molding fitted at the ceiling. The order can change with the flooring and painting schedule.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with the scope, the city and a few photos. Estimates are free.`]
    ]
  },
  {
    slug: 'custom-carpentry-southwest-florida',
    nav: 'Custom Carpentry in Southwest Florida',
    service: 'Custom carpentry',
    title: "Custom Carpentry in Southwest Florida | Zeferino's Precision Finish",
    description: `Custom carpentry in Southwest Florida: accent walls, paneling, decorative beams, arched trim, stairs and handrails. Fort Myers to Naples. Free estimates.`,
    h1: 'Custom carpentry in Southwest Florida',
    lead: 'Accent walls, wall paneling, decorative beams, arched openings, stairs and handrails: the details that give a room character.',
    area: AREA,
    intro: [
      "Beyond standard trim, Zeferino's Precision Finish builds the project-specific details that change how a room feels: wood slat accent walls, picture-frame wall molding and shiplap, decorative ceiling beams, flex molding on arches, stairs and handrails.",
      'In Southwest Florida our work includes layered frame ceilings in Fort Myers, stairs with new treads and risers in Cape Coral, and an exterior wood handrail and a rebuilt deck railing section on Sanibel Island.',
      'Tell us what you have in mind, with photos or plans, and we will review the scope with you before the free estimate.'
    ],
    includes: ['Wood slat accent walls', 'Wall paneling, picture-frame molding and shiplap', 'Decorative ceiling beams', 'Layered frame ceilings', 'Flex molding on arched openings', 'Stairs, interior and exterior handrails'],
    photos: [ph.shSlat, ph.shBeams, ph.fmFoyer, ph.ccStairs, ph.sbHandrail, ph.sbRail],
    photosTitle: 'Custom carpentry from our projects',
    faq: [
      ['What kind of custom carpentry do you do?', 'Accent walls, wall paneling, decorative beams, layered ceiling trim, arched openings, stairs and handrails.'],
      ['Which areas do you serve?', 'Fort Myers, Naples, Cape Coral, Bonita Springs, Estero, Sanibel Island and surrounding communities.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with your idea, the city and a few photos. Estimates are free.`]
    ]
  }
  ,
  {
    slug: 'accent-wall-shiplap-installation',
    nav: 'Accent Walls, Shiplap & Paneling',
    service: 'Accent wall, shiplap and wall paneling installation',
    title: "Accent Wall & Shiplap Installation in Fort Myers & Naples, FL",
    description: `Accent wall installation in Fort Myers and Naples: wood slat walls, shiplap, paneling and picture-frame molding by finish carpenters. Free estimates.`,
    h1: 'Accent wall and shiplap installation in Fort Myers and Naples',
    lead: 'Wood slat walls, shiplap, wall paneling and picture-frame molding for living rooms, bedrooms, entries and commercial interiors.',
    area: AREA,
    intro: [
      'An accent wall changes a room without moving anything else. We install wood slat walls, shiplap, wall panels and picture-frame molding, with the layout planned around outlets, switches, doors and corners before the first piece goes up.',
      'The photos below are from a hospital interior we finished in Southaven, Mississippi: a wood slat accent wall, tall shiplap walls, and picture-frame molding carried around an angled wall with matching joints at every corner. We install the same work in homes across Fort Myers, Naples and Southwest Florida.',
      'If the room also needs new baseboards, casing or crown, we install them together, so the wall treatment meets the trim cleanly.'
    ],
    includes: ['Wood slat accent walls', 'Shiplap walls and ceilings', 'Wall paneling', 'Picture-frame wall molding', 'Trim around outlets, doors and corners', 'Matching baseboards and crown'],
    photos: [ph.shSlat, ph.shShiplap, ph.shBeamsWall, ph.shMolding, ph.shPanels, ph.shCasing],
    photosTitle: 'Accent walls, shiplap and wall molding',
    related: [['interior-trim-installation', 'Interior trim'], ['decorative-ceiling-beams', 'Decorative ceiling beams'], ['baseboard-installation', 'Baseboards']],
    faq: [
      ['What types of accent walls do you install?', 'Wood slat walls, shiplap, wall paneling and picture-frame molding.'],
      ['Do you paint the wall too?', 'We install the carpentry and leave it ready for paint. Ask us about the finish when you request the estimate.'],
      ['How much does an accent wall cost to install?', 'It depends on the size of the wall, the material, the pattern, and the outlets and corners to work around. Send the wall size and a picture of the style for a free estimate.'],
      ['What do you need for an estimate?', `The width and height of the wall, a photo, and a picture of the style you like. Text them to ${PHONE} or send the form. Estimates are free.`]
    ]
  },
  {
    slug: 'decorative-ceiling-beams',
    nav: 'Decorative Ceiling Beams',
    service: 'Decorative ceiling beam installation',
    title: "Decorative Ceiling Beam Installation in Fort Myers & Naples",
    description: `Decorative ceiling beams in Fort Myers and Naples: non-structural beams fitted to flat or sloped ceilings, with clean trim. Free estimates.`,
    h1: 'Decorative ceiling beams in Fort Myers and Naples',
    lead: 'Non-structural beams that add warmth and scale to living rooms, kitchens, entries and lobbies, fitted tight to the ceiling.',
    area: AREA,
    intro: [
      'Decorative beams give a plain or vaulted ceiling structure and warmth. We lay out the spacing with you, fit each beam to the ceiling and walls, and finish the ends and joints with trim where needed.',
      'At a hospital in Southaven, Mississippi, we installed dark decorative beams at the entrance on a sloped white plank ceiling, together with the shiplap walls below them. We bring the same work to homes in Fort Myers, Naples and nearby communities.',
      'These beams are decorative. They do not carry load, and we do not remove or replace structural beams. Structural work belongs to the licensed contractor and engineer on the project.'
    ],
    includes: ['Beam layout and spacing', 'Beams on flat or sloped ceilings', 'Trim at beam ends and walls', 'Combined with shiplap or plank ceilings', 'Combined with crown molding', 'Labor-only installation for builders'],
    photos: [ph.shBeams, ph.shBeam, ph.shBeamsWall, ph.shBeamDetail],
    photosTitle: 'Decorative beams from our work',
    related: [['accent-wall-shiplap-installation', 'Accent walls and shiplap'], ['crown-molding-installation', 'Crown molding'], ['custom-carpentry-southwest-florida', 'Custom carpentry']],
    faq: [
      ['Are these beams structural?', 'No. They are decorative and do not carry load.'],
      ['Can beams go on a vaulted ceiling?', 'Yes. The beams in our photos were installed on a sloped ceiling.'],
      ['How far apart should ceiling beams be?', 'There is no fixed rule for decorative beams. They are usually spaced evenly and lined up with the room, the lights and the fans. We mark the layout with you before installing.'],
      ['Should ceiling beams match the floor?', 'They do not have to. A similar wood tone ties the room together, and a painted or darker beam gives more contrast.'],
      ['How much do decorative ceiling beams cost to install?', 'It depends on the number and length of the beams, the material, the ceiling height and whether the ceiling is flat or sloped. Send the room size and photos for a free estimate.'],
      ['How do I get an estimate?', `Send the room size, ceiling height and a few photos to ${PHONE}, or use the form. Estimates are free.`]
    ]
  },
  {
    slug: 'arched-opening-flex-molding',
    nav: 'Arched Openings & Flex Molding',
    service: 'Arched opening trim and flex molding installation',
    title: "Arched Opening Trim & Flex Molding in Fort Myers & Naples, FL",
    description: `Trim for arched doorways in Fort Myers and Naples: flexible molding casing fitted to the curve and joined to straight casing at the sides. Free estimates.`,
    h1: 'Arched opening trim and flex molding in Fort Myers and Naples',
    lead: 'Curved casing for arched doorways and passages, fitted to the exact curve and joined cleanly to the straight trim on each side.',
    area: AREA,
    intro: [
      'Many Florida homes have arched doorways left as plain drywall. Flexible molding lets the casing follow the curve, so an arch gets the same finished trim as the doors around it.',
      'In a Tampa residence we cased the arched openings through the house, to the kitchen, dining area, bathroom, hallway and other rooms. Each arch was fitted to its own curve and joined to straight casing at the sides. The photos show the trim installed and ready for paint, which is why the flexible part is a different color.',
      'We install arch casing in Fort Myers, Naples and Southwest Florida, alone or as part of a full trim package.'
    ],
    includes: ['Flex molding casing on arches', 'Straight casing at the sides', 'Arched doorways and passages', 'Profiles matched to nearby casing', 'Joints filled and ready for paint'],
    photos: [ph.tpArch, ph.tpKitchen, ph.tpDining, ph.tpRoom, ph.tpBath, ph.tpCloset3],
    photosTitle: 'Arched openings cased in Tampa, FL',
    related: [['interior-trim-installation', 'Interior trim'], ['interior-door-installation', 'Interior doors and casing'], ['trim-carpentry-naples', 'Trim carpentry in Naples']],
    faq: [
      ['Can you add trim to an arch that is only drywall?', 'Yes. Flexible molding follows the curve, and straight casing continues down each side.'],
      ['Will it match the casing on my doors?', 'We look for a flexible profile that matches your casing. Send a photo and the width of the trim you have.'],
      ['How do I get an estimate?', `Send the number of arches, the width and height of each, and a few photos to ${PHONE}. Estimates are free.`]
    ]
  },
  {
    slug: 'kitchen-cabinet-installation',
    nav: 'Kitchen Cabinet Installation',
    service: 'Kitchen cabinet installation',
    title: "Kitchen Cabinet Installation in Fort Myers & Naples, FL | Zeferino's",
    description: `Kitchen cabinet installation in Fort Myers and Naples: base, wall and tall cabinets set level, with crown on top. Homeowners and builders. Free estimates.`,
    h1: 'Kitchen cabinet installation in Fort Myers and Naples',
    lead: 'Base and wall cabinets set level and plumb, tall oven and pantry cabinets, fillers, panels and crown on top, ready for the countertop template.',
    area: AREA,
    intro: [
      "Zeferino's Precision Finish installs kitchen cabinets in new construction homes and remodels. Base cabinets are shimmed level across the run, wall cabinets are fastened to the framing and aligned with each other, and fillers, end panels and crown are fitted so the kitchen looks built in.",
      'A recent project: white shaker cabinets in a new construction home in Deep Creek, Punta Gorda, with kitchen base and wall cabinets, a tall oven cabinet, staggered-height uppers with crown, and the bathroom vanities, all set level and ready for countertops.',
      'We install cabinets supplied by the homeowner, the builder or the cabinet company. For builders and cabinet suppliers we work labor-only, on your schedule. We do not supply or fabricate cabinets, and plumbing and electrical connections are done by licensed trades.'
    ],
    includes: ['Base cabinets set level across the run', 'Wall cabinets aligned and fastened to framing', 'Tall oven and pantry cabinets', 'Fillers, end panels and scribe', 'Crown molding on top of cabinets', 'Hardware installation on request'],
    photos: [ph.pgOven, ph.pgCorner, ph.pgStagger, ph.pgReady],
    photosTitle: 'Cabinet installation in Punta Gorda',
    faq: [
      ['Do you supply the cabinets?', 'No. We install cabinets supplied by you, your builder or your cabinet company. Send us the layout and we quote the installation.'],
      ['Do you install cabinets for builders and cabinet companies?', 'Yes. We provide labor-only cabinet installation for builders, general contractors and cabinet suppliers in Southwest Florida.'],
      ['Do you connect sinks and appliances?', 'No. Plumbing and electrical connections should be done by licensed plumbers and electricians. We leave the cabinets ready for those trades and for the countertop template.'],
      ['Should the floor go in before or after the cabinets?', 'It depends on the floor. Tile is often laid first. Floating floors such as click vinyl plank and laminate normally go in after the cabinets, because fixed cabinets on top can stop the floor from moving.'],
      ['When is the countertop measured?', 'After the base cabinets are set level and fastened. The countertop company makes its template from the installed cabinets.'],
      ['Do you install upper or lower cabinets first?', 'Wall cabinets often go up first, because there is more room to work without the base cabinets in the way. The layout line is always set from the highest point of the floor.'],
      ['How much does kitchen cabinet installation cost?', 'It depends on the number of cabinets, tall units, crown, fillers and panels, and the condition of the walls and floor. Send the cabinet layout and photos for a free estimate.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with the cabinet layout, the city and a few photos. Estimates are free.`]
    ]
  },
  {
    slug: 'bathroom-vanity-installation',
    nav: 'Bathroom Cabinet & Vanity Installation',
    service: 'Bathroom cabinet and vanity installation',
    title: "Bathroom Vanity & Cabinet Installation in Fort Myers, FL",
    description: `Bathroom vanity and cabinet installation in Fort Myers, Naples and Southwest Florida: vanity bases, linen cabinets and wall cabinets set level. Free estimates.`,
    h1: 'Bathroom vanity and cabinet installation in Fort Myers',
    lead: 'Vanity base cabinets, tall linen cabinets and bathroom wall cabinets, set level and secured, ready for the countertop and the plumber.',
    area: AREA,
    intro: [
      'Bathroom cabinets have little room for error: the vanity has to be level for the top, aligned with the plumbing rough-in, and tight to the walls. We install vanity bases, double vanities, tall linen cabinets and wall cabinets in new construction and remodels.',
      'In the Deep Creek project in Punta Gorda we installed the bathroom vanities together with the kitchen: a vanity wall with base cabinets and a tall linen cabinet, and a vanity base beside the bathroom door.',
      'We install vanities and cabinets supplied by you, your builder or your cabinet company. Plumbing connections are done by a licensed plumber; we leave the vanity ready for the top and the fixtures.'
    ],
    includes: ['Single and double vanity bases', 'Tall linen cabinets', 'Bathroom wall cabinets', 'Fillers and side panels', 'Vanities set level for the countertop'],
    photos: [ph.pgVanity, ph.pgVanityDoor, ph.pgOven],
    photosTitle: 'Vanity installation in Punta Gorda',
    faq: [
      ['Do you install vanities I already bought?', 'Yes. We install vanities and cabinets supplied by the homeowner, the builder or the cabinet company.'],
      ['Do you connect the sink and faucet?', 'No. A licensed plumber makes the connections. We set the vanity level and secure so the top and fixtures can be installed.'],
      ['How much does bathroom vanity installation cost?', 'It depends on the size and number of cabinets, whether an old vanity has to come out, and the condition of the wall and floor. Plumbing is separate. Send photos for a free estimate.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with the bathroom, the city and a few photos. Estimates are free.`]
    ]
  },
  {
    slug: 'deck-railing-installation',
    nav: 'Deck & Railing Installation',
    service: 'Deck and railing carpentry',
    title: "Deck & Railing Carpentry in Fort Myers & Naples | Zeferino's",
    description: `Deck railing, balusters, deck boards and exterior wood handrails in Fort Myers, Sanibel Island and Southwest Florida. Free estimates.`,
    h1: 'Deck and railing carpentry in Fort Myers and Naples',
    lead: 'Deck railings and balusters, deck board installation and replacement, and exterior wood handrails on stairs and porches.',
    area: AREA,
    intro: [
      "Zeferino's Precision Finish builds and repairs the wood parts of outdoor living spaces: deck railings and balusters, deck boards, and handrails on exterior stairs and porches. Coastal Florida weather is hard on outdoor wood, so we pay attention to fastening, spacing and clean cuts that shed water.",
      'On Sanibel Island we rebuilt a damaged section of deck railing on a raised home, with new railing and balusters fitted to the existing rails and stairs, and installed an exterior wood handrail on the stairs and porch of another residence.',
      'For builders and general contractors we install decking and railings as a labor-only subcontractor. Work that needs a building permit, such as new structural framing, is done under the permit of the licensed contractor who holds the project.'
    ],
    includes: ['Deck railings and balusters', 'Deck board installation and replacement', 'Railing repairs on raised homes', 'Exterior wood handrails on stairs and porches', 'Labor-only decking for contractors'],
    photos: [ph.sbRail, ph.sbRailView, ph.sbRailExt, ph.sbHandrail],
    photosTitle: 'Deck and railing work on Sanibel Island',
    faq: [
      ['Do you repair deck railings?', 'Yes. On Sanibel Island we rebuilt a damaged railing section with new railing and balusters fitted to the existing deck and stairs.'],
      ['Do you pull permits for new decks?', 'No. We do not hold a general contractor license. New structural deck work is done as a subcontractor under the permit of the licensed contractor running the project.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with the deck, the city and a few photos. Estimates are free.`]
    ]
  },
  {
    slug: 'composite-trex-deck-installation',
    nav: 'Composite & Trex Deck Installation',
    service: 'Composite deck board installation',
    title: "Composite & Trex Deck Installation in Fort Myers & Naples, FL",
    description: `Composite and Trex deck board and railing installation in Fort Myers, Naples and Southwest Florida. Labor-only available. Free estimates.`,
    h1: 'Composite and Trex deck installation in Fort Myers and Naples',
    lead: 'Composite deck boards, hidden fasteners, picture-frame borders, fascia and composite railings, installed to the manufacturer’s spacing and fastening instructions.',
    area: AREA,
    intro: [
      'Composite decking such as Trex holds up well to Florida sun, rain and salt air, but it has to be installed the way the manufacturer specifies: correct joist spacing, gaps for expansion, the right fasteners and proper ventilation under the boards. We follow the installation instructions of the product you choose.',
      "We install composite deck boards, picture-frame borders, fascia boards, stair treads and composite railing systems over a sound substructure. Zeferino's is not a Trex dealer and does not sell decking; you, your builder or your supplier provide the materials.",
      'New structural framing that needs a permit is done under the licensed contractor who holds the permit. We work labor-only for builders and contractors and directly with homeowners when the substructure is already in place.'
    ],
    includes: ['Composite and Trex deck boards', 'Hidden fastener systems', 'Picture-frame borders and fascia', 'Composite stair treads', 'Composite railing systems', 'Board replacement on existing decks'],
    photos: [ph.sbRailView, ph.sbRail, ph.sbHandrail],
    photosTitle: 'Outdoor carpentry from our projects',
    photosNote: 'These photos show our wood deck railing and handrail work on Sanibel Island. Composite deck photos will be added as projects are completed.',
    faq: [
      ['Do you sell Trex or composite decking?', 'No. We install the decking and railings that you, your builder or your supplier provide.'],
      ['Can you replace wood deck boards with composite?', 'Often yes, if the framing is sound and the joist spacing meets the manufacturer’s requirements. We check the structure before quoting.'],
      ['Do you build the deck frame?', 'Structural framing that requires a permit is done under the licensed contractor holding the permit. We can install the boards and railings as their subcontractor.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with the deck size, the product and a few photos. Estimates are free.`]
    ]
  },
  {
    slug: 'interior-door-installation',
    nav: 'Interior Door Installation',
    service: 'Interior door installation',
    title: "Interior Door Installation in Fort Myers & Naples, FL | Zeferino's",
    description: `Interior door installation in Fort Myers and Naples: prehung, bifold and closet doors, casing and hardware, for new homes and remodels. Free estimates.`,
    h1: 'Interior door installation in Fort Myers and Naples',
    lead: 'Prehung interior doors, bifold and closet doors, door casing and hardware, hung plumb with even gaps and doors that close and latch cleanly.',
    area: AREA,
    intro: [
      'A well-hung door swings freely, stays where you leave it and closes with an even gap all around. We install prehung interior doors, bifold and double bifold closet doors, louvered closet doors and the casing that finishes each opening.',
      'At North Forum Reserve in Fort Myers we installed the prehung interior doors, bifold closet doors and door casing throughout a new construction home, along with the front entry door and a wall-mounted wood handrail on the stairs.',
      'We install for homeowners and work labor-only for builders and general contractors, on new construction and remodels.'
    ],
    includes: ['Prehung interior doors', 'Bifold and double bifold closet doors', 'Louvered and closet doors', 'Door casing and trim', 'Hinges, knobs and levers', 'Door adjustments and rehanging'],
    photos: [ph.nfrHall, ph.nfrBifold, ph.nfrBedroom, ph.nfrSloped, ph.tpCloset],
    photosTitle: 'Interior doors at North Forum Reserve, Fort Myers',
    faq: [
      ['Do you install bifold closet doors?', 'Yes. Our North Forum Reserve project in Fort Myers included single and double bifold closet doors with casing.'],
      ['Can you replace old interior doors?', 'Yes. We remove the old doors and install new prehung or slab doors with new casing where needed.'],
      ['What is the difference between a prehung and a slab door?', 'A prehung door comes already hinged in its frame. A slab is only the door, fitted to the frame you have. Prehung is the usual choice when the old frame is damaged or out of square.'],
      ['How much does interior door installation cost?', 'It depends on the number of doors, prehung or slab, the casing, the hardware and the condition of the openings. Send the door count and photos for a free estimate.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with the number of doors, the city and a few photos. Estimates are free.`]
    ]
  },
  {
    slug: 'stair-handrail-installation',
    nav: 'Stair & Handrail Installation',
    service: 'Stair finishing and handrail installation',
    title: "Stair & Handrail Installation in Fort Myers & Naples, FL",
    description: `Stair treads, risers, nosing and interior or exterior handrails in Cape Coral, Fort Myers, Naples and Southwest Florida. Free estimates.`,
    h1: 'Stair and handrail installation in Fort Myers and Naples',
    lead: 'New stair treads and risers, nosing matched to new flooring, and interior and exterior handrails installed secure and at a comfortable height.',
    area: AREA,
    intro: [
      'Stairs are the most visible carpentry in a two-story home. We finish staircases with new treads and risers, fit stair nosing when new flooring goes in, and install wall-mounted and exterior handrails.',
      'In Cape Coral we finished a staircase with dark wood treads and white risers together with vinyl plank flooring through the house. At North Forum Reserve in Fort Myers we installed a wall-mounted wood handrail, and on Sanibel Island an exterior wood handrail on the stairs and porch.',
      'We work on existing stair structures. New stair framing that needs a permit is done under the licensed contractor holding the project permit.'
    ],
    includes: ['Wood stair treads and risers', 'Stair nosing with new flooring', 'Wall-mounted handrails', 'Exterior wood handrails', 'Stair skirt and trim'],
    photos: [ph.ccStairsBefore, ph.ccStairs, ph.ccStairsTop, ph.nfrHandrail, ph.sbHandrail],
    photosTitle: 'Stairs and handrails from our projects',
    faq: [
      ['Can you redo my stairs when I get new floors?', 'Yes. In Cape Coral we installed new treads and risers together with vinyl plank flooring through the house.'],
      ['Do you install exterior handrails?', 'Yes. On Sanibel Island we installed an exterior wood handrail on the stairs and porch of a residence.'],
      ['Can carpeted stairs be changed to wood?', 'Often yes. The carpet comes off, the stairs underneath are checked, and new treads and risers are fitted to each step.'],
      ['How much does stair or handrail installation cost?', 'It depends on the number of steps, the material, the length of the rail and what has to be removed first. Send photos of the staircase for a free estimate.'],
      ['How do I get an estimate?', `Call or text ${PHONE}, or send the form with the staircase, the city and a few photos. Estimates are free.`]
    ]
  },
  {
    slug: 'finish-carpentry-subcontractor',
    nav: 'Finish Carpentry Subcontractor for Builders',
    service: 'Finish carpentry subcontracting',
    audience: 'Builders, general contractors, purchasing managers, superintendents and construction managers',
    title: "Finish Carpentry & Trim Subcontractor in Fort Myers, FL",
    description: `Labor-only finish carpentry subcontractor for builders and GCs, Fort Myers to Naples: trim, baseboards, crown, doors, casing, stairs and cabinets.`,
    h1: 'Finish carpentry subcontractor for builders and contractors',
    lead: 'Labor-only trim and cabinet installation crews for builders, general contractors, superintendents and cabinet companies across Southwest Florida.',
    area: AREA,
    intro: [
      "Zeferino's Precision Finish works as a finish carpentry subcontractor on new construction and remodels. You supply the materials and the schedule; our crew installs baseboards, casing, crown molding, interior doors, stair parts and cabinets, and leaves the house ready for paint and punch.",
      'Our work for builders includes crown molding, tray ceiling trim and layered frame ceilings in new homes at Esplanade Lake Club in Fort Myers; interior doors, bifold doors, casing and a stair handrail at North Forum Reserve in Fort Myers; and kitchen and bathroom cabinets in a new home in Deep Creek, Punta Gorda. Several of our projects were completed as a subcontractor for other companies.',
      "Zeferino's Inc. is the company behind Zeferino's Precision Finish. We do not hold a general contractor license and do not pull building permits: we install finish carpentry under the builder or general contractor who runs the job. Ask us for our company documents for your vendor setup."
    ],
    includes: ['Labor-only installation', 'Baseboards and shoe molding', 'Door and window casing', 'Crown molding and tray ceilings', 'Interior doors and bifold doors', 'Stair treads, risers and handrails', 'Kitchen and bath cabinet installation', 'Punch-list and warranty touch-ups'],
    photos: [ph.fmTrayAfter, ph.nfrHall, ph.pgOven, ph.fmFoyer, ph.nfrHandrail, ph.shSlat],
    photosTitle: 'Work completed for builders',
    faq: [
      ['Do you work labor-only?', 'Yes. Builders, general contractors and cabinet companies supply the materials and we provide the installation crew.'],
      ['Which areas do you cover?', `Fort Myers, Naples, Estero, Bonita Springs, Cape Coral, Sanibel Island, Punta Gorda, Port Charlotte and Babcock Ranch.`],
      ['Do you handle commercial interiors?', 'Most of our work is residential. Our projects also include interior finish carpentry at a hospital in the Memphis area: wall molding, shiplap, ceiling beams and door casing.'],
      ['How do we add you as a vendor?', `Email ${EMAIL} or call ${PHONE}. We send our company documents and can bid from plans or a walkthrough.`]
    ]
  },
  {
    slug: 'cabinet-installation-subcontractor',
    nav: 'Cabinet Installation Subcontractor',
    service: 'Cabinet installation subcontracting',
    audience: 'Cabinet companies, kitchen and bath showrooms, builders and general contractors',
    title: "Cabinet Installation Subcontractor in Fort Myers & Naples, FL",
    description: `Labor-only cabinet installers for cabinet companies, showrooms, builders and GCs in Fort Myers, Naples and Southwest Florida. Free estimates.`,
    h1: 'Cabinet installation subcontractor in Fort Myers and Naples',
    lead: 'Labor-only cabinet installation for cabinet companies, kitchen and bath showrooms, builders and general contractors from Punta Gorda to Naples.',
    area: AREA,
    intro: [
      'Cabinet companies and builders need installers who show up on schedule, set the boxes level and leave the job ready for the countertop template. We install kitchen base and wall cabinets, tall oven and pantry cabinets, bathroom vanities and linen cabinets, fillers, panels and crown.',
      'In Deep Creek, Punta Gorda, we installed the white shaker kitchen and bathroom cabinets in a new construction home: base and wall cabinets, staggered uppers with crown, a tall oven cabinet and the vanities.',
      'We install the cabinets you supply, from your layout. We do not sell or fabricate cabinets, and plumbing and electrical connections are left to licensed trades.'
    ],
    includes: ['Labor-only cabinet installation', 'Kitchen base and wall cabinets', 'Tall oven and pantry cabinets', 'Bathroom vanities and linen cabinets', 'Fillers, panels and scribe', 'Crown and light rail'],
    photos: [ph.pgOven, ph.pgCorner, ph.pgStagger, ph.pgReady, ph.pgVanity],
    photosTitle: 'Cabinet installation in Punta Gorda',
    faq: [
      ['Do you install for cabinet companies?', 'Yes. We work labor-only for cabinet suppliers, showrooms, builders and general contractors.'],
      ['Which areas do you cover?', 'Punta Gorda, Port Charlotte, Cape Coral, Fort Myers, Estero, Bonita Springs, Naples and Babcock Ranch.'],
      ['How do we schedule an install?', `Email the layout to ${EMAIL} or call ${PHONE}. We confirm the scope and the date.`]
    ]
  }
];

/* ---------- templates ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Small WebP copies made by scripts/optimize-images.py
const opt = (src, w) => '/opt' + src.replace(/\.(jpe?g|png)$/i, '') + '-' + w + '.webp';
const WM = '<span class="wm sm"><img class="wz" src="/images/wm-z.webp" alt=""><img class="ww" src="/images/wm-word.webp" alt=""></span>';
const city = n => ({ '@type': 'City', name: n, containedInPlace: { '@type': 'State', name: 'Florida' } });

const svcLinks = current => `<ul class="svc-links">${pages.map(p => `<li><a href="/${p.slug}/"${p.slug === current ? ' aria-current="page"' : ''}>${esc(p.nav)}</a></li>`).join('')}</ul>`;

const footer = `<footer class="site">
  <div class="wrap">
    <div class="foot-top">
      <img class="foot-logo" src="/images/logo-horizontal.webp" alt="Zeferino's Precision Finish &amp; Remodeling" width="1000" height="324" loading="lazy">
      <div><p>Precision in every detail.</p></div>
    </div>
    <div class="foot-grid">
      <div class="foot-about">
        <h3>Zeferino's Inc.</h3>
        <p>Precision Finish &amp; Remodeling. Finish carpentry and flooring installation for homeowners and builders in Southwest Florida.</p>
        <a class="procore-badge" href="https://network.procore.com/p/zeferinos-inc-fort-myers" target="_blank" rel="dofollow noopener"><img src="https://network.procore.com/assets/static/procore-black-badge.svg" alt="Procore Black Badge" width="150" height="90" loading="lazy"></a>
      </div>
      <div>
        <h3>Services</h3>
        <ul>${pages.map(p => `<li><a href="/${p.slug}/">${esc(p.nav)}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h3>Company</h3>
        <ul><li><a href="/#projects">Projects</a></li><li><a href="/#builders">For builders</a></li><li><a href="/#about">About</a></li><li><a href="/#contact">Free estimate</a></li><li><a href="https://g.page/r/CXTSTTdy2QNmEAI/review" target="_blank" rel="noopener">Leave a Google review</a></li></ul>
      </div>
      <div class="foot-contact">
        <h3>Contact</h3>
        <ul>
          <li><a href="tel:${TEL}">${PHONE}</a></li>
          <li><a href="mailto:${EMAIL}">${EMAIL}</a></li>
          <li><a href="${IG}" target="_blank" rel="noopener">@zeferinosprecisionfinish</a></li>
          <li><a href="${FB}" target="_blank" rel="noopener">Zeferino&#39;s INC</a></li>
          <li><span>Southwest Florida</span></li>
        </ul>
      </div>
    </div>
  </div>
  <div class="foot-bottom"><div class="wrap"><span>© 2026 Zeferino's Inc. All rights reserved.</span><span>zeferinosusa.com</span></div></div>
</footer>`;

function page(p) {
  const url = `${SITE}/${p.slug}/`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': url + '#service',
      name: p.h1,
      serviceType: p.service,
      url,
      description: p.description,
      provider: { '@type': 'HomeAndConstructionBusiness', '@id': BIZ_ID, name: BIZ_NAME, url: SITE + '/', telephone: '+1-239-324-1224' },
      areaServed: p.area.map(city),
      ...(p.audience ? { audience: { '@type': 'BusinessAudience', audienceType: p.audience } } : {})
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': url + '#faq',
      mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: p.nav, item: url }
      ]
    }
  ];
  const og = SITE + p.photos[0].src;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#161514">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Zeferino's Precision Finish &amp; Remodeling">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
${JSON.stringify(ld)}
</script>
<link rel="preload" href="/fonts/pagella-regular.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="/fonts/inter-300.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="/css/site.css">
<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body class="svc-page">
<a class="skip" href="#main">Skip to content</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-phone" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5" width="18" height="14"/><path d="m3 6 9 7 9-7"/></g></symbol>
  <symbol id="i-ig" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".9" fill="currentColor" stroke="none"/></g></symbol>
  <symbol id="i-fb" viewBox="0 0 24 24"><path fill="currentColor" d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21z"/></symbol>
</svg>
<div class="topbar">
  <div class="wrap">
    <span class="area">Finish carpentry and trim installation in Southwest Florida</span>
    <div class="topbar-links">
      <a href="tel:${TEL}"><svg class="icon"><use href="#i-phone"/></svg>${PHONE}</a>
      <a class="wide" href="mailto:${EMAIL}"><svg class="icon"><use href="#i-mail"/></svg>${EMAIL}</a>
      <a href="${IG}" target="_blank" rel="noopener" aria-label="Instagram"><svg class="icon"><use href="#i-ig"/></svg><span class="wide">Instagram</span></a>
      <a href="${FB}" target="_blank" rel="noopener" aria-label="Facebook"><svg class="icon"><use href="#i-fb"/></svg><span class="wide">Facebook</span></a>
    </div>
  </div>
</div>
<header class="site">
  <div class="wrap">
    <a class="brand" href="/" aria-label="Zeferino's Inc. home">
      <img class="brand-logo" src="/images/logo-horizontal-640.webp" alt="Zeferino's Precision Finish &amp; Remodeling" width="640" height="208">
      <span class="brand-compact" aria-hidden="true"><img class="bz" src="/images/wm-z.webp" alt="" width="160" height="135"><img class="bw" src="/images/wm-word.webp" alt="" width="420" height="66"></span>
    </a>
    <nav class="main" aria-label="Main">
      <a href="/#services">Services</a>
      <a href="/#projects">Projects</a>
      <a href="/#builders">Builders</a>
      <a href="/#about">About</a>
      <a class="btn" href="/#contact">Free estimate</a>
    </nav>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobileNav" aria-label="Open menu" onclick="toggleMenu()">
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" stroke="currentColor" stroke-width="1.4"/></svg>
    </button>
  </div>
  <nav class="mobile-nav" id="mobileNav" aria-label="Mobile">
    <a href="/">Home</a>
    <a href="/#services">Services</a>
    <a href="/#projects">Projects</a>
    <a href="/#builders">For builders</a>
    <a href="/#about">About</a>
    <a class="btn" href="/#contact">Request a free estimate</a>
  </nav>
</header>

<main id="main">
  <section class="page-head dark">
    <img class="watermark" src="/images/logo-z-600.webp" alt="">
    <div class="wrap">
      <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> &nbsp;/&nbsp; <a href="/#services">Services</a> &nbsp;/&nbsp; ${esc(p.nav)}</nav>
      <h1>${esc(p.h1)}</h1>
      <p class="lead">${esc(p.lead)}</p>
      <div class="cta-row" style="margin-top:36px">
        <a class="btn" href="/#contact">Request a free estimate</a>
        <a class="btn line" href="tel:${TEL}">${PHONE}</a>
      </div>
    </div>
  </section>

  <section class="band">
    <div class="wrap two">
      <div class="prose">
        <div class="kicker">${esc(p.service)}</div>
        <h2>What we install</h2>
        ${p.intro.map(t => `<p>${esc(t)}</p>`).join('\n        ')}${p.related ? `\n        <p>Related: ${p.related.map(([s, t]) => `<a href="/${s}/">${esc(t)}</a>`).join(', ')}.</p>` : ''}
      </div>
      <aside class="aside-box" aria-label="Summary">
        <h2>Included</h2>
        <ul>${p.includes.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
        <p style="font-size:15px;color:var(--stone)">For homeowners, builders and general contractors. Labor-only installation is available.</p>
        <a class="btn ink" href="/#contact">Request a free estimate</a>
      </aside>
    </div>
  </section>

  <section class="band linen">
    <div class="wrap">
      <div class="section-head">
        <div><div class="kicker">Real job-site photographs</div><h2>${esc(p.photosTitle)}</h2></div>
        <p class="lead">${esc(p.photosNote || 'Every photo is from a project completed by our crew. The caption shows where the work was done.')}</p>
      </div>
      <div class="photo-grid">
        ${p.photos.map(x => `<figure><div class="ph"><img src="${opt(x.src, 800)}" srcset="${opt(x.src, 800)} 800w, ${opt(x.src, 1600)} 1600w" sizes="(max-width:640px) 92vw, 380px" alt="${esc(x.caption)}, ${esc(x.city)}" loading="lazy">${WM}</div><figcaption><b>${esc(x.city)}</b> · ${esc(x.caption)}</figcaption></figure>`).join('\n        ')}
      </div>
      <div class="band-foot"><p>See every project, room by room.</p><a class="more" href="/#projects">View completed projects</a></div>
    </div>
  </section>

  <section class="band">
    <div class="wrap">
      <div class="section-head">
        <div><div class="kicker">How we work</div><h2>From free estimate to final inspection</h2></div>
      </div>
      <div class="steps">
        <div class="step"><div class="num">i.</div><h3>Tell us about the project</h3><p>Call, email or send the form with the scope, the city and a few photos if you have them.</p></div>
        <div class="step"><div class="num">ii.</div><h3>Free estimate</h3><p>We review the scope with you and send a free estimate for the work.</p></div>
        <div class="step"><div class="num">iii.</div><h3>Installation</h3><p>We schedule the job and install with attention to alignment, joints and clean transitions.</p></div>
        <div class="step"><div class="num">iv.</div><h3>Final inspection</h3><p>We review the finished work with you before the job is closed out.</p></div>
      </div>
    </div>
  </section>

  <section class="band linen">
    <div class="wrap">
      <div class="kicker">Questions</div>
      <h2 style="margin-bottom:24px">Common questions</h2>
      <div class="faq">
        ${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="band">
    <div class="wrap">
      <div class="kicker">Our services</div>
      <h2 style="margin-bottom:32px">All services</h2>
      ${svcLinks(p.slug)}
      <p style="margin-top:36px;color:var(--stone)">Service area:</p>
      <ul class="area-list">${AREA.map(a => `<li>${esc(a)}</li>`).join('')}<li>and surrounding communities</li></ul>
    </div>
  </section>

  <section class="band dark closing">
    <div class="wrap">
      <div class="kicker" style="justify-content:center">Let's talk</div>
      <h2>Tell us about your project.</h2>
      <p class="lead">Send the scope and a few photos, and we'll get back to you with a free estimate.</p>
      <div class="cta-row">
        <a class="btn" href="/#contact">Request a free estimate</a>
        <a class="btn line" href="tel:${TEL}">${PHONE}</a>
      </div>
    </div>
  </section>
</main>

${footer}
<script>
function toggleMenu(){const n=document.querySelector('#mobileNav'),b=document.querySelector('.menu-btn');const o=!n.classList.contains('open');n.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Open menu')}
</script>
</body>
</html>
`;
}

// lastmod only moves when the main content of a page really changed.
const today = new Date().toISOString().slice(0, 10);
const read = f => { try { return readFileSync(f, 'utf8'); } catch { return ''; } };
const lastmod = Object.fromEntries([...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc><lastmod>(.*?)<\/lastmod>/g)].map(m => [m[1], m[2]]));
const mainOf = html => (html.match(/<main[\s\S]*<\/main>/) || [''])[0];
for (const p of pages) {
  const file = `${p.slug}/index.html`, html = page(p);
  if (mainOf(read(file)) !== mainOf(html)) lastmod[`${SITE}/${p.slug}/`] = today;
  mkdirSync(p.slug, { recursive: true });
  writeFileSync(file, html);
}
// After editing the home page content, run with HOME_CHANGED=1.
if (process.env.HOME_CHANGED) lastmod[SITE + '/'] = today;

/* ---------- sitemap: only real, canonical, indexable URLs ---------- */
const urls = ['/', ...pages.map(p => `/${p.slug}/`), '/cleaning/'];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${lastmod[SITE + u] || today}</lastmod></url>`).join('\n')}
</urlset>
`);

console.log('Built', pages.length, 'service pages, css/site.css and sitemap.xml');
