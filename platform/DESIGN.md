---
name: Filtered Light
description: The public agency site as a sunlit interior behind a perforated screen. Warm limewash ground, ink type, hairline rules, one calm teal action. Every tenant re-sets the same room; La Maison is the default setting.
colors:
  limewash-ground: "#f9f2e7"
  sheet-white: "#ffffff"
  plaster-100: "#f3ece1"
  plaster-200: "#e2dacc"
  plaster-500: "#90887c"
  plaster-600: "#766f63"
  hairline: "#e2dacc"
  hairline-strong: "#aba397"
  ink: "#211b11"
  ink-muted: "#60584d"
  screen-sand: "#cec1ad"
  brass-mark: "#b4a287"
  brass-ink: "#68563c"
  teal-action: "#214c49"
  teal-action-hover: "#133533"
  on-teal: "#fff9f0"
  deep-teal: "#254b49"
  on-deep: "#fff9f0"
  on-deep-muted: "#cbe0de"
  danger: "#c53732"
typography:
  display:
    fontFamily: "Gloock, ui-serif, Georgia, serif"
    fontSize: "clamp(2.25rem, min(5.2vw, 8.4vh), 5.5rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.012em"
  headline:
    fontFamily: "Gloock, ui-serif, Georgia, serif"
    fontSize: "clamp(2.125rem, 4.2vw, 4rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.012em"
  title:
    fontFamily: "Gloock, ui-serif, Georgia, serif"
    fontSize: "clamp(1.5rem, 2.4vw, 2.25rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.012em"
  figure:
    fontFamily: "Gloock, ui-serif, Georgia, serif"
    fontSize: "clamp(1.125rem, 1.5vw, 1.5rem)"
    fontWeight: 500
    lineHeight: 1.15
    fontFeature: "tabular-nums lining-nums"
  body:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.12em"
rounded:
  sm: "2px"
spacing:
  pitch: "26px"
  hole: "5px"
  gutter: "clamp(20px, 4vw, 56px)"
  section: "clamp(64px, 10vh, 120px)"
  section-tight: "clamp(36px, 6vh, 64px)"
components:
  button-action:
    backgroundColor: "{colors.teal-action}"
    textColor: "{colors.on-teal}"
    rounded: "{rounded.sm}"
    padding: "14px 24px"
    height: "52px"
  button-action-hover:
    backgroundColor: "{colors.teal-action-hover}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "14px 24px"
    height: "52px"
  button-small:
    padding: "10px 16px"
    height: "44px"
  field:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "12px 14px"
    height: "52px"
  form-panel:
    backgroundColor: "{colors.limewash-ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "40px"
  advisor-spread:
    backgroundColor: "{colors.deep-teal}"
    textColor: "{colors.on-deep}"
  chip-amenity:
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
  plate-chip-phone:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-teal}"
    height: "36px"
  plate-chip-phone-selected:
    backgroundColor: "{colors.teal-action}"
    textColor: "{colors.on-teal}"
  footer:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.limewash-ground}"
---

# Design System: Filtered Light

Two layers are recorded here. The **invariant system** (composition, colour roles, type voices, motion, shape) is what every tenant inherits: the stylesheet `apps/landing/src/app/site.css` never contains a colour or font literal, only CSS variables compiled per tenant by `packages/theme`. **La Maison's defaults** are the `filteredLight` preset compiled to the hex values in the frontmatter above. Another agency changes the tokens, never the room.

## Overview

**Creative North Star: "The Screened Room"**

The public site is a sunlit interior behind a perforated screen. Each Exclusive is a catalogue entry that sits under a band of filtered light, beside one large photograph. The page itself is quiet: warm limewash, ink type, hairline rules and a single calm teal for the next step. Photography carries the colour; nothing on the page competes with it.

Density is airy and the corners are square. Depth comes from a ground-colour shift (limewash to plaster to deep teal to ink) and from rules, never from shadows. The only gradients are the screen's fade and the dappled edge of the photograph. English and Arabic mirror exactly; the layout is written in logical properties and `:dir(rtl)` flips only what must flip (arrow, wipe direction, dapple gradient and phase).

The first La Maison setting is: brand hue 190 (teal), accent hue 78 (brass), action = brand hue, neutral hue 80 at tint 0.55 (the limewash), radius sharp, density airy, font pairing `filtered`.

**Key Characteristics:**
- Ground is a token colour under a baked, seamless limewash tile (0.5 to 3% alpha, 256px).
- One lattice for the room: `--pitch` 26px and `--hole` 5px, shared by the perforated band and the dappled photograph edge.
- A serif voice for names, titles and figures; a grotesk voice for everything read.
- Hairline rules do the work of cards, tiles and shadows.
- One teal action per view; every other button is outlined ink.
- Photography carries colour; labelled developer imagery stays labelled.

## Colors

A warm sand-and-ink room with one teal and a brass trace. Every role below is a CSS variable the stylesheet reads; the hex values are La Maison's compiled defaults (frontmatter is normative).

### Primary
- **Teal Action** (`teal-action`, role `--color-action`): the single primary action per view ("Arrange a private viewing", form submit), the focus ring, the caret and checkbox accent, the selected plate chip on phones, and the hover colour of project links. Hover goes to `teal-action-hover` (`--color-action-hover`); label colour is `on-teal` (`--color-on-action`).
- **Deep Teal** (`deep-teal`, role `--color-deep`): the advisor spread ground and the first segment of the payment ruler. Text is `on-deep` with `on-deep-muted` for secondary lines.

### Secondary
- **Screen Sand** (`screen-sand`, `--accent-300`): the perforated band's colour, and nothing else. The holes show the page ground through it.
- **Brass Mark** (`brass-mark`, `--color-mark`): the accent when it sits on dark grounds (footer headings, the figures in the deep factsline, focus ring on deep and footer, text selection ground).
- **Brass Ink** (`brass-ink`, `--color-mark-ink`): the accent as readable text on the page (meta lines, figures, active-plate underline, link underlines, nav hover rule, distance bars, the ruler's middle segment).

### Neutral
- **Limewash Ground** (`limewash-ground`, `--color-bg`): the page, masthead, form panel and the masthead drawer.
- **Sheet White** (`sheet-white`, `--color-surface`): input fields only.
- **Plaster 100 / 200** (`--neutral-100`, `--neutral-200`): the stone section ground, catalogue row hover, and the empty plate ground behind photographs.
- **Plaster 500 / 600** (`--neutral-500`, `--neutral-600`): scrollbar thumb and the ruler's third segment.
- **Hairline** (`--color-border`) and **Hairline Strong** (`--color-border-strong`): row rules, field borders, masthead underline. A full-ink rule (`--color-fg`) opens each register (catalogue, islands, roll, FAQ).
- **Ink** (`--color-fg`, also `--neutral-950`): text, the footer ground, the figcaption chip, unselected phone plate chips. **Ink Muted** (`--color-fg-muted`): secondary text.
- **Danger** (`--color-danger`): invalid field border and error status only.

### Named Rules
**The One Action Rule.** Teal is reserved for the single primary action in each view. The masthead WhatsApp is an outlined ink button for exactly this reason. On the deep advisor spread the primary button inverts to limewash with ink text, and only the form submit (inside the sand panel) is teal.

**The Photograph Carries Colour Rule.** The page palette stays sand, ink and teal; brass appears only as the band, small marks and figures. New surfaces do not add hues.

**The Compiled Colour Rule.** No colour or font literal in the stylesheet. A new surface reads the semantic roles (`--color-*`) or the neutral and accent ramps; if a role is missing, it is added to `packages/theme`, not to the CSS.

## Typography

**Display Font:** Gloock (single weight 400, requested at 500; fallback `ui-serif, Georgia, serif`). Arabic: Noto Naskh Arabic (500, 600).
**Body Font:** Hanken Grotesk (400, 500, 600; fallback `ui-sans-serif, system-ui`). Arabic: Noto Sans Arabic (400, 500, 600).

**Character:** A fine single-weight serif for the catalogue's names and figures against a clear, plain grotesk for reading. On Arabic pages the Latin faces lead each stack so Latin runs (names, figures, "AED") keep their voice and Arabic glyphs fall through to the paired Arabic face.

### Hierarchy
- **Display** (serif 500, `clamp(2.25rem, min(5.2vw, 8.4vh), 5.5rem)`, 1.02): the featured project name. Phones: `clamp(2.5rem, 12vw, 4rem)`. Arabic line-height 1.25, tracking 0.
- **Headline** (serif 500, `clamp(2.125rem, 4.2vw, 4rem)`; advisor title `clamp(2.25rem, 4.6vw, 4.25rem)`): section titles.
- **Title** (serif 500, `clamp(1.5rem, 2.4vw, 2.25rem)`; island names `clamp(1.75rem, 3vw, 2.75rem)`; deck titles `clamp(1.75rem, 3vw, 2.75rem)`): catalogue rows, islands, project sections.
- **Figure** (serif, `clamp(1.125rem, 1.5vw, 1.5rem)`, tabular lining numerals): entry fact values, right-aligned against a grotesk label on the left. Company facts 1.375rem; ruler segments 1.5rem.
- **Body** (grotesk 400, 1.0625rem, 1.6): reading text, prose at 1.125rem and at most 68ch; summaries 44 to 48ch; muted for secondary.
- **Label** (grotesk 500, 0.75rem, +0.12em, uppercase, muted): fact names and field-group names only. In Arabic it drops uppercase and tracking and rises to 0.875rem.

### Named Rules
**The Two Voices Rule.** Serif for names, titles and figures; grotesk for everything a visitor reads or presses. Buttons, nav and form text are always grotesk (nav drawer links are the one serif exception, at 1.5rem).

**The Arabic Display Alone Rule.** Arabic fact values and the wordmark use `--font-display-arabic-only` so a line never changes face mid-phrase; every other Arabic stack puts the Latin faces first.

**The Body-Face Plus Rule.** A "+" on a figure is set in the body face at 0.8em (the display serif draws it as a hairline).

## Layout

A 1440px wrap with a fluid gutter (`clamp(20px, 4vw, 56px)`). Sections breathe with `clamp(64px, 10vh, 120px)` of block padding (tight: `clamp(36px, 6vh, 64px)`); the room is airy by design.

**The entry.** The first viewport is a 5/7 split: the entry on the reading-start side, one photograph filling the other seven columns edge to edge. Section heads and islands use 7/5 and 5/7 splits; the advisor spread is 6/6; the project deck is 8/4 with a sticky ruled sheet. The first view's height is `clamp(580px, 100svh - 85px, 840px)`.

**The lattice.** `--pitch` 26px and `--hole` 5px are defined once on the body. The perforated band is two staggered radial-hole layers over the screen colour, a height of `clamp(64px, 13vh, 116px)`, bleeding to the entry's edges and fading out downward. It appears once per page, at the head of the entry.

**Registers.** Catalogue rows (thumbnail 176px, name, four facts, arrow), islands, the developer roll and the FAQ are ruled lists opening with a full-ink hairline. Company facts are a ruled list inside the advisor spread, never big-number tiles.

**Phones (at or below 900px).** The photograph leads (height `clamp(230px, 34svh, 340px)`); the 01/02/03 plate switcher rides on it; the band shrinks to a 40px strip below it; the dapple is hidden; actions stack full width. The facts and the primary action stay above the fold. At 1100px catalogue rows reflow to thumbnail, title, arrow with a two-column facts row; islands and the deck go single-column. A 960px masthead collapses the nav into a disclosure drawer.

**Short desktops** (901px and wider, 860px tall or less) tighten the entry's margins and button heights so the entry still fits one viewport.

## Elevation & Depth

Flat. There are no shadows anywhere. Depth is tonal: limewash page, plaster stone section, deep teal advisor spread, ink footer. The single atmospheric effect is the dapple: a 10% ink shadow, masked by two staggered hole lattices intersected, fading across the first 22% of the photograph from the entry's edge. It is the band's light softened to a penumbra, phase-aligned across the column seam using container units and `mod()`. The same dapple class is reused on island plates (without a seam offset).

### Named Rules
**The One Lattice Rule.** The band and the dapple share `--pitch` and `--hole`. Never give a new perforation its own pitch.

**The Once Per Page Rule.** The perforated band appears once per page. The dapple is its light, not a second band.

**The Flat Room Rule.** No box-shadow, no card lift, no blur. Separation is a rule, a ground shift, or whitespace.

## Shapes

Square, with a 2px radius on buttons, fields, the form panel, the drawer toggle and amenity tags (`--radius-sm` of the `sharp` setting; the tenant may change it, and the stylesheet only uses `sm`). Hairlines at 1px are the main form device; the active plate underline and the ruler bars are the only heavier strokes (2px and 4px). Photographs are never rounded. Perforation holes are round. The FAQ marker is a drawn plus that rotates 45 degrees when open.

Limewash: the ground colour is a token, and over it sits `public/limewash.png`, a seamless 256px tile baked by `scripts/limewash.mjs` at 0.5 to 3% alpha. The stone section reuses the same tile over plaster 100. An island without an image collapses its plate slot to a single column (`island--bare`).

## Components

### Buttons
- **Shape:** 52px tall (44px small, 48px on short desktops), 2px radius, grotesk 600 at 1rem, 14px 24px padding, 10px gap to a 20px stroke icon.
- **Primary (action):** teal ground, `on-teal` label; hover to the darker teal over 0.2s. One per view.
- **Line:** 1px current-colour border, transparent; hover adds an 8% current-colour tint. Used for the masthead WhatsApp and the advisor phone button.
- **On the deep spread:** the primary button becomes limewash ground with ink text (hover plaster 200); a button inside the form stays teal.
- **Focus:** 3px action outline, 3px offset; brass mark (`--color-mark`) on deep and footer grounds. Disabled is 0.6 opacity.

### Masthead
Sticky, limewash, 1px strong rule below, 84px tall (68px on phones). Serif wordmark (or a 32px logo image), nav in grotesk 0.9375rem with a brass underline on hover, an Arabic/English switch, and the outlined WhatsApp. On phones the nav moves into a 44px bordered "Menu" disclosure with a serif link drawer.

### The Entry
Brass meta line, name, alternate-language name in muted serif, one muted summary, then four ruled fact lines (grotesk label left, serif figure right, hairline between, strong hairline on top). At the foot: the primary action, the outlined WhatsApp, and the plate sequence.

### Plates (the page-turn)
Numbered buttons "01 02 03" with the serif number and the project name; selected is ink with a 2px brass-ink underline. Choosing a plate turns the page: the photograph wipes in from the reading edge over 0.9s while the band's holes shift by half a pitch and the image settles from 104% scale; the entry text fades up 10px over 0.7s. All easing is `cubic-bezier(0.16, 1, 0.3, 1)`; reduced motion collapses every animation and transition to 0.01ms. On phones the chips sit on the photograph (40px by 36px, ink ground); the selected chip is the action colour.

### Catalogue and Islands
Ruled registers: a thumbnail, serif name, muted place, four facts at 0.9375rem with tabular numerals, and an arrow that nudges 6px toward the reading end on hover (mirrored in RTL). Row hover is a plaster 100 wash (limewash on the stone section). Islands pair a 3:2 plate (dappled) with a name, an alternate name, a summary and project links underlined in brass-ink.

### Advisor Spread and Form
Deep teal ground, serif title, muted-teal intro, a ruled company factsline in brass figures, then direct contact buttons under a 26% rule. The form is a limewash panel with 2px corners: label 0.9375rem 500, 52px fields on sheet white with a strong hairline, border turning teal on focus and danger when invalid, a 22px consent checkbox in the action accent, a full-width primary submit, and a honeypot placed off-canvas.

### Project Page
Breadcrumbs with "/" separators; a prose column at 68ch; a payment plan drawn to scale as a ruler (56px, each share its true width, three-colour cycle of deep teal, brass-ink, plaster 600); distance bars (4px, brass-ink); amenity tags (1px border, 2px radius); a 2-column gallery whose odd first figure spans full width at 16:9; an FAQ of ruled details; a sticky ruled sheet repeating the entry and the advisor line.

### Footer
Ink ground, limewash text at 80%, wordmark in serif uppercase tracked 0.12em (no tracking or case change in Arabic), brass headings, a 16% hairline above the base row.

## Do's and Don'ts

### Do:
- **Do** read every colour and face from the `--color-*`, `--neutral-*`, `--accent-*`, `--font-*` variables; add missing roles to `packages/theme`.
- **Do** spend teal on one primary action per view and render every other button as `btn--line`.
- **Do** build any new perforation from `--pitch` 26px and `--hole` 5px, once per page.
- **Do** separate content with 1px hairlines and open each register with a full-ink hairline.
- **Do** write logical properties (`inline-start`, `padding-inline`) and mirror dapple, arrows and wipes under `:dir(rtl)`.
- **Do** set figures in tabular lining numerals, and set a "+" on a figure in the body face.
- **Do** give any new image-led block a collapse path when the image is missing (as `island--bare`).
- **Do** collapse animation under `prefers-reduced-motion`.

### Don't:
- **Don't** use shadows, rounded photographs, gradient fills or tiles of big numbers; company facts stay a ruled list.
- **Don't** put teal on the masthead, on a secondary button, or on decoration.
- **Don't** switch face mid-phrase in Arabic: fact values and wordmark take the Arabic display face alone.
- **Don't** lay a second perforated band on a page or give the dapple its own pitch.
- **Don't** hard-code hex, oklch or font names in the stylesheet or components.
