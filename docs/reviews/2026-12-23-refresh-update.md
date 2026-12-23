# Lienry and refresh.tech: update review, 23 December 2026

## In short

refresh.tech was republished on 17 December 2026. Its section order is close to the one we matched on
9 December. What changed is the finish: depth, colour and scale. Product screens now sit on frosted glass
over bright pictures, on strong gradients and in wide night scenes; textures run behind the cards; headings
are larger; the story page opens on night and turns on one unforgettable picture.

Measured side by side, our pages had the same sections and less presence: small cards on dark stills, five
headings in a row at one size, a flat bento, a fit check that did not fit a laptop screen. This round fixes
that, and adds what refresh cannot show: a real drone, water on glass, and a building being mapped and
washed as you scroll.

Six researchers compared refresh today with our own pages at 1440 and 390 pixels and measured both. Their
captures stay outside this repository. As before, refresh is a reference for structure and quality only: none
of its code, text, imagery or assets enters Lienry. No exact comparison with its 9 December version was
possible (the web archive was out of reach), so the list below is measured against our notes and captures of it.

## What refresh changed

- **Home:** a framed film with a play button under the first screen; textures that never stop behind the bento's
  screens; italics inside card titles; colour-blocked tilted cards; the quiz moved down the page and rebuilt as a
  dark card that fits one screen; a near-black security panel; a night closing panel over a picture.
- **Product pages:** the hero stands on a colour wash with the product in a glass frame; rows set a white card on
  a frosted plate over a bright picture; one wide night scene holds three product cards; headings went up to 48px
  with less text under them.
- **Platform:** a hub with its parts round a turning glow, and three chapters of overlapping cards on gradients.
- **About:** a night hero, headings at 80 to 112px, a full-width statement inside an arch of drawn dots, picture-filled
  value cards.
- **Tools:** they open already working, not empty, and explain their sums in small copies of the same drawing.

## What was built

**Home**
- The five steps are one 3D scene the page scrolls through (`ScanStory`): a tower is mapped as points, planned, washed,
  scanned again and recorded, with the H1 doing the work. The facade map tells the same story without WebGL or with
  Save-Data on, and it stands finished under reduced motion.
- The film sits in a frame of its own with a play button, clear of the hero.
- The five reasons hang on one eye line and open in turn, once, each on a larger picture. The bento's panels gained textures
  drawn from our own subject: spray, running water, solar rows, passes down a facade.
- The cited figures became large drawings; the fit check became one console that fits one screen and draws the visitor's
  own building; the setting cards became drawn posters; Explore is led by one large card; the safety section became a
  drawn night sheet with six numbered points.
- The page ends on a full-bleed picture (`Finale`) that carries the closing ask and the booking card.

**Inner pages**
- **Platform:** a hub, six parts on one tether round the badge, in place of the tabs (same anchors); three chapters as colour
  fields with overlapping coded screens; the four supplies on two rings round the badge.
- **Solution pages:** one split hero with one coded story on it, at every width; the page's widest render runs edge to edge
  and settles to the rail; rows are glass scenes; and each page has a piece of its own: set the height of your building
  (commercial), run the app from anywhere (homes and rentals), what dust costs on a hundred panels (solar).
- **Company:** a night opening, a street of glass towers that two drones wash, picture-filled value cards, the founder's
  statement lighting word by word, and the round under one long line drawing.
- **Lienry Desktop:** one demo building shown four ways, and one wide night scene from plan to record.
- **Tools:** the calculator's ten years stand as glass towers that fill as you type; the enquiry form is in the page's first HTML,
  posts without JavaScript, and its picture follows the visitor's choice.
- **Notes:** the index and each note open on a drawing of their own, and a cited figure is drawn on a night tile beside its summary.
- **Everywhere:** the closing panel is a wall of glass washed once as it arrives, the menus and the footer were redrawn, and the
  brighter renders lead. The 404 is a wall of dusty glass in which the drone washes the number.

One set of drawings (`src/components/drawings/kit.tsx`) and one set of grounds, glass and shadows (`globals.css`) run through all of it,
so the site reads as one hand. The rule book (`CLAUDE.md`, Product motion) says how each piece behaves, holds still and stops.

## What was left out, and why

- **Quotes, logos, case studies, certifications, prices.** Lienry has none, and says so.
- **A tool that counts the climbs** a building costs each year, and **a second 3D stage** on the platform page. Good ideas, later.
- **A two-tone treatment of the renders**, as refresh now gives its mood pictures. It changes how the owner's drone looks, so the owner
  should see a sample first.
- **New pictures or film.** Everything uses the owner's existing renders; everything new is drawn in code.
- **Relighting the darker renders.** Brighter crops and brighter stills lead instead.

## Rules this round changed

The design rules in `CLAUDE.md` changed with the checks that encode them. The honesty rules did not move: no customers, results,
prices, savings or approvals; every figure cited; nothing described as in service.

These are calls about how the site looks that the owner may want to look at:

- **Larger type.** A display step (72px, 40 on phones) for one or two headings a page, and one line a page at a statement
  step (104px, 46). Card titles are larger too.
- **Italics in bento card titles** on home, as well as in section headings.
- **/company opens on night**, and the home page closes on a picture instead of the accent panel.
- **One pinned scene**, the home page's scan story. Nothing else on the site holds the page while it scrolls.
- **Glass plates and three new grounds** (a sky wash, a deep night and a glass gradient), all inside the same palette.
- **The founder's words.** The towers' line on /company ("Keep people off ropes") and the line on the panel under the opening ("We are
  building Lienry so a property can look after its own exterior.") are drawn from the founder's statement, which itself is unchanged.

Three facts about the company are now said more exactly, and are the owner's to confirm:

- **"From Sydney"** opens /company. It said "Built in Sydney", and nothing is built yet.
- **"Weatherproof"** describes the home system's dock, as it already did the roof's. It said "waterproof", which names a rating.
- **The privacy policy** lists everything the forms collect now: an organisation, how many properties, the time and time zone of
  a call, and the fit check's answers and score. It is dated December 2026.

## How it was checked

A last review read every page at both widths and in every state, and confirmed 46 findings; all are fixed. The checks grew with
the site. One new rule holds a band's words inside their own band as the page scrolls (check 48), and check 21 now tells a drawing that
keeps its own clock from one the scroll moves. The accessibility check found focus rings, a list and a faint label to put right on the
new sections; all are fixed. The final results are in `docs/HANDOFF.md`.

## Lighter on phones

The new drawings made the pages heavy: on a slow phone connection the largest picture of a page took three to four seconds to show.
It now takes about two, with nothing on the pages changed:

- A large drawing is sent once. Next sends what a server component draws twice, in the page and in the page's data.
- The fonts are cut to what the site draws, about half their size before, and wait behind the styles and the first picture.
- Each page asks for its first picture before anything else, and the three solution heroes and the rentals note send phones a crop of the same still.
- Home's scan scene waits until a tenth of the screen shows it. Its top edge touches the first screen's foot, which a browser counts
  as on screen, so it drew for its first four seconds under the film, unseen; a link pressed in that time took over a second to answer.

