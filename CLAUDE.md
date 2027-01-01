# Lienry Drones

## Branch and deploy

`main` is production and deploys to www.lienrydrones.com. Work on a feature branch
and open a pull request with desktop (1440px) and mobile (390px) screenshots.
Never push straight to `main`. Run typecheck, lint and build before requesting review.
The user's current project brief wins over older notes in this repository.

## What Lienry is (the owner's brief, 31 December 2026)

Door to door cleaning by drone, for homes and apartment blocks (and solar arrays). We come to the customer. We bring the drone,
the hose, the pump and spare batteries on a trailer, fly the drone ourselves and stay on site for the whole clean, then
pack up, take everything with us and send photos and a video.
- The hose carries water only and runs up from the ground; the drone runs on batteries. The water and power we need on site are still
  being finalised, and the site says so.
- Nothing lives at the property and nothing is installed: no dock, no tether, no roof system, no scan every two days. The owner had
  every dock taken off the site. A clean is booked, once or on regular visits, and there is no app.
- We design for buildings under 30 metres, about nine floors. No page names a greater height as one we wash.
- We scan a building before we wash it, and again on each regular visit.
- Our own team runs the software (the owner, 24 December 2026); the client gets the results, so no page says a customer uses,
  downloads or signs in to it.
So every scene starts and ends at the trailer: the drone lifts off beside it and lands beside it, and the hose runs up from its reel.
Homes and apartment blocks come first, in that order, wherever the site lists what we clean. Check 49 holds the line on every
page and in all of `src`: no dock, garden tap, app or word of the old system. We are pre-launch and getting ready for our first cleans in
Sydney. This repository is public: name no supplier, no drone model and no plan beyond the pilot, in the site, a commit or
a pull request. No person is named either (the owner, 24 and 30 December 2026): the site says "our founder", in the page,
its titles and its structured data, and so do the design notes, the screenshots and every pull request. Short, simple
sentences; no em dashes.

## The rules this site is built on

Honesty: no customers, logos, testimonials, results, prices, certifications or approvals
are claimed anywhere (check 11 reads the words and the phrases that claim them, work done, a figure saved, a rating,
backing and a regulator's say-so, in the page's text, block by block and as it is laid out (across a run, a tile,
a line break or the generated text beside it, and in a hidden state as it lays out when shown: a closed answer, a hidden
panel, and with what it is shown beside: a closed answer with its question, a label shown on hover with its figure),
its generated text, alt and aria text, titles, every meta and share tag (the share image's alt too)
and structured data, JSON-LD, microdata or RDFa, however its names are written (a full or prefixed address, or a
term a JSON-LD context defines; where a rating, review, award, funder, membership or credential fails whatever it says),
and before it runs proves its patterns on at least three claims of each kind, which they must catch, and on honest
lines, which they must pass, and its reading on fixtures; inside a coded screen the work-done words alone are let
stand, in its text, which is the screen's own demo data ("0 of 320 panels washed"), never in its alt or aria text;
check 11 reads words, not meaning: a reviewer still reads every claim). Statistics come only from `src/content/stats.ts`, each cited to its
primary source. Every image and film on the site is a Blender render of our own 3D model of the drone set into CC0 photographs or built in code under CC0 skies (the user's brief, 10 November
2026), its masters in `scripts/media/masters` (docs/MEDIA.md): no signage, landmarks or people in frame.
The owner removed the Concept render captions on
26 September 2026, so no image or film carries one, and `npm run check:rules` fails if one returns.
The coded software preview carries Demo data and an illustrative-model note, and so does every coded product
screen (the window, the request panel, each coded panel and card, marked `data-demo`): each shows a visible Demo data
tag and its band shows an illustrative note, both readable (their ink at 4.5:1 on their ground as a visitor sees
both, a tag's own chip where it has one, laid over what lies beneath it and faded with its ink, every fade over
them counted, their screen's and the boxes' around it too (but not one of those while a fade is carrying it to its end;
a paused fade, or one that repeats, counts), a colour or each
stop of a gradient, never a picture; uncut and with nothing painted over them across every line; check 13, which
counts each route's screens, reads a screen in frames where it holds still, holding a motion that runs once where it
ends and one that repeats, for ever or for a number of turns, at moments across its cycle, whatever its delay (and
where it ends, if it ends), a paused motion, or one at rest in that frame (between two keyframes alike in what it
moves, or waiting out its delay with nothing of it shown), judged where it stands as well as held, and holds the solution hero's
card at moments through its story to judge those too, where none of its text may show without its tag
readable beside it); a header menu's small
decorative tray (`data-demo="tray"`) carries the tag.
No new or replacement media without the user's instructions. Three photographs of real places are allowed, and nothing else
(the owner's instructions, 24 and 25 December 2026): the aerial photos under the software window, of the example property
(`public/software/example-property.webp`), of the example apartment block (`public/software/example-apartment-block.webp`,
with the roof of our own model drawn in) and of the example solar farm (`public/software/example-solar-farm.webp`), all from NSW Spatial Services (docs/MEDIA.md), each cropped to one property with everything past
its border blurred, and the window's own fifty-four stills of its six steps made from them (`step-*` for the house, `block-*` for the
apartment block, `farm-*` for the solar farm, by `scripts/software-stills.mjs`; run it again after a change to a scene). They stand in that window only. Their credit is a term
of their licence, so it shows beneath every window, whole and linked. The places are always "Example property, Sydney",
"Example apartment block, Sydney" and "Example solar farm, NSW": an address, suburb and map coordinates are written nowhere, in the site, a file name, a picture's metadata, a commit or a pull
request. Check 13 holds the credit and check 14 the files.
`scripts/media/masters` holds only the renders of that model which the manifest's `repo:` sources name, each
committed, so the host's build can encode them (check 14).

Layout (since 20 October 2026, the owner's brief): the site follows refresh.tech's page
templates, section order and interaction patterns, in Lienry's own words, fonts, colours and
media. Content sits on a 1200px rail (`--container-grid`, 75rem: twelve 78px columns, 24px gutters) inside
the page margins; the header bar keeps a wider 1392px rail (`--container-wide`), and so do the home reasons row, the software window,
a solution page's split hero and its widest still, and /company's story panel (`data-rail="wide"`); a picture marked `data-bleed` may
run on to one edge of the window (a solution hero's still to the right, the enquiry page's to the left); the footer follows the
content rail; full-bleed media, band grounds, the strips and the drawn scenes run edge to edge (the owner, 7 November 2026). Colour is Glass and sky (the owner's palette, 28 October 2026): cool slate neutrals, a white ground, a
cool mist paper band and a pale glass-blue tint; Lienry's glass blue (`--color-accent` #1f5d8c) is the one
accent, its lighter step (`--color-accent-on-night`) filling buttons on the dark bands; deep slate night
(#111a22) for every dark band, the strip and the footer. Every colour comes from that palette (and the logo's own navy, below): a token in
`globals.css`, or, where a value has to be literal (scrims and shadows, SVG and 3D map colours), the palette's
own value; nothing warm is left but the honest status tones and the 3D scene's daylight. Three grounds mix it
(23 December 2026): `ground-wash` (white to sky; dark text reads on all of it), `ground-deep` (night with the accent
rising from a corner; white text does) and `ground-glass` (the accent to pale glass: coded cards stand on it, never
text). Status tones are not accents: the debris amber marks debris (dust on /solar's panels too) and the part of a
building past the 30 metres the design covers (/commercial's height tool), and with the fit check's soft red
(`fit-*` tokens) a Partly or a No and the score's zones; never a second accent. Section heads may be centred.

Type: two families only, both open-licensed and self-hosted: PT Serif (regular and italic) for
headings and display lines, and Inter for everything else (its italic only in the
footer tagline, loaded on demand). FAQ questions and the fit guide's numbered row titles are display lines:
PT Serif at the row step (`--text-row`, 20px, 18 on phones) on hairline rows; a note's In short and its
closing ask are titled at the card step. Sizes follow the reference (its larger ones since 23 December 2026; check 7
holds the tokens): page titles 40px (30 on phones), or 48px in a solution page's split hero and a note's, and the
display step on /notes and /register-interest; section titles 48px (36) and 36px (36); large card titles 32px (30), card titles 26px
(24, `--text-card`). One or two headings a page (three on /company) may stand at the display step (72px, 40 on phones), and one line a
page at the statement step (104px, 46: the home finale, /company's opening and its towers); the home film's headline has
a step of its own (`--text-hero`), and so do the words of the founder's statement (52px, 32). All with tight negative tracking. Section heads may end on an italic payoff, about one heading in three: the heading's own
trailing phrase, at most one per band and only in the heading that labels it (check 9), in the accent on
light bands, the night's pale glass blue on night panels and the heading's white on the accent close (the
owner, 7 November 2026); a home bento card's title may end on one of its own (`h3[data-card-title]`, 23 December
2026). A section's h2 set at the page-title step drops to 36px on phones. No eyebrows: headings stand alone,
with no label above them (the owner's call, 21 October 2026). The header carries one pill, Book a demo (`sm`, the owner's call,
31 December 2026): it leads to /demo, stands at the bar's right end at every width and reads Pick a time on /demo itself. Each solution page has one name and one
entry, a large row, in the Solutions menu, which lists nothing else (the owner, 25 December 2026): "Homes and rentals" (/homes-and-rentals), "Apartment blocks" (/commercial) and
"Solar" (/solar); the footer, the cards and the links that name a page use the same words.

Logo (the owner's own, 16 November 2026): the LIENRY wordmark with DRONES under its right-hand end, and
the round badge that sets it in a ring. Both are traced from the owner's files (`docs/brand`) into
vectors (`public/brand/lienry-logo.svg`, `public/brand/lienry-badge.svg`); its letterforms are never
redrawn or re-set in a font. It is the owner's navy (`--color-logo`, #0a0a6d; the owner's call, 16 November
2026) on light grounds, and white on the night bands and over the hero film, where navy would not read
(`--s-logo`); the navy is the logo's alone, never an accent or a colour for anything else. The favicons,
app icons and share image carry it in navy too; only the favicons thicken the badge's ring, so it holds
at tab sizes (`src/app/icon.svg`, `scripts/icons.mjs`). The wordmark is the header's and the footer's link home
(`src/components/ui/Wordmark.tsx`; 28px tall in the bar; in the footer it is the page's last thing, whole, as wide
as the rail); the badge is the
favicon, the app icons and the JSON-LD logo (`scripts/icons.mjs`), stands in navy on a white tile at the centre of
/platform's hub and its supply rings (artwork, with an empty alt), and the share image carries the
wordmark (`scripts/og.mjs`). It is artwork, not text, so the type rules above do not reach it.

Shape: buttons are pills (`rounded-pill`, optional round arrow badge) in one system: `md` for a page's calls
to action, `lg` only for form submits, `sm` only inside app UI; icon buttons are round. A pill with the arrow
badge (`md`, `lg`) floods on hover, keyboard focus or its card's hover (`[data-flood]`): the badge's colour grows
from the badge to cover the pill (450ms in, 300ms back), the label lands in the inverted colour and a second
arrow follows the first; the primary ends white with an accent label inside its accent edge, a white pill ends
in the accent, glass ends in the accent's hover step inside its white edge. Under reduced motion the colours
switch at once and no label or arrow moves (check 21 hovers each pill and each control with an icon). Cards are `rounded-card`
(16px), panels `rounded-panel` (20px); feature and story images follow the reference's softer
corners (`Picture rounded="image"`, 12px, 8px from 1024; `rounded="media"`, 10px); small tags and form
fields keep `--radius-hard` (4px). An inner page's closing ask is an accent panel the width of the rail (`AccentPanel`):
the words at the left, one white pill, a white text link and, where the ask is the fit check or a call, up to three
small chips of what it involves; its right side is a glass wall drawn in code that the drone washes, its hose from the
trailer at the foot, and no text stands on the glass (below 1024 the picture sits under the words). The home page closes on a full-bleed render of a house instead (`Finale`), its spray drawn over it in code, with its line, the ask and
the booking card. The footer is a night sheet with the panel radius on its top corners. The header bar is 56px (`--nav-h`).
Soft blurred accent glows are allowed behind heroes and accent panels. So is the pane field (`PaneField`): a
fine grid of small panes in a palette colour at low alpha with a slow drifting light, on night, accent and wash
grounds; text over it sits in a positioned box, and the field covers a
block of text wholly or not at all. A coded card may stand on a plate of glass over a still (`GlassScene`): the plate is a layer of its own, aria-hidden with no text in it
(`data-glass-plate`, the only `backdrop-filter` besides the header and the glass button, check 5). Long soft shadows
come in two steps (`shadow-screen`, `shadow-float`). Every line drawing is made from one kit
(`src/components/drawings/kit.tsx`: the drone, the trailer with its pump and hose reel, a facade, a house, a tap,
a solar table), on light, night and accent grounds. Where a scene must show the trailer and no render does, it is
drawn from the kit over a painted garden or street (`HouseScene`, `HouseWorld`, `TrailerScene`, `BlockScene`). No text shadows or gradient text.

Links and card motion (the refresh updates, 16 November and 23 December 2026): `.link-copy` is the link inside body
copy (a 35% underline that fills on hover and focus); `.link` stays the stand-alone text link. Picture tiles
(`ExploreTile`: home's Explore and a page's Keep exploring) let a render sink into the tile's own ground, or carry a
drawing, and their picture grows on hover and focus. Grids of cards rise in once as they
scroll into view (`RevealList animate`: 16px, 450ms, 40ms apart); headings and body text never do. The strip runs
at about 20px a second, and the footer's pictures arrive once. None of it moves under reduced motion.

Product motion (the refresh update's third round, 23 December 2026, over the second's of 9 December). Every scene
below is drawn in code; it moves only on screen in a visible tab, a loop that lasts past five seconds has a pause
control or stops by itself, and under reduced motion (and without JavaScript) it stands finished and still.
- Home: `ScanStory` (`#how`) is the site's one pinned scene: the software's demo building is mapped, planned, washed,
  scanned again and recorded by the page's own scroll, its stage held under the header while each step's words pass
  (three/scan, loaded only as the band comes near; the facade map tells it without WebGL or with Save-Data on, and stands finished
  without JavaScript).
  The five reasons (`#why`) are one strip whose drones hang on one eye line: from 1200 the five stand together about 0.7s, then
  each card opens in turn (700ms) and its coded Demo data screen plays one nine-second story, once through, and the
  first is left open and still; the pointer or keyboard focus opens and holds a card, the row carries on 400ms after they
  leave, and one button pauses and plays again. Below 1200 it is a swipe row where only a card in view plays, once.
  The bento (`#one-system`) assembles each panel's coded Demo data screen once, over a drawn texture that keeps
  moving. The fact row (`#facts`) drifts at about 40px a second from 768, eases to a quarter of that under the pointer, stops
  while focus is inside it and has a pause control; its drawings light once. The setting cards are drawn posters that
  lean from 768 and settle straight under the pointer or focus, each drawing itself once. The safety sheet (`#safety`) is one
  drawing with six numbered points, one open at a time: with a mouse it walks through them once, held by the pointer or
  focus, and a choice ends the walk. The questions' drone hangs in the heading's sticky block and is home beside its trailer as the
  column ends.
- The software window (`SoftwareWindow`, the owner's briefs, 24 and 25 December 2026) shows our own software over one example property
  from above, in the app's own dark look: a slim bar, one fixed panel, the map tools and the map edge to edge. No glass frame,
  window dots, capital labels or glow. There are three scenes on one engine (`three/survey`): the house (`HouseWindow`,
  /homes-and-rentals straight after the wide picture), the apartment block (`BlockWindow`, /commercial) and the solar farm (`FarmWindow`,
  /solar straight after the hero). /platform and
  /download show the house first, with a House or Apartment block switch over the window (`SoftwareScenes`): only the chosen scene is
  loaded, never both at once, and both windows are as tall. Each solution page shows its own property and no other.
  Six steps play as one story and loop, the house's in about 29s, the block's in about 41, for it has four sides to wash, and the farm's in about 47, for its twelve rows
  (`survey/steps.ts` holds the clock): Find (an address types itself in and a drawn suburb map glides down to the photo), Outline
  (the border draws itself with its lengths and area), Detect (what is there lights up; power lines are never shown as detected), Scan
  (the drone flies its laps, points rise into the building and the camera tilts from flat to 3D in one move), Clean and Report.
  - The house: the houses, pools and trees are found; two laps; walls and roof settle, the dirt shows as a heat map and clears strip
    by strip along the route; the pack has before and after, the debris map and a timelapse. No hose shows.
  - The block: the roof, lift room, air conditioning, solar panels, driveway, trees, hedges and neighbours are found; four laps from low
    to high build it floor by floor, a thin ring keeps the drone in sight, and glass returns far fewer points than walls. Its panel shows metres
    flown and never a battery. The dirt is heavier under ledges, near the ground and on the west and the
    south, and none shows before it is mapped. The drone takes one side at a time and one strip at a time, top to bottom, its hose running
    up from our trailer on the driveway, laid along the ground round the building: one strip a side slowly enough to follow, the rest as in a timelapse, while the camera all but rests on
    that side and the other sides' dirt steps back. It turns the corner with the drone, once round the building. The balconies are hatched
    as no-go areas, the drone goes round them and the report counts them as left out. Its pack is a building manager's: before and after, a
    debris map of each side, floors, time, water and the timelapse. `three/block/dirt.ts`
    holds the strips, and every figure of the panel and the pack comes from them: a strip no wider than 3.4 metres, 5.1 seconds and
    0.62 litres a square metre. Change none of them by hand: `npm run check:window` holds every figure in the served panel and pack, the house's too, to
    what the scenes themselves work out. We have cleaned no building like it, and no page says so.
  - The farm: twelve rows of panels, the power unit, the cable pits, the track and the open grass are found, and the trees and the farm's
    other rows are left out; two laps, flown from beside our trailer. The panels' frames come back in full and their glass thinly. The rows
    stand where the photo has them, on the real ground, and the grass under them is cut from the photo's own; the panels, posts, power unit and
    trailer are our model. The dirt is heavier along the lower edge of each panel, beside the track, at the open field and under the trees. The
    drone lifts off beside the trailer on batteries, its hose runs from the reel round the open end of the rows (never over a panel), and it
    washes one row at a time, the upper half of the slope out and the lower half back: the first row slowly enough to follow, the rest as in a
    timelapse. It lands beside the trailer. `three/farm/dirt.ts` holds the strips, at the block's own pace and water for each square metre. The
    panel shows the twelve rows as bars. It talks of rows and square metres: no count of panels, no energy gained and no result, and we have
    cleaned no farm like it. 
  A step can be pressed before the 3D is there: its still stands, and the story starts from it. A step pressed while the picture is off the
  screen brings the picture back, and the keyboard keeps its place as the panels change.
  Each is built from its real roof outline on the real ground, in plain three.js in a worker (`three/house`, `three/block`, `three/farm`); the walls of the
  block are our own design, so it cannot be recognised. The 3D loads only when the window is near, over a sharp still, and starts when
  a third of it is on screen. The six names under it jump to a step and their lines fill, and the panel's own Next goes to the next one;
  a drag looks round the 3D steps (a hidden slider does it for the keyboard), pointing at an outline, a wall, a balcony or a row names it, and both
  pause it, as the button does. On a phone the map runs the full width with the panel as a short sheet under it; the block's view is
  taller there, and its panel shows its four sides and their floors, as the farm's shows its rows. Under reduced motion, with Save-Data on, on a small machine or
  without WebGL the six names step through six stills. It shows only what the software does: no scheduled cleans, panel counts or skylights.
- /platform: the hub (`#parts`, `PartsHub`) is a
  tablist of six tiles (trailer, hose, drone, scan, software, visits) on the hose round the badge: the hose fills once, then a droplet runs to the next tile about every six
  seconds and its landing turns the card; a choice (press, arrow keys, a link to a part) sends it there and stops the
  turns until Play is pressed, and without JavaScript every part's card shows. Each chapter's cards assemble once and
  keep one quiet loop. The four things on the rings (water, power, the software and the trailer) turn slowly on two rings round the badge, held under the pointer, with a pause control.
- The solution pages open on one render at every width (`SplitHero`): from 1024 the text stands in the left half of the
  wide rail and the still runs from the middle of the window to its right edge (`data-bleed`), straight under the bar;
  below 1024 the text is centred and short and the still follows at the window's full width. One coded Demo data card
  stands on it and plays one 12s story (a scan or a clean request, the choice, the wash), whose first frame is its finished
  state: held under the pointer or its button's focus, with a pause button. Under it one serif sentence says what the system is
  designed for, over the widest still (`WideStill`); /solar has its software window there instead (the owner, 25 December 2026).
- /commercial: the height tool (`#height`) is a drawn block the visitor sets from 6 to 45 metres with a slider, three
  picks or the handle on its ruler (pointer only and aria-hidden: the slider is the control). The drone washes it on a
  loop with a pause control; from 30 metres the part above the line turns to an amber outline and the wash stops there. The number is
  the visitor's own, never a claim.
- /homes-and-rentals: the request story (`#request`) plays only when Send request is pressed: the request crosses between two live
  clocks (yours and Sydney's), the trailer arrives, each chosen area is washed for 2.6s, and the photos and video come back; under
  reduced motion it goes straight to the end. The phone shows a clean request, never an app, and the drone waits for us to arrive.
- /solar: the hundred panels (`#soiling`): each cited share settles as dust on that many panels (its low end whole, the
  rest of its range in halves, read from the stat), stepping through once unless the visitor chooses (a choice
  always settles to its own count and sets a paused drawing going again), and Wash the
  array sends the drone, at rest beside its trailer, over them. "A drawing of what the studies found, not a result of ours." always shows with it.
- The safety panels of /commercial and /homes-and-rentals are line drawings whose water and drone move. The closing panel's
  wall is washed once, over 3.4s, as it arrives, and its rotors, water and glint then hold under the pointer or focus.
- /company: the towers (`#towers`, `PaneTowers`) are a street of glass at night, seen up its middle: two drones wash it once, over
  about 5s, as the band comes well on screen, and it then rests under a slow glint, a few office lights and the drones' hover, with a
  pause button; no word stands over a pane, and without JavaScript the server's drawing of the finished street stands in its place. The values cards are
  three that overlap and lean (a deck below 768), and straighten and lift under the pointer from 768 (they are not links, so focus does not
  move them). The round (`#round`) is a light section, three facts under one long line drawing whose first building is washed, and whose
  plan is drawn, once.
- /download: two rows under the window show one demo building two ways (the scan, the wash), each a large coded Demo data
  picture that assembles once as it arrives and then keeps one loop, held under the pointer and on focus; the pause button on any of them
  stops them all. The night scene's glass and its three cards rise once.
- /notes: the index's drone washes its page once as it loads; in a note the study tiles' dust settles and the five steps play once as they arrive.
- The 404 page is a wall of dusty glass in which the drone washes the number once.
Three effects follow the scroll, by the marker on what moves (check 21 holds each to its own properties, and tells a
drawing that keeps its own clock from one the scroll moves): the
founder's statement lights word by word (`data-scroll-lit`: colour only, every word in place, never dimmer than white
40% on night, 3.8:1), the home film's words leave with the film (`data-hero-exit`), and a solution page's widest
still settles to the rail (`data-scroll-settle`: a picture with no words in it). Each is whole without scroll timelines, JavaScript or
motion. On /register-interest one large still per enquirer type follows the "I am a" choice: a slanted wipe of 650ms, in CSS, so it
works without script, and at once under reduced motion. The form card stands over it and switches between Write to us and
Book a demo (`?mode=call` or `#book` opens the calendar); both are in the served page, and the form posts without JavaScript
(`sendEnquiry`, under the same checks as the route; check 24 holds the form in the served HTML). The line over What to
expect fills once behind a small drone.

Book a demo (the owner's brief, 31 December 2026: a button at the top right like the reference's, on a page as good or better).
/demo is one screen of work: the words and a drawn street at the left (the trailer between a house and a block, the drone washing
the block on its hose, once and then resting), the booking card at the right with the month, the times and the details in one place.
Times are Sydney's, shown in the visitor's own zone too. `/api/times` says which are taken, read from our own calendar, and gives out nothing else;
without an answer the card offers every time and the post checks again, so a taken time is refused with its reason and the visitor keeps what they
typed. A booking is called booked only when the calendar took it; otherwise the card says we will confirm it by email, and when nothing could be
delivered it says so. No page says who picks up but "one of our founders". The inbox end is a Google script the owner runs in his own
account (`integrations/google`, with its setup notes); its address is only ever `ENQUIRY_WEBHOOK_URL`.

Contact (the owner, 1 January 2027): one public address, `brand.email` in `src/lib/site.ts`, read from there everywhere and typed nowhere else
in `src`. It stands in the footer, under the lead on /register-interest, in the policy's rights, in the structured data and in every line that says a
send failed (`WithEmail`), so an enquiry always has a way to reach us; a demo that could not be booked opens that email with its time written in.

Checks: `check:a11y`, `perf:vitals`, `check:layout`, `check:rules` and, for the software window's figures, `check:window` gate every route. Since
20 October 2026 the last two encode this system: the radius set and pills, PT Serif over Inter at
the token sizes, no eyebrows, centred heads centred where they sit,
content inside the rail (the wide rail inside `data-rail="wide"`) and the 20px phone margins, the band palette and Band's pads,
and a band's words inside their own band at every scroll depth, so they never lie over the next band's (check 48: a card
that reaches over the band's edge may carry its own, on an opaque ground, where it covers none of the other's). Their
honesty checks (11 claims, 12 captions, 22 titles, 24 enquiry labels, 44 no ReFresh or Legora, 47 notes figures, 49 we come to the property) never relax. `check:layout`, `check:rules` and the motion and screenshot scripts judge each page as a
visitor in a session that has seen the intro (its key seeded); `perf:vitals` and `check:a11y` load home as
a first visit, intro and all; check 45 (in `check:rules`) proves the intro's own rules, and check 46 the page entrances. Change a check only together with the rule here that it encodes. Hero headings, and
the leads under them, hold on phones the most lines they wrap to in the web fonts and in the fallbacks a phone
shows first (iOS's size-adjusted Times and Arial, Android's Noto Serif and Roboto), measured at every width from
320 to 767 (`holdLines`: a few width bands, each the widest its count holds for, so no box keeps a line no font
needs), or the fonts arriving shift the page.

Sticky: only the header, a column under it (a nav, or a block holding a heading, nav or form) and the home scan
story's stage (`[data-scan-stage]`, inside the page's one `[data-scan-story]`). On a note the contents column also holds one
small night ask, which fades in once In short has passed and out as the note's own ask arrives. Check 21
encodes it. Nothing is fixed but
the header (with its dim page scrim while a desktop menu is open), the skip link and, while it plays, the intro's overlay.

Fit check (the refresh updates, 16 November and 23 December 2026): one console across the rail, on home and on
/fit-check. Its night half shows one statement at a time with three full-sentence answers (the keys 1, 2 and 3 answer
while focus is in it); the other half draws the visitor's own building, one part an answer (a Yes solid, a Partly
dashed in amber, a No a soft dotted outline), with the score so far on a white card. It is a drawing of their answers, not a product
screen, so it carries no Demo data tag. From 1024 the card keeps one height through every step, the result and the
send form; below 1024 the drawing is a strip on top whose view goes to the part being asked about, the steps share one
height and the result opens downward. On the result seven numbered discs reopen their statements, and the drone washes the drawn building,
with a pause control. The score, and the calculator's totals when an input changes, count to
the new value over about 450ms (a first figure arrives at once, and the live region reads only the final
values; check 33); under reduced motion steps swap at once and nothing counts or washes. A result says it was sent only
while its answers are the ones that were sent. Under the console, what each result means is three drawn cards: the building
dotted, part washed and washed.

Calculator (23 December 2026): one console on the content rail. The ten years stand as small glass towers on night,
outlines until there is a spend, then glass rising from the ground from the left, washed once by a passing light when
the spend changes. The heights keep the years' true proportions from a zero at the ground; only the scale gives way as
the increase rises. The increase is one value in a field and in a slider of twenty panes (0 to 20% in half steps). One
year is always read on a chip, chosen by pointing, a tap or the axis (one keyboard stop, a slider from year one to
ten); the dashed tops shown at 0% are a sketch and carry no figure. The worked example under it carries an Example tag,
says its figures are made up and is written without a currency sign ("$" stays inside the calculator, check 11).
Under reduced motion the towers switch at once.

Notes (the owner's brief, 9 December 2026): /notes holds a few evergreen explainers (`src/content/notes.ts`),
only where every sentence can be defended. Every statistic is a stat of `stats.ts` rendered from its id (a cited
run with its Sources index, its detail set apart as a cited summary, never marked up as the source's own words, or
its value), never retyped, rounded or prefaced with "around"; a note's own text holds no digits, so design facts and
the tools' own numbers are written as words. Where a note says its figures are quoted exactly, it says too that the
words around them are the site's. A figure on a note's card would stand without its source, so a card shows an
existing still or a coded drawing. In a note, a figure set out in a cited summary is also drawn on a night tile beside it (a
hundred panes or homes for per cent, the dusted panes in the debris amber) with its whole label, index and source link in one
block; the ten-years drawing's slider speaks in words and shows no figure. Anything about Lienry is design intent: pre-launch, nothing in
service, no savings, results, approvals or customers. Each note opens on In short, asks its sections as
questions and ends with its questions, What we do not know yet and Sources (each cited source exactly, linked,
then the cited note). Its meta line shows a published and a reviewed date; review every note when the pilot's
status or a stat changes. The index shows every note at once (topic chips only from six notes), and More notes
never shows the note being read. Check 47 encodes it on every note that `notes.ts` lists: each figure in a note's opening
and body is a stat's value whole or a figure of its label, token for token with its unit or sign (so "30%" for "30.6%",
or a bare "3", fails), and a block that sets out a stat's detail or source, or one of the calculator's two output
labels, matches it whole; beyond them only the dates in `<time>` and the bare source index numbers carry digits; no
softening word stands before a figure; each figure from a stat (`data-stat`, or a value typed into any block) keeps, in
its own sentence (or its cell: a table cell, a figure tile), the stat's label whole or every qualifier phrase check 47
lists for it (its date, scope and hedge: "in 2018", "suitable Australian homes", "even with optimised cleaning"),
with no negating or widening word ("not", "above", "beyond") up to three words before one, so a figure keeps its
date, scope and hedge beside it, unturned (check 47 reads words, not meaning: a reviewer still reads each figure's
sentence); every note lists its Sources; and
neither `notes.ts`'s strings nor the JSX text of `src/components/notes` holds a digit.

Intro (the owner's brief, 28 October 2026): when a browser session starts on the home page, a first-visit
intro plays over it, after breakerindustries.com's loader in Lienry's own logo, colours and code: on the
paper, three drones fly in on guide curves and trace the letters of LIENRY in the accent, two each, while
each letter fills behind its drone, DRONES draws in under them, and one drone leaves along a flight arc;
the logo turns navy and fades as the paper fades into the hero film, which starts again from its first
frame. About four seconds, never past five, all CSS
(`src/components/home/Intro.tsx`; the head script in `src/lib/intro.ts` sets `data-intro` before the
first paint). Once per session (sessionStorage), never on another entry page, a reload, a visit from
another page of the site (a home tab opened from inside it), an address with a hash, or under reduced
motion. Any key, press, wheel, touch or scroll ends it at once (a text-fragment link scrolls the page, so
it ends at once too), and a press that ends it while the paper still covers the page never clicks or
hovers what was under it. It is aria-hidden with nothing focusable, and the page renders underneath as normal (never
hidden or inert), so it never delays the LCP. The header's and the footer's logos echo the build in miniature on
hover and keyboard focus, letter by letter (CSS, about 700ms, none under reduced motion).

Page entrances (28 October 2026): moving to another page of the site brings the new page in, a fade and an 8px
rise on `<main>` over about a quarter of a second, never past 300ms (`src/components/site/PageTransition.tsx`),
while the header holds still; a page reached at an anchor only fades, so the anchor lands where a hard load puts it. Never on the first page of a visit, an anchor or a new query, never under reduced
motion, and it never holds the navigation back (no View Transitions). Check 46 encodes it.

Header contrast: over the home film the bar is clear, in white, until the film has left it (the hero's foot
reaching the bar's foot), on its own scrim (`.bar-scrim`, which travels with the bar), with no blur; every other
page opens under the white bar, on a light ground or, on /company, on night. A bar link takes a ground on hover and keyboard focus (ink at 6% on the
white bar, a near-white chip with an ink label over the film). `npm run contrast -- <frame> [width] [height]`
proves the bar stays legible for as long as it is clear: at every scroll depth, over a real frame and against
pure white, which covers the hero's headline passing under it (the script reads the scrim's stops from
`globals.css`). Run it after touching the header, `.bar-scrim`, the hero's veil or the hero's height.

## Security (the owner's brief, 30 December 2026)

This repository is public. A weakness is told to the owner in chat, never written in a commit, a pull request, an issue or a doc.
No key, password or webhook address goes in it, or in a name that starts with `NEXT_PUBLIC_`. A page loads this site's own files
and nothing else (the content security policy in `next.config.ts`), and every page stays static. An enquiry has two ways in, the
route and the form's plain post, and one set of checks for both (`src/lib/enquiry-server.ts`): change them there. `/api/times` reads our calendar through the same address and answers with taken
times alone, never an event's title or guests. What a visitor
typed is never logged. `npm audit` stays at zero, each action is pinned to a commit, and the media script downloads only from the
hosts it lists. The media list travels in the pages' scripts, so it holds only what a page reads (`forPages` in that
script), never where a file came from or how it was made. Attack a local build, never the live site.

Legora and refresh.tech are references for quality and structure only. No Legora or ReFresh
code, text, imagery, icons, logos or assets enter this repository, and the site never loads
one. Where a ReFresh section rests on customers, logos, testimonials or certifications, Lienry
shows an honest stand-in (design facts, cited figures, links into its own pages).

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.
