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

## What we are building

**Home**
- The five steps become one 3D scene the page scrolls through (`ScanStory`): a tower is mapped as points, modelled, planned,
  washed and recorded, with the owner's H1 doing the work. It has a drawn version for browsers without WebGL, and stands
  finished under reduced motion.
- A framed film with a play button, clear of the hero's veil.
- The bento's panels gain living textures drawn from our own subject: spray, running water, solar rows, passes down a
  facade, turning rings.
- The reason cards play by themselves and carry larger pictures; the settings cards become blocks of colour with
  drawings; the cited figures become large drawings; the fit check fits one screen; the safety section becomes a
  drawn night sheet; Explore is led by one large card.
- The page ends on a full-bleed picture (`Finale`), which carries the closing ask.

**Inner pages**
- **Platform:** a hub, six parts on one tether round the badge, in place of the tabs (same anchors); chapters as colour fields
  with overlapping coded screens; the supplies as an orbit.
- **Solution pages:** the hero still runs to the edge of the screen with one coded story on it, and phones get the picture too;
  the page's widest render runs edge to edge; rows become glass scenes; and each page gets one piece of its own: set the height
  of your building (commercial), run the app from anywhere (homes and rentals), see what dust costs on a hundred panels (solar).
- **Company:** a night opening, display headings, a statement between two towers being washed, picture-filled value cards.
- **Lienry Desktop:** a full product story in coded screens, with one wide night scene.
- **Tools and notes:** the calculator's chart fills as you type; the enquiry form is in the page's first HTML and its picture answers
  the visitor's choice; notes open on night with their own drawing.
- **Everywhere:** the closing panel is a wall of glass washed clean once as it arrives; brighter renders lead.

One set of drawings (`src/components/drawings/kit.tsx`) and one set of grounds, glass and shadows (`globals.css`) run through all of it,
so the site reads as one hand.

## What we are leaving out, and why

- **Quotes, logos, case studies, certifications, prices.** Lienry has none, and says so.
- **A tool that counts the climbs** a building costs each year, and **a second 3D stage** on the platform page. Good ideas, later.
- **A two-tone treatment of the renders**, as refresh now gives its mood pictures. It changes how the owner's drone looks, so the owner
  should see a sample first.
- **New pictures or film.** Everything uses the owner's existing renders; everything new is drawn in code.
- **Relighting the darker renders.** Brighter crops and brighter stills lead instead.

## Rules this round changes

The design rules in `CLAUDE.md` change with the checks that encode them, in the same commit. The honesty rules do not move: no
customers, results, prices, savings or approvals; every figure cited; nothing described as in service.
