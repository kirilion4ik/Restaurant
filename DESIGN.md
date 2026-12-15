---
name: Polumysok
description: Kosiv painted ceramics for a Ukrainian restaurant's menu, orders and table bookings (demo).
colors:
  glaze: "#11432a"
  copper: "#1f7a43"
  ochre: "#f2b134"
  beet: "#9e1b32"
  engobe: "#fffaec"
  umber: "#2b1710"
typography:
  display:
    fontFamily: "'Dela Gothic One', 'Arial Black', sans-serif"
    fontWeight: 400
  body:
    fontFamily: "'Golos Text', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  paper: "18px"
  control: "999px"
spacing:
  s1: "0.25rem"
  s2: "0.5rem"
  s3: "0.75rem"
  s4: "1rem"
  s5: "1.5rem"
  s6: "2rem"
  s7: "3rem"
  s8: "4.5rem"
  s9: "7rem"
---

# Design System: Polumysok

Tokens live in `client/src/styles/base.css`; that file wins if this one disagrees.

## Overview

The restaurant is named after the deep clay plate, so the plate is the interface. Kosiv ceramics give the palette and the drawing style: copper-green glaze, ochre, manganese brown, white engobe. Colour covers whole fields, never tints or gradients.

## Colors

- **Glaze** is the ground of every page. **Copper** is its lighter partner.
- **Ochre** opens the site and carries headings and the main action on green.
- **Beet** is the main action on light surfaces and the cart button.
- **Engobe** is the light surface (`.paper`, header, menu bar) with **umber** text on it.

## Typography

Dela Gothic One for names, headings, prices and large numbers, in sentence case without added letter-spacing. Golos Text for everything read or operated. Both cover Ukrainian.

## Elevation

Two soft green-tinted shadows: `--shadow` for things resting on the ground, `--shadow-lift` for paper and plates that stand above it.

## Components

- **Plate** (`PlateArt`): one of five rim paintings by dish id, with drawn food or the uploaded photo in the well. Round everywhere, including thumbnails.
- **Stage** (`PlateStage`): the home opening. One WebGL plate flips from dish to dish on scroll while the ground takes the colour that sets off its rim. `SpinPlate` is the same plate on a dish page.
- **Button**: pill that fills with a poured second colour on hover. `btn--outline`, `btn--glaze`, `btn--small`.
- **Paper**: engobe panel, 18px corners, for forms and reading.
- **Header**: floating engobe pill that leaves on scroll down and returns on scroll up.

## Motion

- Scroll drives the stage, stacked tiles, word-by-word text and the round table. The page is never scroll-locked.
- `v-rise` for groups, `v-letters` for headings, `v-magnet` for main links. Exponential ease-out, no bounce on interface controls.
- Glaze pours over the page between routes; an added dish flies to the cart as its plate.
- `calm()` from `motion/index.js` gates all of it: system setting first, then the visitor's own choice from the footer. Admin screens have no scroll effects.

## Do's and Don'ts

- Do keep text readable without animation and controls reachable by keyboard.
- Do draw a plate for every new seeded dish.
- Don't use gradients, glass, stock emoji icons, eyebrow labels or uppercase tracking.
- Don't add reviews, ratings or statistics the restaurant has not supplied.
