---
name: Painted Hull
description: The public agency site as a signwritten dhow hull. Every tenant re-paints the same hull; La Maison is the default paint.
colors:
  hull-teal: "#0e4d50"
  paint-yas: "#0f4c55"
  paint-saadiyat: "#1d3a6e"
  paint-reem: "#4b2846"
  paint-jubail: "#2c4f30"
  ochre-mark: "#d3983c"
  signal-red: "#bf3b32"
  signal-red-deep: "#9e2721"
  signwriter-white: "#f9fafa"
  sea-glass: "#c5e1e2"
  tar: "#181d1d"
  hatch-tar: "#2a3031"
  ballast-slate: "#525c5c"
  muted-slate: "#687373"
  chalk: "#fbfcfc"
  sheet-white: "#ffffff"
  footer-chalk: "#f6f7f7"
  seam-grey: "#d7dcdc"
  rule-grey: "#9da7a7"
  danger-red: "#c53732"
typography:
  display:
    fontFamily: "Reem Kufi, ui-serif, Georgia, serif"
    fontSize: "clamp(3rem, min(11vw, 17.6cqi), 11rem)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "0"
  headline:
    fontFamily: "Reem Kufi, ui-serif, Georgia, serif"
    fontSize: "clamp(2.25rem, 5vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "0"
  title:
    fontFamily: "Reem Kufi, ui-serif, Georgia, serif"
    fontSize: "clamp(1.875rem, 3.4vw, 3rem)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "0"
  figures:
    fontFamily: "Big Shoulders Stencil Text, Readex Pro, ui-sans-serif, sans-serif"
    fontSize: "clamp(1.375rem, 2vw, 2rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.02em"
    fontFeature: "\"tnum\" 1, \"lnum\" 1"
  body-lead:
    fontFamily: "Readex Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1.25vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Readex Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Readex Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.14em"
rounded:
  sm: "2px"
spacing:
  gutter: "clamp(20px, 4vw, 56px)"
  container: "1440px"
  plank: "clamp(52px, 6.4vh, 72px)"
  section: "clamp(72px, 11vh, 128px)"
  section-tight: "clamp(40px, 6vh, 64px)"
  band: "6px"
  xs: "6px"
  sm: "8px"
  md: "14px"
  lg: "18px"
  xl: "28px"
components:
  button-action:
    backgroundColor: "{colors.signal-red}"
    textColor: "{colors.signwriter-white}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "14px 22px"
    height: "52px"
  button-action-hover:
    backgroundColor: "{colors.signal-red-deep}"
    textColor: "{colors.signwriter-white}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.signwriter-white}"
    rounded: "{rounded.sm}"
    padding: "14px 22px"
    height: "52px"
  hull-number:
    backgroundColor: "transparent"
    textColor: "{colors.signwriter-white}"
    typography: "{typography.figures}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
    size: "48px"
  hull-number-active:
    backgroundColor: "{colors.ochre-mark}"
    textColor: "{colors.tar}"
  gunwale:
    backgroundColor: "{colors.tar}"
    textColor: "{colors.footer-chalk}"
    height: "72px"
  input-field:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.tar}"
    rounded: "{rounded.sm}"
    padding: "12px 14px"
    height: "52px"
  lead-form:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.tar}"
    rounded: "{rounded.sm}"
    padding: "clamp(24px, 3vw, 40px)"
  waterline-fact:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.tar}"
    typography: "{typography.figures}"
    padding: "clamp(14px, 2.2vh, 22px) clamp(14px, 1.6vw, 24px)"
  amenity-chip:
    backgroundColor: "transparent"
    textColor: "{colors.tar}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
---

# Design System: Painted Hull

## Overview

**Creative North Star: "The Signwritten Hull"**

The public site is a dhow hull seen broadside at Mina Zayed: whole sections painted in gloss marine enamel over planked timber, names signwritten bow-high in Kufi capitals, facts stencilled at the waterline, a tar gunwale on top. Each place owns its paint. An island's colour is the ground of every section that speaks for it, so a visitor reads where a project sits before reading a word. Hierarchy comes from scale alone: names are enormous, facts are stencilled, reading text stays calm.

The system has two layers. The **invariant layer** (composition, colour roles, the three type voices, bands and frames, the one motion) is the same for every tenant, because every colour and face in the stylesheet is a CSS variable that the theme package compiles per tenant. The **La Maison layer** is the `paintedHull` preset (brand hue 200 at chroma 0.075, ochre accent at hue 75, signal action at hue 28, sharp radius, the `hull` font pairing) plus the island paints stored per Area in the CMS. The hex values in the frontmatter are La Maison's compiled defaults. Another agency changes the values and keeps the hull.

The page reads in one vertical order: gunwale, name, waterline, then the detail below the water. English and Arabic mirror exactly, and each script keeps its own voice. The build refuses the drone-skyline hero with a centred serif promise and a search bar, gold as a luxury signal, and icons standing in for words.

**Key Characteristics:**
- Whole-section painted grounds with faint carvel plank seams, never cards floating on a page.
- Three type voices: signwriting for names, stencil figures for every number, a quiet sans for reading.
- Ochre marks every structural edge: gunwale band, waterline band, hatch frames, active hull number, focus ring.
- Signal red is the action paint and appears on nothing else.
- Tar-black frames (6px) instead of shadows.
- Numbers drawn to scale: payment plans, size ranges and distances are rulers.

## Colors

Deep island enamels on chalk, edged with tar and ochre, with one signal red kept for the advisor.

### Primary
- **Island Paint** (`--paint`, falling back to Hull Teal): the ground of every painted section (hull, island tiles, advisor band, advisor plate), the name colour of a project in the mooring list, the first segment of every ruler, the frame of a mooring thumbnail and the fill of distance bars. La Maison's paints, stored per Area in the CMS: **Yas Sea-Teal**, **Saadiyat Indigo**, **Reem Plum**, **Jubail Mangrove**. A paint must reach at least 7:1 against white. The CMS validates this.
- **Hull Teal** (`--color-hull`, brand ramp step 800): the tenant's default hull paint. Used when a section has no island of its own, for example the home advisor band or a page without an area.

### Secondary
- **Ochre Mark** (`--color-mark`, accent ramp, the nearest step to 400 that reaches 3:1 on the hull): the registration colour. It paints the 6px gunwale and waterline bands, the 6px footer band, the 2px hatch inner line and its corner ticks, the active hull number, the other-script name on a painted ground, island counts, register-line values, footer column heads, link underlines on painted grounds, the developer-roll bullet square, the middle ruler segment, the focus ring and the text selection.

### Tertiary
- **Signal Red** (`--color-action`): the fill of action buttons only. These are WhatsApp an advisor, Request a consultation, and the floating WhatsApp plate. Hover deepens it to **Signal Red Deep** (`--color-action-hover`). The checkbox accent colour and the text caret also use it.

### Neutral
- **Tar** (`--neutral-950`, also `--color-fg`): the gunwale and footer grounds, every 6px frame (hatch, form, island grid, advisor plate, ruler), body text on chalk, and text on ochre.
- **Hatch Tar** (`--neutral-900`): the backing shown behind an image before it loads.
- **Ballast Slate** (`--neutral-700`): the third ruler segment.
- **Chalk** (`--color-bg`): the page ground, the waterline band and the inside of the lead form.
- **Sheet White** (`--color-surface`): the fill of input fields.
- **Signwriter White** (`--color-on-hull`, `--color-on-action`): text on painted grounds and on red.
- **Sea-Glass** (`--color-on-hull-muted`): secondary text on painted grounds, such as summaries, crumbs, captions and register labels.
- **Muted Slate** (`--color-fg-muted`): secondary text on chalk, such as fact labels, hints and FAQ answers.
- **Seam Grey** / **Rule Grey** (`--color-border`, `--color-border-strong`): hairlines between facts and list rows on chalk, and input and chip strokes.
- **Footer Chalk** (`--neutral-50`): text on tar. Footer copy uses it at 80% and the footer base at 70%.
- **Danger Red** (`--color-danger`): invalid-field borders and error status only.

The theme also compiles `primary`, `accent`, `ring`, `primary-soft` and `surface-raised`. The hull world does not use them: focus uses the mark, and links take the current colour.

### Named Rules
**The One Paint for Action Rule.** Signal red fills action buttons and nothing else. It is never a band, a rule, a heading or a decoration. That is why the gunwale and waterline bands are ochre.

**The Island Owns Its Paint Rule.** A section, tile, name or ruler that belongs to a place takes that place's paint through `--paint`. Island identity lives in the ground, the name colour, the frames and the rulers. It never lives in a badge or plate.

**The Tenant Re-Paints Rule.** No colour or face is hard-coded in the stylesheet. Every value resolves to a theme variable. The only literal colours are the black and white alpha veils of the plank seams and the drop shade.

## Typography

**Display Font:** Reem Kufi 700, in both scripts (Latin fallback ui-serif, Georgia; Arabic fallback Readex Pro)
**Body Font:** Readex Pro 300–600, in both scripts (with ui-sans-serif, system-ui)
**Figures Font:** Big Shoulders Stencil Text 800 (with Readex Pro)

**Character:** Kufi signwriting gives names the weight of letters painted on a hull, the way a shipwright would paint them. Stencil figures make every price, size, date and percentage read like cargo marking. Readex Pro reads quietly in both scripts and gets out of the way. Each tenant picks a pairing from a curated list; every pairing carries a matched Arabic face.

### Hierarchy
- **Display** (700, `clamp(3rem, min(11vw, 17.6cqi), 11rem)`, line-height 0.92): the name of the Exclusive or project in the hull. The container query keeps long names inside their 8/12 column. On phones it is `clamp(2.75rem, 15cqi, 5.5rem)`. The other-script name sits opposite in ochre at `clamp(2.5rem, 5.6vw, 6rem)` (Latin under Arabic: `clamp(2rem, 4.2vw, 4.5rem)`).
- **Headline** (700, `clamp(2.25rem, 5vw, 4.5rem)`): section titles. The advisor title runs larger, at `clamp(2.5rem, 5.4vw, 5rem)`.
- **Title** (700, `clamp(1.875rem, 3.4vw, 3rem)`): deck section titles on the project page. Island names use `clamp(2rem, 3.6vw, 3.5rem)`, and mooring names use `clamp(1.75rem, 3.2vw, 3rem)`.
- **Figures** (800, tabular lining numerals, 0.02em): waterline facts at `clamp(1.375rem, 2vw, 2rem)`, plus hull numbers, ruler segments, island counts and register values. In Arabic, waterline facts step down to `clamp(1.25rem, 1.6vw, 1.75rem)`.
- **Body** (400, 1.0625rem, 1.6): reading text. Hull summaries use body-lead with a 52ch cap. Prose runs at 1.125rem with a 68ch cap.
- **Label** (500, 0.75rem, 0.14em, uppercase): names a datum. It is the `dt` of a fact, a ruler label or a footer column head. In Arabic it is 0.875rem with no tracking and no case.

### Named Rules
**The Three Voices Rule.** Names are signwritten, numbers are stencilled, and everything else is read. A figure that an investor weighs always takes the stencil face, even inside a sentence-sized row.

**The Script Keeps Its Case Rule.** Signwriting is uppercase only in English (`:lang(en)`). Arabic is never tracked or cased, and labels drop their letter-spacing in Arabic.

**The Label Names Data Rule.** The uppercase tracked label names the datum or control group directly beneath it. It never sits above a headline as a kicker.

## Layout

A single 1440px container with a fluid gutter of `clamp(20px, 4vw, 56px)`. Painted and tar grounds run full-bleed, and content sits inside the wrap. Sections breathe at `clamp(72px, 11vh, 128px)` (tight variant `clamp(40px, 6vh, 64px)`). Internal gaps step through 6, 8, 14, 18, 24 and 28px.

- **Hull (first viewport):** an 8/4 grid with areas crumbs / name + side / copy + side. The side column holds the hull numbers, the other-script name and the framed render. Below 860px it collapses to one column: name, then the numbers and alt name in one row, then copy. The render moves below the hull so the waterline facts stay above the fold.
- **RTL desktop (min-width 861px):** the side column becomes `display: contents`. The Arabic name leads, the Latin bow name sits under it in the name column, the hull numbers sit top-end, and the render rises beside both so the columns stay level. Pages without hull numbers start the render at the name.
- **Waterline:** an auto-fit grid of facts with a 150px minimum, divided by hairlines. On phones it becomes two columns, and an odd last fact spans the full width.
- **Islands:** a 12-column grid with alternating 7/5 and 5/7 spans in each run of four, separated by 6px tar gaps inside a 6px tar border. Full-width on phones.
- **Mooring list:** register rows with three columns (name / facts above rulers / 3:2 thumbnail). It becomes two columns at 1100px, and facts and rulers go two-up at 860px.
- **Deck (project page):** 8/4, with the advisor plate sticky at 108px from the top. It stacks at 1100px.
- **Advisor band:** 6/6 copy and form. Stacks at 860px.

Breakpoints: 1100px (deck, mooring), 960px (gunwale collapses to a drawer), 860/861px (hull, waterline, grids).

## Elevation & Depth

The hull is flat enamel. Depth comes from paint, planking and tar frames, not from lifting surfaces. The planking is a repeating gradient that draws a 1px dark seam with a 1px light catch under it every plank (`--plank`). Chalk sections carry a fainter 6% seam every 72px. Frames are 6px of tar. There is one cast shadow, on the floating WhatsApp plate, because it really floats above the page.

### Shadow Vocabulary
- **Floating plate** (`box-shadow: 0 10px 28px -10px rgb(0 0 0 / 0.55)`): the fixed WhatsApp button only.
- **Signwriter's drop shade** (`text-shadow: 0.04em 0.04em 0 color-mix(in oklab, var(--neutral-950) 45%, transparent)`): the hand-painted shade under signwritten names on a painted hull (the hull name and the other-script name). This is a lettering device of the trade and is not an elevation. It does not apply to boxes, buttons or text on chalk.

### Named Rules
**The Tar, Not Shadow Rule.** Containers are separated by 6px tar frames, painted grounds and hairlines. Cards never lift on hover.

**The Seam Is Not Decoration Rule.** Plank seams are the timber the paint sits on. They are hard-stop lines at plank intervals. Blended gradients used as decoration are not part of the world.

## Shapes

Sharp and built. In La Maison's preset, radius is `sharp` (`--radius-sm` 2px) and is applied only to buttons, inputs, chips, hull numbers, the form and the advisor plate. Images and island tiles have square corners. Edges come in three weights: **6px** (gunwale band, waterline band, footer band, tar frames), **2px** (button strokes, the hatch inner line, the top rule of a list), and **1px** (hairlines between rows and facts). Ochre registration ticks (18×3px) mark the top-start and bottom-end corners of every hatch. Rulers are flat bars with 2–4px tar gaps between segments.

## Components

### Buttons
Painted plates, confident and square.
- **Shape:** nearly square corners (`--radius-sm`), a 2px stroke slot, 52px minimum height (44px in the gunwale), 1rem/600 label, an optional 20px icon.
- **Action:** a signal-red fill with a white label. Hover deepens it to signal red deep over 0.2s ease-out.
- **Line:** a transparent fill with a 2px current-colour stroke. Hover tints the fill with 12% of the current colour.
- **Arrow:** the arrow icon flips in RTL and slides 6px on hover over 0.35s.
- **Disabled:** 0.6 opacity with a progress cursor.

### Hull numbers
Stencilled 01 / 02 / 03 switches for the agency's Exclusives (48×44 minimum). They have a 40% on-hull stroke, which turns ochre on hover. The pressed state is filled ochre with tar figures.

### Hatch (framed render)
A 4:3 image inside a 6px tar border with a 2px ochre inner line and ochre corner ticks, over a hatch-tar backing. The caption sits below at 0.8125rem in sea-glass, and the provenance is always stated ("Developer render").

### Waterline
A chalk band under the hull, with a 6px ochre band above it. Each fact pairs a label with a stencil value, and hairlines divide the facts.

### Rulers
Every measured number is drawn to one scale. The payment-plan ruler is 72px high (56px on phones) with segments sized by percentage and cycling paint, ochre and slate. A legend and a 0–100% scale sit below. The mini-rulers in the mooring list are 10px tracks. Distance bars are 12px and filled in island paint.

### Inputs / Fields
- **Style:** sheet-white fill, a 1px rule-grey stroke, 2px radius, 52px minimum height (108px for a textarea). The label (0.9375rem/500) sits above the field and a muted hint sits below it.
- **Focus:** a 3px ochre outline at 0 offset, and the border turns tar.
- **Error:** the border turns danger red, and the status text uses danger red.
- **Container:** the lead form is a chalk sheet in a 6px tar frame, sitting on a painted advisor band.

### Navigation
- **Gunwale:** a sticky tar bar (72px minimum) with a 6px ochre band and a 3px chalk reveal beneath it. It holds the signwritten mark, 0.9375rem/500 links whose 2px underline turns ochre on hover, a language switch set in the display face with a 40% stroke, and the action button.
- **Mobile (below 960px):** the links collapse into a details drawer. The drawer is tar, with 1.25rem links divided by 14% hairlines, and closes with its own ochre band.
- **Footer:** a tar ground under a 6px ochre band, with ochre labels heading each column.

### Advisor band and register line
Every page closes on a painted band in the page's paint, with the advisor title, the intro, company facts and the form. The facts are a register line at reading size: label and ochre stencil value, divided by hairlines and capped at 34ch. This replaces a big-number stats band.

### Repaint motion
The one authored motion. Choosing a hull number repaints the hull ground over 0.8s, and the name, alt name, render and copy slide 28px along the planks (direction-aware, so they slide the other way in RTL) over 0.7s on `cubic-bezier(0.16, 1, 0.3, 1)`. With reduced motion, every animation and transition completes instantly.

## Do's and Don'ts

### Do:
- **Do** paint a place's sections, tiles, names and rulers with its own `--paint`. Fall back to `--color-hull`.
- **Do** set every number an investor weighs in the stencil figures voice with tabular lining numerals.
- **Do** frame images in 6px tar with the 2px ochre inner line and corner ticks, and label demonstration imagery with its provenance.
- **Do** draw payment plans, size ranges and distances to scale as rulers, segmented paint / ochre / slate.
- **Do** mirror every layout with logical properties, and give Arabic its own sizes, case and tracking.
- **Do** keep the hull's vertical order: gunwale, name, waterline, then detail below the water.
- **Do** check new paints against white at 7:1 or more, and keep the ochre mark at 3:1 or more on every paint.

### Don't:
- **Don't** use signal red for anything except an action button fill.
- **Don't** hard-code a colour or a face. Resolve every value through the theme variables, so another tenant can re-paint the hull.
- **Don't** put an uppercase label above a headline as a kicker or eyebrow. The hull numbers and waterline facts already carry that context.
- **Don't** render company stats as a band of oversized numbers. They are a register line inside the advisor band.
- **Don't** carry island identity on plates or badges. Use the ground, name colour, frames and rulers.
- **Don't** add gold, blended decorative gradients, or icons doing the job of words.
- **Don't** lift cards with shadows. The only cast shadow belongs to the floating WhatsApp plate.
