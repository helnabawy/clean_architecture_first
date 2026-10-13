# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Agency websites (public).** First tenant: La Maison Real Estate, Abu Dhabi.
- **Primary: property investors.** Many are overseas, and they buy off-plan or completed units in Abu Dhabi as investments. They compare projects, developers, payment plans, handover dates and areas, often remotely. They tend to move from the website into a WhatsApp or phone conversation with an advisor before committing.
- **Secondary: UAE residents** buying or renting a home to live in, through the Buy and Rent listings and area pages.
- **Bilingual audience.** Visitors read English or Arabic, and Arabic pages are fully right-to-left.

**Admin portal (internal).** People at each agency run their own site:
- **Agency admins** control the brand, theme, navigation and users.
- **Editors** build pages and maintain projects, listings, areas, developers and posts.
- **Agents** work the leads assigned to them.
- **The platform super-admin** onboards agencies.

## Product Purpose

The platform replaces La Maison's WordPress site (wpestate theme with Elementor, WPBakery and Revolution Slider) with a fast, search-first website and an admin portal.
- **Agencies own their sites.** Each agency edits every section, its theme and its brand, and previews changes before publishing.
- **Success for visitors:** the site generates qualified leads (consultations, call requests, brochure downloads, WhatsApp chats) from investors.
- **Success for editors:** they can change any section or project page without a developer.
- **Success in search:** the content ranks and gets cited by both classic and AI search engines.

## Positioning

**La Maison is a premium advisor, not a volume or discount broker.**
- **Its edge:** curated exclusive mandates ("La Maison Exclusives") and trusted, personal advice backed by direct partnerships with Abu Dhabi developers.
- **Retired message:** the old site's "unbeatable prices" line does not reflect the brand.

**The platform is built for La Maison first and may be sold later.** Other agencies may become paying tenants once it is proven. So every agency site must carry its own identity on the same structure, and nothing La Maison-specific may be hard-wired into the platform.

## Operating Context

- **Market:** Abu Dhabi, focused on Saadiyat, Yas, Al Reem, Jubail, Al Raha Beach, Hudairiyat, Ramhan and Zayed City.
- **Partner developers** include Aldar, Emaar, DAMAC, Eagle Hills, Bloom, Reportage, Imkan and Nakheel, among others.
- **Facts investors weigh:**
  - project status (off-plan, under construction, ready);
  - handover date;
  - starting price, or "price on request";
  - size and bedroom ranges;
  - payment plan milestones (e.g. 10/90);
  - regulator permit numbers;
  - travel times to landmarks.
- **Where conversations happen:** WhatsApp is the main channel and the phone the second. Lead forms ask for name, mobile and email, plus consent.
- **Brochures** are gated behind a lead form.
- **Admin work happens at a desk:** editors and agency admins use the portal on desktop to build pages, maintain project data and triage leads.

## Capabilities and Constraints

**Already built in `platform/`:**
- Payload CMS 3 on Next.js 16 with Postgres, multi-tenant from day one, with English and Arabic content.
- Every agency gets its own domains, brand, theme (colour, typography, corner and spacing settings with readable-contrast checks), navigation and content.
- Pages are built from section blocks. Each section has layout variants and can be hidden.
- Content types: Projects, Listings, Areas (nested), Developers, Posts, Agents, Testimonials and Leads.
- Drafts, autosave, scheduled publishing, version history, and live preview at mobile, tablet and desktop sizes.

**Planned:** the public site, which is fully static with on-demand refresh. It will carry structured data, hreflang, sitemaps, `llms.txt`, Markdown versions of pages, and permanent redirects from every old WordPress URL.

**Constraints:**
- UAE PDPL: a privacy policy and consent on lead forms are required.
- The site must look and work equally well in English and in right-to-left Arabic.
- The public pages must load fast on mobile connections.

**Terminology:** "Exclusives" (La Maison's curated mandates), "off-plan", "handover", "payment plan", "permit number", "area" (a community or district), "developer".

**Not decided yet:** languages beyond English and Arabic, and the CRM integration target.

## Brand Commitments

- The **La Maison** name and logo are kept.
- Everything else is open to redesign: colours, typography, imagery treatment and layout. The old site's look counts as evidence, not as a constraint.
- Voice: a premium, trusted advisor. The tone is confident and specific, never "best deals" discount language.
- **Calm over loud (client decision, 2026-10).** The first public-site world (a painted dhow hull: saturated island colours, huge stencil type) was rejected as not premium, not clearly real estate, and too heavy. Future surfaces stay calm, photograph-led and clearly a property business: quiet grounds, hairline structure, one restrained action colour, generous space.

## Evidence on Hand

**La Maison will supply:**
- official developer renders, floor plans and brochures;
- its own photography of the team, office and exclusive properties;
- its brokerage licence and project permit numbers;
- permission to show its real Google rating and selected Google reviews.

**Company facts (confirmed):**
- operating since **2018**;
- **2,000+ completed projects**;
- **1,130+ client relationships**.

Retired figures: the homepage's "100,000 customers", "established 2014" and "AED 10B+ sold in 2024" must not be used.

**Scraped content (2026-10-13)** is the source for areas, developers (about 38), project data and blog posts. The WordPress REST API at `lamaison-re.com/wp-json` is publicly readable for migration.

**Absent:**
- no named team bios beyond what La Maison supplies;
- no awards;
- no press coverage;
- no case studies.

Do not fabricate testimonials, statistics, awards or returns-on-investment claims.

## Product Principles

1. **Answer the investor's question first.** Price, status, handover, payment plan, developer and location come before atmosphere, both on the page and in the data.
2. **Every fact has one source.** Company figures, project facts and contacts come from structured content, with dates and sources. Nothing contradictory is duplicated in copy.
3. **The conversation is the conversion.** Every page leads naturally to a named advisor via WhatsApp, a call or a consultation, without pop-up pressure.
4. **The structure is shared; the identity is each agency's.** Agencies change the theme, content and order of sections. The platform guarantees quality, readability and speed whatever they choose.
5. **Built to be cited.** Pages are written and structured so search engines and AI assistants can quote them accurately.

## Accessibility & Inclusion

- WCAG 2.2 AA across public sites and the admin portal. Colour contrast is enforced in the theme engine.
- English and Arabic are both first-class: right-to-left layout, Arabic typefaces matched to the Latin ones, and Arabic text alternatives for images.
- Mobile-first for public visitors, many of whom arrive from messaging apps on phones.
