---
version: 1
slug: "apps-landing-src-app"
primary_target: "apps/landing/src/app"
related_targets: []
---

# Public agency site (landing)

Scope: tenant public website, starting with Home and Project detail; later routes (areas, listings, developers, blog, about, contact, legal) inherit this world.
Mode: Persuade.

Audience and job: investors first (often overseas, arriving on a phone from a WhatsApp link), residents second. They need a project's real facts fast, then a named advisor. Action: book a free consultation / WhatsApp an advisor, in working form on every page. Proof: curated Exclusives with real facts, the real Google rating, the real partner developers.

Constraints: every visual value comes from tenant theme tokens so other agencies restyle the same world; EN and RTL Arabic mirror exactly; no invented facts; WCAG 2.2 AA holds even where the reference site fails it.

Replaced worlds: Painted Hull (too loud), Private Collection (plain, generic), Filtered Light (built and shipped 2026-10; replaced on the client's instruction 2026-10-16 to match the incumbent lamaison-re.com identity).

## Direction contract

THESIS: The incumbent lamaison-re.com identity, rebuilt properly. The client pinned it: champagne gold on white, Poppins throughout, rounded cards with soft shadows, a skyline hero behind a floating search bar. It refuses the "redesign it into something calmer" move three prior worlds already made here — the brief is fidelity to the existing brand, not a fourth opinion about it.

OWN-WORLD: White and warm-cream grounds (`#ffffff`, `#f9f7f2`) under champagne gold (`#c5ac77`) with a deeper gold for text that must carry contrast; charcoal `#31312c` for reading. Poppins 300–700 is the whole voice: light at display sizes, semibold for the gold half of a heading. Generous radii (13px cards, 18px image tops, pill search and chips), soft low-opacity shadows, photography in rounded frames, gold hairline accents. Two-tone section headings: charcoal phrase + gold phrase. No serif anywhere.

STORY: The visitor lands on the skyline, searches or scrolls, meets three Exclusives as cards with their real facts, scans the latest off-plan projects, picks an area from the mosaic, reads who La Maison is with the confirmed figures, watches the walkthrough, sees the real 4.9 Google rating and the partner developers, and books a free consultation beside a named advisor.

FIRST VIEWPORT: White masthead, 84px: gold-mark logo at the inline start, uppercase tracked Poppins nav centred, WhatsApp action at the end. Below it the hero at ~660px: the Abu Dhabi skyline photograph bleeding to the page edges and fading to white at top and sides, "YOUR GATEWAY TO PRESTIGE" across it in Poppins 300 uppercase gold at ~80px with PRESTIGE in 700, and a floating white pill search bar (area field, type select, action select, gold Search button) crossing the photograph's lower third.

FORM: Pinned by the user, 2026-10-16 — "match the design of lamaison-re.com". No concept-seed roll and no seed key: a pinned direction beats the roll. Signature interaction: the search pill lifts and its gold button fills on focus-within, and cards raise their shadow and warm their image on hover; reduced motion holds everything still.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Memorable moment: the skyline dissolving into white behind the floating search pill.

## Recorded deviations from the reference site

- **Contrast holds at AA.** The reference sets `#c5ac77` gold as body-size text on white (~2.2:1). Gold stays the identity, but text-sized gold uses a deeper step that passes 4.5:1, and display-sized gold passes 3:1. PRODUCT.md's WCAG 2.2 AA commitment and the theme engine's contrast checks are not negotiable.
- **Retired claims are not carried over.** The reference homepage's "Unbeatable Prices", "100,000 customers", "established 2014", "AED 10 Billion+ sold in 2024", "5000+ properties", "10+ languages" and "Partnered 100+ developers" are retired or unverified per PRODUCT.md. The matching sections are built, and filled with the confirmed figures (operating since 2018, 2,000+ completed projects, 1,130+ client relationships).
- **Tokens, not hex.** The reference is hard-coded WordPress CSS. Here every value compiles from `packages/theme` so another tenant restyles the same structure; La Maison's gold is the `laMaison` preset, not a literal in the stylesheet.

Unresolved: named advisors beyond the one portrait; Arabic project names need confirmation; real legal pages.
