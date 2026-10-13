---
name: Private Collection
description: The public agency site as a private-sale catalogue on porcelain paper. Every tenant re-sets the same catalogue; La Maison is the default setting.
colors:
  porcelain: "#fbfcfc"
  sheet-white: "#ffffff"
  stone: "#ecedee"
  plate-grey: "#d9dbdc"
  hairline: "#d9dbdc"
  hairline-strong: "#a2a5a8"
  ink: "#1b1c1d"
  ink-muted: "#6e7074"
  ruler-slate: "#6e7074"
  navy-action: "#2a4567"
  navy-action-hover: "#1b304b"
  on-navy: "#fafafb"
  deep-navy: "#2f4561"
  on-deep-muted: "#cfdcee"
  bronze-mark: "#bf9e79"
  bronze-ink: "#72522c"
  danger-red: "#c53732"
typography:
  display:
    fontFamily: "Bodoni Moda, ui-serif, Georgia, serif"
    fontSize: "clamp(2.25rem, min(4.6vw, 7.5vh), 5.5rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.012em"
  headline:
    fontFamily: "Bodoni Moda, ui-serif, Georgia, serif"
    fontSize: "clamp(2.125rem, 4.2vw, 4rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.012em"
  title:
    fontFamily: "Bodoni Moda, ui-serif, Georgia, serif"
    fontSize: "clamp(1.5rem, 2.4vw, 2.25rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.012em"
  figure:
    fontFamily: "Bodoni Moda, ui-serif, Georgia, serif"
    fontSize: "clamp(1.125rem, 1.5vw, 1.5rem)"
    fontWeight: 500
    lineHeight: 1.15
    fontFeature: "\"tnum\" 1, \"lnum\" 1"
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  body-small:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.45
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.12em"
rounded:
  sm: "2px"
spacing:
  gutter: "clamp(20px, 4vw, 56px)"
  container: "1440px"
  masthead: "84px"
  section: "clamp(64px, 10vh, 120px)"
  section-tight: "clamp(36px, 6vh, 64px)"
  xs: "6px"
  sm: "12px"
  md: "20px"
  lg: "32px"
components:
  button-action:
    backgroundColor: "{colors.navy-action}"
    textColor: "{colors.on-navy}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "14px 24px"
    height: "52px"
  button-action-hover:
    backgroundColor: "{colors.navy-action-hover}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "14px 24px"
    height: "52px"
  button-on-deep:
    backgroundColor: "{colors.porcelain}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "14px 24px"
    height: "52px"
  caption-chip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.porcelain}"
    padding: "6px 12px"
  masthead:
    backgroundColor: "{colors.porcelain}"
    textColor: "{colors.ink}"
    height: "84px"
  field-input:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "12px 14px"
    height: "52px"
  form-panel:
    backgroundColor: "{colors.porcelain}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "40px"
  advisor-spread:
    backgroundColor: "{colors.deep-navy}"
    textColor: "{colors.on-navy}"
  footer:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-navy}"
---

# Design System: Private Collection

This replaces the rejected "Painted Hull" world in full. It is recorded from the shipped build (`apps/landing/src/app/catalogue.css` and the components) with values compiled from the `privateCollection` preset in `packages/theme`. No colour in the stylesheet is a literal: every one is a CSS variable compiled per tenant. The hex values in the frontmatter are La Maison's compiled defaults; another tenant keeps the roles and replaces the values.

## Overview

**Creative North Star: "The Private-Sale Catalogue"**

Each Exclusive is a numbered plate: one decisive photograph, and beside it a measured catalogue entry. The page is porcelain paper, the type is ink, the structure is drawn in hairline rules, and the only colour that is not photography is a calm navy for next steps and a bronze for marks. Corners are square (2px), nothing is lifted, nothing is gradient. Margins are generous; entries read like a register, not a card grid.

The system has two layers. The invariant layer (composition, colour roles, type voices, rules, motion) is what every tenant inherits. The tenant layer (hues, chroma, font pairing, radius, density) is the theme: La Maison's `privateCollection` preset sets brand hue 255 / chroma 0.07 (navy), accent hue 70 / chroma 0.075 (bronze), action sharing the brand hue at chroma 0.085, neutral tint 0.08, light mode, sharp radius, airy density, and the `collection` font pairing.

**Key Characteristics:**
- Photography carries the colour; the interface is paper, ink, hairline and one navy.
- Structure comes from rules (1px hairlines, a 1px fg rule heading each register), not boxes or shadows.
- A high-contrast didone serif for names, titles and every figure; a quiet sans for reading and data.
- Seven-to-five split: plate left, entry right, the entry set as a ruled list of facts.
- English and right-to-left Arabic mirror exactly through logical properties; Arabic drops tracking and uppercase.

## Colors

A cool porcelain-and-ink neutral ramp, one navy that does all the acting, and a bronze that only marks. Roles are semantic (`--color-*`); a tenant swaps hues, not roles.

### Primary
- **Navy Action** (#2a4567, `--color-action`): every next step: filled buttons, focus ring, caret, checkbox accent, input focus border, project-link hover. Set equal to the brand hue by the preset, so action and brand read as one navy.
- **Navy Action Hover** (#1b304b, `--color-action-hover`): hover fill for filled buttons.
- **On Navy** (#fafafb, `--color-on-action`, `--color-on-deep`): label on action and deep surfaces.

### Secondary
- **Deep Navy** (#2f4561, `--color-deep`): the ground of the advisor spread, one dark band per page. Text on it is On Navy; secondary text is **Mist Blue** (#cfdcee, `--color-on-deep-muted`).

### Tertiary
- **Bronze Ink** (#72522c, `--color-mark-ink`): bronze as readable text and line on paper: the ornament rule, meta line, active plate underline, figures, ruler and distance fills, link underline, nav hover underline.
- **Bronze Mark** (#bf9e79, `--color-mark`): bronze on dark: footer headings, company-fact figures on the deep spread, focus ring inside deep and footer areas, text selection highlight.

### Neutral
- **Porcelain** (#fbfcfc, `--color-bg`): page, masthead, form panel.
- **Sheet White** (#ffffff, `--color-surface`): input fields only.
- **Stone** (#ecedee, neutral-100): the alternate section band and row hover.
- **Plate Grey** (#d9dbdc, neutral-200): placeholder behind photographs; also the soft hairline (`--color-border`).
- **Hairline Strong** (#a2a5a8, `--color-border-strong`): masthead rule, entry divider, register row rules, field borders.
- **Ink** (#1b1c1d, `--color-fg`, neutral-950): body text, register-heading rules, caption chip ground, footer ground.
- **Ink Muted** (#6e7074, `--color-fg-muted`, neutral-600): secondary text, labels; also the third segment of the payment ruler.
- **Danger Red** (#c53732, `--color-danger`): invalid field border and error status only.

### Named Rules
**The One Navy Rule.** Navy is the only action colour. Bronze marks and rules but never fills a button; photography is the only other colour on the page.

**The Bronze Reading Rule.** Bronze on paper is always the dark Bronze Ink; the light Bronze Mark appears only on Deep Navy or Ink grounds.

## Typography

**Display Font:** Bodoni Moda (500; fallback ui-serif, Georgia); Arabic voice Noto Naskh Arabic (500), Latin glyphs still in Bodoni.
**Body Font:** Figtree (400/500/600; fallback ui-sans-serif, system-ui); Arabic voice Noto Sans Arabic.

**Character:** A Christie's-catalogue serif against a plain, legible sans. The serif is the voice of the collection (names, titles, figures, drawer links); the sans does the reading.

### Hierarchy
- **Display** (500, clamp(2.25rem, min(4.6vw, 7.5vh), 5.5rem), 1.02): the entry's project name. 2.5-4rem on mobile.
- **Headline** (500, clamp(2.125rem, 4.2vw, 4rem), 1.02): section titles; advisor title runs clamp(2.25rem, 4.6vw, 4.25rem).
- **Title** (500, clamp(1.5rem, 2.4vw, 2.25rem)): register entry and island names; deck titles 1.75-2.75rem.
- **Figure** (500, 1.125-1.5rem, tabular lining numerals, serif): fact values in the entry, plate numbers, company facts (1.375rem), ruler shares.
- **Body** (400, 17px, 1.6): reading text, max 44-68ch; muted text for summaries.
- **Label** (500, 0.75rem, 0.12em tracking, uppercase, muted ink): the caption above each fact (status, price, bedrooms). Arabic: 0.875rem, no tracking, no uppercase.

### Named Rules
**The Serif Figures Rule.** Every number a buyer weighs (price, handover, share, count) is set in the display serif with tabular lining numerals; in the register index they use Figtree 500 tabular.

**The Arabic Reset Rule.** Under `:lang(ar)` display line-height becomes 1.25 and tracking and uppercase are removed everywhere (masthead mark, footer mark, labels, developer roll).

## Layout

A 1440px container with a fluid gutter (clamp(20px, 4vw, 56px)). Sections breathe at clamp(64px, 10vh, 120px); tight sections clamp(36px, 6vh, 64px). Section heads split seven to five. The first viewport is the feature: a 7fr / 5fr grid filling the viewport under an 84px sticky masthead (min-height clamp(580px, 100svh - 85px, 840px)); the entry column is separated from the plate by a 1px strong hairline and pushes its action foot to the bottom. Below it: a register index (thumb 176px, title, four facts, arrow), islands as catalogue sections (200px plate, name, summary, projects), a developer roll in auto-fill 280px columns, the deep advisor spread (6fr / 6fr), and a four-column ink footer. Project pages use an 8fr / 4fr deck with a sticky sheet (top 108px) holding facts and actions.

Breakpoints: 1100px collapses register rows and the deck; 960px swaps the masthead nav for a details drawer; 900px stacks the feature (plate 2:1 above entry, summary clamped to two lines, full-width buttons). Short desktop viewports (max-height 860px) tighten entry spacing so the first viewport still holds the whole entry.

## Elevation & Depth

Flat. There are no shadows and no gradients anywhere in the build. Depth is tonal and linear: porcelain page, Stone band, Deep Navy band, Ink footer; hairlines separate everything else. The sticky masthead is separated from scrolled content by its bottom hairline, not a shadow.

### Named Rules
**The No Cast Shadow Rule.** Separation is a hairline or a tonal band. Hover is a tint (row hover is Stone; outlined buttons take an 8% current-colour wash).

## Shapes

Square. Radius is 2px (`--radius-sm`, theme `sharp`) on buttons, inputs, form panel, amenity chips and the menu button; photographs, plates, thumbs and the ruler are fully rectangular. The signature silhouette is the ruled line: 1px hairlines in fg (heading a register), strong border (row ends) and bronze ink (the ornament rule above the project name). Checkbox is native at 22px. Plate placeholders are Plate Grey and aspect-locked (3:2 thumbs, 4:3 island, 16:9 or 2:1 on mobile).

## Components

### Buttons
- **Shape:** 2px radius, 52px min-height (44px small, 48px on short desktops), 14px 24px padding, Figtree 600 at 1rem, 20px inline icon.
- **Primary (action):** Navy Action fill, On Navy text; hover Navy Action Hover. On Deep Navy it inverts to a Porcelain fill with Ink text, hover neutral-200; inside the form on Deep Navy it returns to navy and is full width.
- **Line:** 1px current-colour border, transparent fill, 8% current-colour wash on hover. Used for the masthead WhatsApp and entry WhatsApp.
- **Focus:** 3px Navy Action outline, 3px offset (Bronze Mark on deep and footer).
- **Label rule:** the entry WhatsApp button says only "WhatsApp".

### Masthead
Sticky, 84px (68px under 960px), Porcelain with a strong bottom hairline. Tracked uppercase Bodoni mark (0.18em), nav in 15px sans with a Bronze Ink underline on hover, language switch, outlined WhatsApp. Under 960px: a bordered "menu" summary opens a drawer of 1.5rem serif links separated by hairlines.

### Feature (plate and entry)
The signature. The plate is an edge-to-edge photograph with a bottom-start **caption chip**: solid Ink, Porcelain text, 13px, 6px 12px, no radius; it carries "No. 01 of the Collection" and the photograph provenance. The entry has no eyebrow: it opens with a plain Bronze Ink hairline rule, then the Display name, the Arabic name in the display serif at muted ink, the meta line (island · developer) in Bronze Ink 14px, a 44ch summary, a two-by-two facts list (hairline-ruled, label over serif figure), then the foot: Navy action, outlined WhatsApp, and the plate sequence.

### Plates (sequence control)
Row of 44px-tall buttons: serif number and name, muted ink, 2px Bronze Ink underline on the pressed one. Choosing one turns the page: the photograph wipes in via clip-path from the reading edge (0.9s, cubic-bezier(0.16, 1, 0.3, 1)) while the image settles from scale 1.04 and the entry fades up 10px (0.7s, 0.15s delay). Arabic wipes from the opposite edge. Reduced motion collapses all durations to 0.01ms.

### Register index (Catalogue)
Rows with a 1px Ink rule on top and strong hairlines between; thumbnail, serif name with muted place line, four tabular facts, and an arrow that nudges 6px toward the reading edge (mirrored in RTL). Row hover is Stone. No row numbers (they collided with plate numbers).

### Islands and developer roll
Islands: 200px plate, serif name with Arabic alt, summary, and a list of project links with Bronze Ink underlines. Developer roll: uppercase tracked 15px names in ruled auto-fill columns (no tracking or uppercase in Arabic).

### Advisor spread and company facts
Deep Navy band: Headline title, Mist Blue intro, a hairline-topped direct-contact row (inverted Porcelain button plus outlined WhatsApp), and the Porcelain lead form beside it. Company facts are a ruled list (label left, serif figure right, 20% current-colour hairlines; Bronze Mark figures on deep), 34ch wide, never big-number tiles.

### Inputs / Fields
52px, 12px 14px padding, Sheet White fill, 1px strong border, 2px radius, muted placeholder. Focus: border becomes Navy Action with the 3px outline kept at 0 offset. Invalid: Danger Red border, error status in Danger Red 500. Label above at 15px 500; hint at 13px muted. A 22px consent checkbox with Navy accent and a visually hidden honeypot.

### Project page parts
Breadcrumbs (muted, slash-separated), payment ruler drawn to scale (56px bar, 2px gaps, segments cycling Deep Navy, Bronze Ink, Ink Muted, serif share figures), distance bars (4px hairline track with Bronze Ink fill), amenity chips (1px strong border, 2px radius), a gallery (two columns, 4:3 tiles, odd first tile spans 16:9), FAQ details (Ink top rule, hairline rows, plus icon rotates 45deg), and the sticky sheet (1px strong border, 28px padding).

### Footer
Ink ground, Porcelain text at 80% / 70%, Bodoni mark tracked 0.12em, Bronze Mark column headings, four columns (5fr + 3x2fr), base row with a 16% hairline.

## Do's and Don'ts

### Do:
- **Do** take every colour from a `--color-*` or `--neutral-*` variable; never write a hex into a stylesheet or component.
- **Do** build structure with 1px hairlines (fg for register heads, strong border for rows, soft border inside lists).
- **Do** set prices, dates, shares and counts in the display serif with tabular lining numerals.
- **Do** keep one navy filled action per view region; secondary actions are outlined.
- **Do** put photograph provenance in the solid Ink caption chip, since white text directly on a bright photograph fails contrast.
- **Do** use logical properties and mirror directional motion in RTL (arrow scaleX(-1), reversed wipe).
- **Do** keep minimum touch height at 44px and focus at a 3px outline.

### Don't:
- **Don't** add cast shadows or gradients; the world has none.
- **Don't** round corners beyond the theme radius (2px at La Maison).
- **Don't** use bronze as a fill or navy as a decorative accent.
- **Don't** replace the fact lists with big-number tiles or a card grid.
- **Don't** put row numbers in the register index.
- **Don't** return to the Painted Hull devices (teal hull ground, signal red actions, stencil display type, plank bands).

## Not canonized

The `.label` class is documented only as the fact caption above values. Its tracked uppercase style must not be reused as a kicker or eyebrow over headings on new surfaces.
