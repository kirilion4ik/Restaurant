---
version: 1
slug: "client-src-views-homeview-vue"
primary_target: "client/src/views/HomeView.vue"
related_targets: []
---

# Surface brief: storefront (home, menu, dish, cart, checkout, reservation, account)

Mode: Persuade for home; Operate for menu, cart, checkout, account; admin is Operate and inherits only tokens.
Audience: guests in Kyiv ordering pickup/delivery or booking a table, mostly on phones, UK/EN.
Job: menu to confirmed order or reservation in a few taps.
Proof/content: demo menu (fictional, labelled), no invented reviews or stats.

## Direction contract

THESIS: the restaurant is named after a plate, so one painted plate carries the visit. Scrolling flips it from dish to dish.
OWN-WORLD: Kosiv painted ceramics. Six flat colours (glaze, copper, ochre, beet, engobe, umber), Dela Gothic One, hand-drawn rims and food. See DESIGN.md.
FIRST VIEWPORT: ochre field, the name across the full width, the 3D borshch plate overlapping it, one line and two actions.
STORY: plate and name, five dishes with working add buttons, menu sections, how ordering works, why the name, the round table with the booking link.
FALLBACK: reduced motion or no WebGL gives the same content as a static opening and a grid.
