---
version: 1
slug: "client-src-views-homeview-vue"
primary_target: "client/src/views/HomeView.vue"
related_targets: []
---

# Surface brief: storefront (home, menu, dish, cart, checkout, reservation, account)

Mode: Persuade for home; Operate for menu, cart, checkout, account; admin is Operate and inherits only tokens.
Audience: guests in Riga ordering pickup/delivery or booking a table, mostly on phones, LV/RU/EN.
Job: menu to confirmed order or reservation in a few taps.
Proof/content: demo menu (fictional, labelled), no invented reviews or stats.

## Direction contract

THESIS: Liepa's menu is a 1930s Riga confectionery box: the first viewport is the lid, every dish is a printed wrapper label with its own working price and add button. Refuses the dark-photo hero with gold serif that every restaurant ships.

OWN-WORLD: three spot inks only, no in-between tints: Riga ultramarine #16285C owns the lid and major fields (committed, 40-60% of the page), foil gold #E9B949 for double-rule frames, stepped deco corners and stripe bands, carmine #B3202A reserved for the live element (cart plate, primary action, active state). Printed stock #F4EEE2 is only the inside of a label, ink #1A1414 for text on it. Kelly Slab display caps, Golos Text for reading and UI. Buttons are enamel sign plates: rounded rectangle with an inner hairline.

STORY: the guest sees what Liepa is (Latvian kitchen, order or book), picks a compartment (category), adds wrapped dishes, unwraps the cart into a full order, passes numbered stations to confirm; or books a table.

FIRST VIEWPORT: full-bleed ultramarine lid inside a gold double frame with stepped corners; enamel-tab nav set into the top rule; left two thirds: LIEPA in gold Kelly Slab at display scale, hero line in printed stock, carmine "Order" plate and outlined "Book a table" plate; right third: one featured dish label at outsized scale with price and working add button; bottom rule of the lid: the row of category compartments, each a label linking to the menu section.

FORM: grounded candidate 5 of 7 (interwar Riga confectionery wrapper and enamel shop sign), assigned by the roll; raises: three-ink discipline (Risograph), single red live accent (Neo-Tokyo), checkout as ordered stations (Darkroom), one dish at outsized scale (Tropicalia), compact cart unfolding into the full order (Miura). seed:8a9699c91cd7bf11. Build path: code-led (no image generation used).

Signature interaction: adding a dish snaps its label (quick fold-and-settle) and the carmine cart plate counts up; the cart drawer unfolds from the plate. Motion grammar: one lid moment on load (gold frame draws in with clip-path), exponential ease-out, everything visible by default, reduced motion removes it.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
