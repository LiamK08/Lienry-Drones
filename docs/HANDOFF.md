# Handoff, 31 December 2026

Read this first in a new session, then `CLAUDE.md`. Update this file at the end of each session.

## Where things stand

- **31 December: door to door, and Book a demo** (the owner's brief; branch `claude/book-a-demo`). Three things changed together.
  - The service. We come to homes and apartment blocks with everything on one trailer. Every dock, tether, roof system and
    two-day re-scan left the site, its scenes, its words and its pictures, and the height we design for is 30 metres. `CLAUDE.md`
    opens with the new brief and check 49 now reads every page for the old words. Notes below about towers, docks and the two ways to clean
    are history. Addresses kept: /commercial is Apartment blocks. New anchors on /platform: `#trailer`, `#hose`, `#visits`.
  - Book a demo. One pill at the right end of the header leads to /demo: a drawn street, the calendar, what the call covers, questions.
  - The inbox. `integrations/google` holds a script for the owner's own Google account: a row in a sheet, an email, a calendar event with
    a Meet link, a confirmation to the visitor, and our busy times back to the site through `/api/times`. The owner still has to set it up and add
    `ENQUIRY_WEBHOOK_URL` in Vercel; until then every form says it could not send.
  - Open: some renders look up at the drone with its hose leaving the top of the picture (`co1-company`, `p1-tower`, `s2-tether`, `f1-tether`, `h0-hero-still` and
    the hero film). The founder's statement on /company had two lines changed to match the new service and needs the owner's yes.
- **30 December: the other three notes were reviewed.** The regulator's rooftop solar figure was read again on its own page. The ABS website was
  offline (due back on 4 January 2027), so the Census figure was checked against a search engine's copy of the ABS page and a second publisher. The
  costs note was tested against the calculator, and the clean's steps read against the home and platform pages. Only the dates changed.
- **29 December: the dust note was reviewed.** Its three figures were checked against the fact sheet and the two studies' abstracts, and its
  words against /solar; nothing in it changed but the reviewed date and the phone widths of the line that holds it.
- **25 December, last of all: one name for each solution page** (the owner). The Solutions menu listed four properties that led to two
  pages. It now lists "Apartments and offices" (/commercial), "Homes and rentals" (/homes-and-rentals) and "Solar", and the footer,
  the cards and the links use the same names. The addresses did not change. The By role list left the menu the same day: its links
  went to the same pages. The three pages are now large rows (`Rows` in `src/components/site/MenuPanel.tsx`), with no heading.
- **25 December: /solar has its own solar farm in the software window** (the owner's brief). The example solar farm plays the
  same six steps on the same engine (`src/components/three/farm`, `FarmWindow`), straight after the hero, where the wide still of the
  drone and "Designed for solar wherever it stands" stood; the house left /solar. The drone, its hose and water, the leaves and the
  daylight moved from the block's folder into the shared engine (`three/survey`: `craft`, `washer`, `light`, `daylight`, `patches`, `leaves`, `spray`).
- **25 December: the software window has two buildings** (the owner's brief; pull request 39). The example
  apartment block plays the same six steps on the same engine as the house (`src/components/three/block`, `BlockWindow`): on
  /commercial, and behind the House or Apartment block switch on /platform and /download. `CLAUDE.md` ("The software window") says what
  each step shows. After a change to either scene run `npm run software:stills -- http://localhost:3000` and
  `npm run check:window`, which holds the panels' figures to the scenes' own numbers.
  Open: the window washes a tower in upright strips, while the height tool and /platform's third chapter show two sideways
  passes a floor. The owner has yet to say which is right.
- **25 December: the house window stands with the homes** (the owner's brief). /homes-and-rentals has it straight after the wide
  picture, with words for homeowners; /commercial no longer shows a house (it has the apartment block).
- **24 December, last: the framed film is off the home page** (the owner). The dark card after the scan story, with its picture, its
  line and "Play the film", is gone, with `FilmFrame`, `FilmPlayer` and their words. The hero's own film stays as it was.
- **24 December, later: the software window is our own software over an example house** (the owner's brief). The coded tower in a mock
  desktop window, its solar twin, their recordings and the download buttons are gone. `CLAUDE.md` ("The software window") says
  what the six steps show; the code is `src/components/software`, `src/components/three/survey` (the shared engine) and `src/components/three/house`; the photo's source and
  credit are in `docs/MEDIA.md`. Our own team runs the software, so /download is a page about it ("The software behind every
  clean") with nothing to download. After any change to the scene run `npm run software:stills -- http://localhost:3000`.
  Notes below about `SoftwareWindow`, `record-software-view` and `three/solar` are history.
- **24 December: two ways to clean** (the owner: a tower keeps the dock on its roof; homes, rentals and solar become a service that
  comes to the property). `CLAUDE.md` opens with the two ways, and `docs/SITE-PLAN.md` says what each page tells. Branch
  `we-come-to-you`.
  - Homes: /homes-and-rentals is retold around a trailer. We bring the drone, the hose, the pump and spare batteries, fly the
    clean, pack up and send photos and a video. The landlord story is a clean request (`#request`), not an app. Its before and
    after pictures are drawn in code (`HouseScene`, `HouseWorld`).
  - Solar: the trailer too. The hero card, the hundred panels, the software window's 3D array (`three/trailer.ts`,
    `three/software/Trailer.tsx`, `hose.ts`), the home setting card and the closing panel show it; the drone lifts off beside it
    and lands beside it, and a clean is booked, once or on regular visits. `public/video/solar-view-*` were recorded again.
  - Towers: /commercial, /download, the software window's building and its recordings, the scan story and the height tool
    are as they were.
  - Shared pages: only the house parts changed (a reason, a bento panel, a setting card, the systems pair, the supplies, the
    questions, the notes, the fit check's second and seventh statements).
  - The kit has a trailer with a pump and a hose reel. Three stills of a dock at a house left the site, the manifest and the
    masters. Nothing was generated.
  - The tagline is "Clean exteriors. Nobody up a ladder." and the share image was made again.
  - The loops of /platform's three chapters, written on 23 December but never shipped, are in.
  - Check 49 is new: it keeps the two ways apart.
- On 20 October the owner asked for the site to follow refresh.tech's layout as closely as possible,
  in Lienry's own words, fonts, colours and media. That is built and live on `main` (`b929b3d` and
  after): the shell (pill buttons, dotted eyebrows, centred heads, the menus header and the near-black
  footer, PT Serif headings over Inter at the reference's sizes), home, /platform, /commercial, /homes-and-rentals, /solar, /company, /register-interest,
  /download, /privacy (centred legal header, sticky contents beside the policy) and the 404, plus two
  new pages, /fit-check and /calculator.
- Where a ReFresh section rests on things Lienry does not have (customer logos, testimonials, case
  studies, security certifications, articles), the page shows an honest stand-in: a strip of what it
  is designed for, three settings with design-intent and cited figures, link cards into Lienry's own
  pages, and safety-by-design tiles. Keep it that way.
- Second pass (20 October, PR #14): every inner page was measured against its reference page and
  rebuilt to it: the solutions template (/commercial, /homes-and-rentals, /solar: hero, word strip,
  one white features run, one paper band, the FAQ on white, the 1328x400 closing panel), /company
  (900px bubble hero, asymmetric story rows, funding inside the story band), /register-interest
  (enquirer tabs tied to the form's "I am a" radios), /fit-check (compact hero, one 684px column with
  a seven-segment bar, explainer and FAQ cards), /calculator (title hero, featured row, sidebar and
  card listing) and /privacy (legal tab strip, contents beside the policy). Shared: a 56px header
  that is a soft white veil at the top of inner pages, 20px phone margins, 42px pills whose label
  rolls up on hover, softer image corners, restyled FAQ rows.
- Third pass (20 October, PR #15): `check:layout` and `check:rules` were rewritten to this system and
  gate again (spec and probe data were in the session scratchpad; the scripts' header comments are now
  the spec). Retired: tone alternation, the 8px spacing scale (31a, 31b), headline length (25),
  paragraph lines (27) and the copy budget (28). New: check 44, refresh.tech and Legora never load and
  are never named. The honesty checks 11, 12, 22, 24 and 33 are unchanged. Site fixes the new checks
  found: sentence-case eyebrows on /download, three one-word last lines, the platform part tabs share
  one grid cell (switching no longer moves the page on phones) and the Drone part got a "See the
  surfaces" pill, the bleed AccentPanel keeps the 20px phone margin, /calculator's featured row sits
  80px under the lead below 1024, the 404 drops its 70svh floor from 768 to 1023, and the bubble hero
  stops popping in under reduced motion.
- Gates: typecheck, lint and build pass; `check:layout` passes on all 12 routes at 1440, 390, 1024 and
  768; `check:rules` (with motion) passes on all 12 routes at 1440 and 390; `check:a11y` passes on all
  12 routes; `perf:vitals` (three runs each) passes on all 11 pages.
- 21 October: at the owner's request the home hero shows only the headline and the support line,
  64px above the strip from 768 (80 on phones): its two pills and the film's pause control are gone.
  The owner chose to drop the pause control entirely, knowing WCAG 2.2.2 asks for one on a looping
  film; reduced motion and Save-Data still get the still poster instead of the film. The two word
  strips lost their pause buttons the same day, on the same call. Headings on phones now follow the
  reference: section titles 36px (h2, h2s, and an h2 set at the h1 step), card and row titles 30px.
  The header lost its Download and Register interest pills, in the bar and the phone menu, on the
  owner's call: Lienry Desktop stays in Resources, and every page still closes on its own call to act.
  The same day the owner retired every eyebrow (the dotted capitals label above a heading) across
  the site, header menu card included; check 10 now fails if one renders, and CLAUDE.md says so.
- Later on 21 October: the solution pages' feature rows run text, then picture, below 1024 (as on
  /platform): with the eyebrows gone the first picture had risen into the phone's first screen and
  become a slow lazy LCP image. The home "Built for the buildings you own." band is now short: a
  centred head and three compact link cards (icon, name, one line, round arrow) straight to
  /commercial, /homes-and-rentals and /solar, on the compact band padding; its figures are gone. The
  "What changes when the drone lives on site." cards draw each picture once at the open card's width
  (centred, `100cqw` of the row), so hover pans the picture out instead of zooming in; while one card
  is open the others' titles fade (`.why-row` / `.why-text` in globals.css).
- Also 21 October: the software window (`SoftwareWindow`, on /platform, /commercial and /download)
  was redesigned to read as real desktop software. A paper title bar with a breadcrumb, "Preview" and
  a "Demo data" tag; the layers as a segmented control with each layer's key; an Overview button; a
  status chip ("Washing North facade, Level 9, pass 2 of 2") and a compass over the model; the wash
  route's four zones with their own progress; an inspector with the clean's percentage, a canvas
  facade map (the north and east elevations and the roof glazing, one cell per planned panel:
  pending, one pass, washed, debris still on it) and the figures as rows; a timeline cut into the
  zones' spans. The scene reports what it draws (`control.cells`, `activity`, `spans`, `azimuth`), so
  every readout follows the model. The pure dimensions and debris moved to
  `src/components/three/software/dims.ts` (no three.js) so the window can draw the map without the
  WebGL chunk; `layout.ts` re-exports them. The layout follows the window's own width (container
  queries at 38rem and 56rem), and the recording mode renders the same rows at the same heights. The
  phone recordings in `public/video` were not re-recorded: the 3D model itself did not change.
  An independent review then fixed: the facade map is SVG (a canvas there read as the live model to
  check 21), counts follow the plan's progress even with the Wash layer hidden, the compass holds
  its overview heading until the scene draws, and a window 26 to 38rem wide (/commercial's half
  column from 1024 to 1309) gets a compact layout instead of the 1.5k px phone stack.
- /download on phones had a latent LCP race (it failed on `main` too, median 4.8 s): Chrome floors
  the video's painted rect but rounds the image's, so the recording's first frame could be one row
  larger than its poster image and take over as LCP. The recording now loads only after its poster
  has loaded, and sits 1px short at the top (`SoftwareWindow`, commented). Keep both.
- 22 October: the 3D building reads as a real glass tower (owner's request): dark reflective glass
  that varies pane to pane, with a lit ceiling and some part-drawn blinds behind it; dusty, hazy glass
  until the wash clears it (so washed panes are the dark ones, as on the facade map); dark spandrels,
  aluminium mullions and copings, metal parapet cladding, a grey roof membrane
  (`three/software/materials.ts`, `Structure.tsx`). The phone and reduced-motion recordings and both
  posters were re-recorded to match: `node scripts/record-software-view.mjs http://localhost:3000`
  (about 20 minutes in software GL; it captures the model on /download at a fixed view size, crops to
  1020x756 and 720x900 and writes the posters with mozjpeg 76; `--encode-only` re-encodes from
  `.next/cache/software-view-frames`). Re-record whenever the model's look changes.
- Also 22 October (owner's request): /solar has its own software window, a demo solar array instead
  of the building (`<SoftwareWindow model="solar" />`, the "Every row planned, washed and tracked"
  row). The window is generic over a model (`src/components/software/models.ts`: project, zones,
  cells, status lines, map, legend, recordings; `SCENES` in `three/SoftwareScene.tsx`: cameras,
  framing, sway, contact shadows, content). The array (`three/solar/`): four rows of 2 x 10 landscape
  modules tilted 20° north on galvanised posts, rafters and rails, a combiner box at each row end and
  the tether reel on a concrete pad in front. The module glass is drawn in a shader (half-cut cells,
  busbars, frame; the cell grid fades out when it is too small to draw cleanly) and carries its own
  soiling as a warm matte film, heaviest along the lower frame, that the wash clears to deep blue
  glass. The drone hovers about a metre over the line it washes, nearly level and facing the glass,
  with a fan of spray down onto it; upper line west to east, lower line back, then over the table to
  the next row; its tether lies in the aisle in front of the row. The scan sweeps west to east. The
  overview sways between two azimuths instead of circling (the backs of the panels say nothing), and
  its framing is fitted across the whole sway. The map is an SVG array map (rows A to D). Recordings:
  `node scripts/record-software-view.mjs http://localhost:3000 --model=solar` writes
  `public/video/solar-view-{wide,tall}` and posters (about 17 minutes; the recorder holds every window
  at /download's 1006px so a half-column window is not clipped). Check 13 expects the window on
  /solar too; checks 14 and 21 know each window's recordings (`SPEC.windowRecordings`), and CLAUDE.md
  says a model's window may bring its own (they are recordings of the coded model, not imagery).
- Also 22 October (owner's request): the /homes-and-rentals app demo is interactive. Nothing is
  ticked at first; the visitor chooses Driveway, Solar panels and/or Windows, starts the clean, and
  each chosen area washes in turn (about 2.5 s each, instant under reduced motion) while the picture
  beside it follows: the house before, each chosen area being washed, then the house after, with a
  caption chip (`AppPanel` `useCleanDemo`, `LandlordStory`). The row's media column is wider
  (`FeatureRows` `wideMedia`: 7 of 12 columns from 1280, 8 of 12 from 1024) and the picture shows on
  phones too, under the app. The windows picture is `p3-house`, so the materials row above it now
  shows `p4-rental` (check 14: no picture in two frames on a route in any state).
- 23 October (owner's request): /solar no longer names the desktop software (the software row says
  "the software" and links to /platform#software; the array's window title reads "Lienry"). The
  interval row and its picture are gone; its words joined the row above ("Rooftop arrays and solar
  farm rows, on your interval"). Less white space: solution feature rows 80 apart (64 on phones) with
  96 under the last, the solution pages' FAQ 64 above and 80 below (48 on phones), and a condensed
  footer (pictures at 80%, smaller logo and gaps). /solar went from 6,382 to 5,399px at 1440.
- Gates on 22 October: typecheck, lint and build pass; `check:layout` (1440, 390, 1024 and 768),
  `check:rules` (with motion on /solar and /homes-and-rentals, without on the rest), `check:a11y` and
  `perf:vitals` pass on /solar, /homes-and-rentals, /commercial, /download and /platform.
- The owner said the imagery is not good enough yet and will be redone in Higgsfield later. Until
  they say so, keep the current stills and film in the new layouts.
- 26 October (owner's request: "go through the first page of refresh and replicate it, leave the first
  part"): the home page below the hero and strip was compared section by section with refresh.tech's
  current home (a seven-agent audit at 1440 and 390, every state) and rebuilt to its features, in
  Lienry's words and media. The hero and the strip are untouched. Eyebrows, header pills and the hero's
  pills stay out (owner's earlier calls).
  - Fit check (`FitCheck`, card layout): a live score out of 100 from the first answer (the three
    building questions weigh 20, the four about the clean 10; Partly counts half; a No on a building
    question holds the score and verdict under 40, a Partly there under 75), a three-zone bar
    (Worth a conversation / A likely fit / A strong fit, split at 40 and 75), answer pills in their own
    tones (Yes tint, Partly debris amber, No a soft red: new `fit-*` tokens), up to three points it
    raises (the Nos first) as short phrases, a callout before the first answer, a panel that holds one
    height, "Start again", and "Send me my result": name and email in the panel, posted with the score
    and answers to /api/enquiry (`source: "fit-check"`). On phones the result comes first and a strip
    (`data-fit-strip`) sticks to the bottom of the screen with the score while it is off screen; check
    21 and CLAUDE.md allow it. The band washes from tint to white. /fit-check's column shares the
    score, bar and points. Nothing counts up (check 21).
  - Reason cards (`ExpandCards`): the open card shows a coded demo panel above its title
    (`DemoPanels.tsx`, demo data, no film), on a near-black left side; from 1200 (not 1024) they are the
    expanding row (still 700ms, the owner's half-speed call; about 4.7 times). Below 1200 a carousel inside the rail (one up, two from
    768) with round previous and next buttons around pager dots (`ui/Pager.tsx`), and a play button on
    each card that opens its panel inside the card.
  - Step stage (`StepTimer`): each step has a coded demo panel that follows the software's one demo
    building (`src/content/software.ts`) on the window's own `FacadeMap`: scanned floor by floor,
    planned zone by zone, washed along the route, re-scanned with the debris shaded, on record. From
    1024 the stage is 483px tall and the picture fades (a mask) into the night stage where the panel
    stands; below 1024 the panel sits under the picture. Finished steps' rules stay full; on phones the
    five tabs share one row, one word each. The reference's camera push-in was left out: check 21 reads
    a zooming panel as an element moving with the scroll.
  - Settings band (`SystemCards`): back to the full honest story cards (icon and name, meta, the
    statement, the part that does the work, three figures, note, a whole-card link) under a pill to
    /platform, a two-up track with the pager from 768 to 1199. This reverses the 21 October "less"
    call under the new brief. The figures are now `.numeral`, so check 11 reads them: commercial.ts
    `designFacts` holds the design-intent ones and their note; the solar ones are cited, each with its
    source link, beside the cited note.
  - Explore: twelve honest link cards (pages and anchors that exist), what each page is in place of
    the reference's dates, two tags under every title, sentence-case filters. "All" shows six (one of
    each kind at least: `explore.all`), lead plus two below 1200; a filter shows an even grid (four at
    most on a phone). The filter is kept in `?explore=` (pushState, Back works). Each picture appears
    nowhere else on the home page (check 14) and no open pod sits beside a closed one.
  - FAQ card: "Book a call" (`BookingCard`): the call's facts, a calendar of the coming five weeks
    (weekdays from tomorrow to four weeks out, in Sydney: `src/lib/booking.ts`), six Sydney times with
    the visitor's own reading under each where their clock differs (with their day when it falls on
    another: a Tuesday morning in Sydney reads "Mon" in London and the Americas), then a short form
    (name, email, I am a, organisation, video or phone, phone number, "What should we cover?") with the
    time over it. What is typed survives "Change". The request travels structured (`preferredDate`,
    `preferredSlot`, `timeZone`, `callBy`, `source: "booking"`); the route refuses a day that has closed
    (422, "That day is no longer open"), and the card goes back to the calendar with that line focused.
    Nothing is booked until a person confirms it by email. "Register interest instead" skips the time.
    The card holds one height from 1200 (the steps share one grid cell).
  - FAQ rows: richer answers (an opening line, labelled points, a closing line) for surfaces, height,
    safety, the app and the pilot; the answer's height animates open where the browser can
    (`::details-content`, off under reduced motion); the plus turns to a cross. Cost is unchanged.
  - Safety panel: side by side from 1200, edge to edge below; equal tile rows; the pill turns white on
    hover (`Button invert`).
  - Footer: an "Ask AI about Lienry" row (ChatGPT, Claude, Perplexity, Google AI Mode, Grok), text
    pills only, each opening the assistant with a question about Lienry filled in. Gemini has no
    prefill, so Google AI Mode stands in.
  - Not replicated: refresh's films in the cards and the stage (no new media without the owner; coded
    panels stand in), its customer logos, quotes and results, certification badges, Intercom chat and
    the third-party booking embed. Left with the first part (header and menus, untouched): the header
    going clear over the hero, feature cards in the menus, the burger's morph, smooth scrolling.
  - A three-lens review (correctness, accessibility, honesty and consistency) with each finding
    verified was run on the whole change and its confirmed findings fixed (hydration-safe reduced
    motion, the verdict judged only on what is answered, focus kept through the send and booking steps,
    the phone strip never covering focus, one live line per panel). A second review of the later
    commits, before deploy, found the booking card's missing visitor day, the refused day kept
    selected, phone details lost on "Change", the message box's silent length error and the fit check's
    uncapped score; all fixed and re-checked in the browser in three zones.
  - Gates on 26 October: typecheck, lint and build pass; `check:layout` passes on all 12 routes at
    1440, 390, 1024 and 768; `check:rules` (with motion) on all 12 routes; `check:a11y` on all 12
    routes; `npm run contrast` at 1440 and 390 (film frames and the white bound); `perf:vitals`
    (three runs each) on all 11 pages. After the pre-deploy fixes, layout, rules, a11y and perf pass
    again on /, /fit-check and /register-interest. PR screenshots: `docs/screenshots/refresh-home/`.
- 28 October (owner's request: an opening animation like breakerindustries.com's, then into the hero film
  playing, only when people first arrive, not when they are already within the site): a first-visit
  intro on home (`src/components/home/Intro.tsx` and `Intro.module.css`, all CSS; the head script in
  `src/lib/intro.ts`; CLAUDE.md "Intro"). On the paper with fine corner ticks, three drones fly in from
  some 2000px out on faint guide curves, each traces one block of the mark in the accent while it
  fills, the right-hand one leaving along the flight arc; the mark turns ink and fades as the paper
  fades into the film, which starts again from its first frame (introReveal). About 4.2s.
  - When: the head script sets `data-intro="play"` on <html> before the first paint only when a browser
    session starts on / (sessionStorage `lienry:intro-seen`), the referrer is not this site, there is no
    hash and motion is allowed. Any key, press, wheel, touch or scroll ends it; a press or tap before
    the reveal has its click and its emulated hover swallowed (a tablet tap never opens a header menu);
    from the reveal the overlay lets presses through. A 6s cap starts once the tab is visible.
  - The page renders underneath as normal, so LCP is unchanged (the hero's support line, painted under
    the overlay): home 1.9s median with the intro, CLS 0.065. TBT on home rose (0.6-0.75s before, 0.87-1.24s
    since: some of the intro's animation runs on the main thread); it is not gated.
  - Checks: `check:layout`, `check:rules`, the screenshot scripts (`screenshots.mjs`, `shots-set.mjs`)
    and `perf:motion`/`perf-scroll` seed the seen key (pages as an in-session visitor sees them);
    `perf:vitals` and `check:a11y` load home as a first visit; new check 45 in `check:rules` proves the
    intro's rules in fresh sessions (plays, aria-hidden, nothing focusable, the hero under it, ends by
    itself within 5s, Tab/tap/wheel end it, a tap never clicks the header control under it while the
    same tap after does, never on a reload, a same-site referrer, /platform first, a hash or reduced
    motion). `perf:vitals` notes when the intro was up.
  - Not done: Breaker's typed headline after the reveal (the hero's own headline stays as it is). A
    text-fragment link (`/#:~:text=`) starts the intro and its scroll ends it; headless Chromium does not
    scroll to text fragments, so this is untested here.
  - Gates on 28 October: typecheck, lint and build pass; `check:layout` all 12 routes at 1440, 1024, 768
    and 390; `check:rules` all 12 routes (check 45 included); `check:a11y` all 12 routes; `perf:vitals`
    all 11 pages; then rules, a11y and perf again on / with the final build. PR frames:
    `docs/screenshots/intro/`.
- 28 October, later (owner's request: "change the colour scheme… a professional palette that matches the
  idea… make it look far more professional… also adding cool features like the one we just added"; the
  owner picked the recommended palette and asked for it pushed to main when done):
  - **Glass and sky palette** (CLAUDE.md "Colour"): cool slate neutrals on a white ground, a cool mist
    paper band, a pale glass-blue tint, the glass blue `#1f5d8c` as the one accent (its light step
    `--color-accent-on-night` fills buttons on dark bands), deep slate night `#111a22` for every dark
    band, the strip and the footer. Every literal colour (scrims, shadows, SVG and 3D map colours, the
    icon, the manifest, og.png) was moved onto the palette; the 3D scene's materials and ground were
    cooled and the software window's recordings re-recorded from the model (`record-software-view`).
  - **Polish** (two audits of every page, then five builders, each in its own files): one button system
    (md page calls to action, lg form submits, sm app UI; secondary pills carry an accent arrow badge;
    `glass` is a solid white pill), round icon buttons, the header logo and the footer on the rail,
    Inter menus with one tile tone, a scrim under the phone sheet (it closes on any page change);
    running text at lead 18/1.55, body 16/1.6, small 14/1.5, h2 tracking -0.03em; every band on the one
    rail; the italic accent only in each page's h1; no full stops on section heads. Home: the fit check as
    one card with "0 of 7 answered", the booking card without its header slab, Explore's pill filters with
    columns chosen by count, the systems cards' pill no longer overlapping, a lighter strip. Inner pages:
    /company's story as one grid (half its old height), /calculator as one band with a summary panel
    and an empty state, /register-interest's tabs as one scrolling row, /privacy on the grid with its
    contents sticky beside the text and lettered lists, /download with Register interest as its primary
    action and a status line (no disabled pill), /platform's close at the section step, one FAQ
    treatment, the AccentPanel with a solid white pill and one static glow, /fit-check with the home
    card. `FaqCards` and `ProductClose` are gone.
  - **Features:** a gliding selection indicator (`src/components/home/useIndicator.ts`) on Explore's
    filters, /platform's part tabs and /register-interest's tabs (the step stage's tabs glide in CSS);
    "wash the facade yourself" on the home step stage's Clean step (`WashMap.tsx`: drag across a floor,
    tap a floor, or the arrow keys on the map, a role=slider; every floor takes two passes, as the
    software's own model does; once the visitor washes, the stage holds on step 03 until they finish,
    pick a step or scroll away; keyboard focus on the map pauses the drone's own run; Demo data kept);
    page entrances (`PageTransition.tsx`: the new page fades and rises 8px over 220ms after a move
    inside the site, never on a first page or under reduced motion; CLAUDE.md "Page entrances", check
    46; a page reached at an anchor only fades, so the anchor lands where a hard load puts it); the logo
    mark builds on hover and focus in the header and footer, like the intro.
  - **Checks:** check 46 (page entrances) in `check:rules`; `npm run contrast` now models the current
    header (rail logo, centred menus or the burger, the 30% veil and 56px scrim); /company's hero is now
    the pale tint, so the home film is the one hero the bar is clear over; the pager's dots sit 4px apart
    so a focus ring clears the active pill; the rules sweep now opens every Explore filter too.
  - **Review:** six lenses (React correctness, accessibility, rules and honesty, copy, performance, layout)
    over everything since the last deploy, each finding checked by an independent verifier: 33 confirmed,
    all fixed and proved before and after (among them: a phone scroll that started on the wash map froze
    the demo, "Wash again" was overridden by the move-on, /company's header painted blue before
    hydration, Back with the phone menu open left the page un-inert, anchors after a page entrance landed
    8px under the bar, the debris tones and the 3D drone and dock finishes were still warm; the window's
    recordings were re-recorded from the cooled model). A second review of the fixes found nine more
    (among them: a pass over a finished map cancelled the move-on, a wobbly phone scroll still took over
    the map, /platform's same-page part links left the wrong tab, check 46 did not cover the anchor
    case); all fixed and proved, and check 46 was shown to fail on an injected regression.
  - Gates on 28 October: typecheck, lint and build pass; `check:layout` all 12 routes at 1440, 1024, 768
    and 390 (the three known warnings); `check:rules` with motion all 12 routes (14, 45 and 46 included);
    `check:a11y` all 12 routes; `npm run contrast` on four film frames at 1440 and 390; `perf:vitals`
    alone, three runs each, all 11 pages (median LCP 1.87s home, 2.42s /platform and /download, the
    rest 1.9-2.0s; CLS at most 0.065). TBT on home is 1.4s (not gated; the intro and the 3D window).
    PR frames: `docs/screenshots/glass-and-sky/`.
- 30 October (owner's request: refresh.tech's new menu icons, "lets fix our to match the new vibrance of
  theres but of course relevant to our website"): every link in the header's panels and the phone menu now
  has a night tile (40px, 36px on phones) with a solid two-part glyph in white and the water blue
  (`src/components/site/MenuTile.tsx`, glyphs in `menuGlyphs.ts`, 24-unit grid, evenodd). The style follows
  refresh's new tiles (dark tile, chunky solid glyph, the accent carrying the main shape; about 62% of each
  glyph is water, against refresh's 66%); every glyph is Lienry's own and none is traced from theirs. Two
  designers drew a set each, two judges picked per glyph, a review then found the accent too small and four
  glyphs misread (dock, tether, solar, key), and a redraw fixed both. `MenuLink.icon` is typed to the glyph
  names, so a wrong name fails typecheck; the line icons (`blocks/Icon.tsx`) stay for the pages' cards and
  strips. PR frames: `docs/screenshots/menu-icons/`. Gates: typecheck, lint, build; `check:layout`, `check:rules`
  (motion) and `check:a11y` on all 12 routes; `perf:vitals` alone on all 11 pages (/platform the closest, 2.47s).
- 6 November (owner's request: review refresh.tech's new changes and Lienry's site, then "make the professional
  changes"): the review is `docs/reviews/2026-11-06-refresh-and-lienry.md`; five builders made its chosen
  changes in parallel worktrees, each owning its own files. Shared: the compact accent close (about 1000px, a
  white pill and a white text link on the `.on-accent` surface), the FAQ split (heading in its own sticky
  column from 1024, serif questions on hairline rows), and the footer as a night sheet with 20px top corners
  (a 20px `data-foot-ground` strip takes the last band's colour so the corners never notch). Home: the how
  stage framed as one instrument with its tabs under it, Explore as one even grid of card links (`ButtonFace`
  pills, the kind on the right), outline pills on the system cards, the booking card shorter on phones.
  Menus: each panel has a feature card (Platform accent with a Demo-data facade map, Solutions tint with the
  fit check's opening state), a dim scrim under an open desktop panel (no blur: it halved the film's frame
  rate), and the phone menu as 56px rows. Tools: `ToolHero` for /fit-check and /calculator, the raised fit
  check card with its result inset, a progress head on /fit-check, tool FAQs and closes, and an "In short"
  aside on /privacy. Product: `ProductHero` puts the software window in /platform's and /download's first
  screen; `PanelPair` (what it needs, how it is kept safe) replaces the platform statement band. Company: the
  story as one tint panel with `PictureFan` and `PlanTimeline` (five stages, no dates or amounts), and the
  round as three facts. Solution pages: every feature row is its own tint or white band with a coded
  Demo-data `RowPanel` card over its picture (this supersedes the 20 October "one white features run"),
  heroes and closes with a second path to the fit check, and safety and figures as night panels.
  - Integration and review: the five builds merged cleanly; three review rounds (5 lenses, then 2, then 2,
    each finding verified by a skeptic) confirmed 16, 8 and 5 small defects, all fixed, and a fourth round
    found one (dev only), fixed. The one deep fix: the software window's drei `Environment` was rebuilt on
    every render of the window (its children were inline JSX), six cube passes per readout tick; it is now
    one constant element, the scene is memoised, stays mounted once started (drawing nothing off screen,
    the canvas re-measuring on resize only), and plays only while a fifth of its view shows. That was what
    starved the page under the checks' software WebGL (the intermittent /platform tab failure in check 34).
  - The window's posters are WebP (`-poster.webp`, the JPEG kept as fallback; the recorder writes both and
    check 14 accepts both); the phone poster of a first-screen window is preloaded from the head and decoded
    at once. /platform's phone LCP went from about 2.5s to 2.3s.
  - A link to an FAQ row opens it (`FaqHashOpen`: a pre-paint script on a full load, a hashchange and click
    listener after). Two-sentence headlines keep both stops; one-sentence closes and FAQ heads drop theirs.
  - Gates on 6 November: typecheck, lint and build pass; `check:layout` all 12 routes at 1440, 1024, 768
    and 390 (two warnings, /register-interest's unmarked form columns, as before); `check:rules` with
    motion all 12 routes; `check:a11y` all 12 routes (warnings: the header and footer target sizes, as
    before); `npm run contrast` at 1440 and 390 (6.53:1 at worst); `perf:vitals` alone on all 11 pages,
    mobile median LCP 1.93-2.01s, /download 2.28s and /platform 2.35s (the window's poster), CLS at
    most 0.065. PR frames: `docs/screenshots/refresh-nov/`.
- 7 November (the owner, on the review's seven decisions: "go with your recommendations"; the answers are
  under "The 6 November review's decisions" below). Built: content on a 1200px rail (`--container-grid`
  75rem) with the header bar and the home reasons row on the 1392px wide rail (`--container-wide`,
  `data-rail="wide"`; check 32 measures that row against the wide rail, from the tokens); the footer follows
  the content rail; image `sizes` recomputed; the solutions chapters back on all 12 columns; the product
  window full-rail from 1280; the reasons row five across from 1400 (its titles clipped below that), the
  carousel under it. Italic payoffs on 12 of the 46 section heads that can carry one (check 9: only in the
  heading that labels its band): the accent on light bands, the pale glass blue on night panels, white on
  the accent close. /privacy's legal-adviser draft note is off the page. CLAUDE.md's Layout and Type say so.
  - Gates on 7 November: typecheck, lint and build; `check:layout` all 12 routes at 1440, 1024, 768 and 390
    (three warnings: /company's story head at 1024, the italic saving it a line, and /register-interest's
    form columns as before); `check:rules` with motion all 12; `check:a11y` all 12; `npm run contrast` 6.53:1
    at worst; `perf:vitals` alone on all 11 pages (mobile LCP 1.88-2.02s, /platform 2.29s, /download 2.31s,
    CLS at most 0.065); a three-lens review (3 small findings, fixed). PR frames:
    `docs/screenshots/owner-decisions/`.
- 9 and 10 November (the owner: "create the super realistic drone cleaning video using my blender model and
  then upload that to the website ... use refreshs realisticness as a benchamark"). The home hero film is now
  a Blender render of our own 3D model of the drone (a Blender 4.2 file the owner
  uploaded) washing an office window from outside, over Poly Haven's CC0 "Joburg Central Sunset" city, in
  8 s and three shots (wide, close-up on the strike, medium). The scene, grade and render scripts are in
  `scripts/media/hero-film/` (the .blend stays out of this public repository); the graded masters are
  committed in `scripts/media/masters` as `repo:` sources, which `fetch.mjs` copies and encodes like any
  other asset. docs/MEDIA.md, "Home hero film", has the parts, licences, settings and how to render again.
  - Rendered here on four CPU cores, Cycles at adaptive 48 samples (the close-up 24 at a tighter
    threshold), OIDN, motion blur and depth of field; the container restarted twice during the landscape
    render and the render carried on from the frames on disk (`render_final.sh` keeps them).
  - Interim: the landscape cut (`h1-hero-film`, poster `h2-hero-frame`) went live first, on phones too
    (cropped). The portrait cut (`h3-hero-film-tall`, `h4-hero-frame-tall`, 608x1080) was still
    rendering; when it is done, `finish_final.sh portrait` writes its masters, and
    `git checkout 434888c -- scripts/media/manifest.json CLAUDE.md docs/MEDIA.md scripts/perf-vitals.mjs`
    restores the entries and wording that name it, then the same gates and a deploy.
  - Check 14 now judges `scripts/media/masters` against the commit (each `repo:` source committed as it
    stands) and judges "every manifest id is placed" only from a run on both sides of 768.
  - Gates on 10 November: typecheck, lint and build; `check:layout` all 12 routes at 1440 and 390 (one warning, as before); `check:rules` with motion all 12 routes (check 14 sees h1 and h2 placed); `check:a11y` all 12 routes; `npm run contrast` over the poster and the brightest frames under the bar at 1440 and 390 (6.53:1 at worst); `perf:vitals` (the render paused while it ran): home's mobile median LCP 1.91s, CLS 0.065, the rest of the pages 1.91-1.99s with /download 2.29s and /platform 2.35s (the window's poster), CLS at most 0.065 on all 11 pages. A three-lens review of the interim change confirmed one finding (the render time in docs/MEDIA.md), fixed. PR frames: `docs/screenshots/hero-film/` (the hero at 1, 3, 4.6 and 7.3 s).
- 10 November, later (the owner: "I want the video to be 15 seconds long now. continue to the same quality"). The hero film is now 15 s (360 frames, `h1-hero-film-v3-1280x720.mp4`): the 8 s film's 192 frames unchanged, then lane 2 (it climbs to the top of the next lane, the valve opens beside the washed lane, it washes down) in three more shots at the same settings. `glass.py` keeps lane 1 timed on `LOOP` (192) and runs to `END` (360); the simulation is causal, so nothing new moves before frame 195. `fetch.mjs` takes a per-asset `budgetMB` and `webmCrf` (recorded in the index as `encode`), and h1 carries `budgetMB: 8` so the longer film keeps its bitrate. The poster is unchanged (frame 1).
  - The portrait cut is still to come: its first 192 frames were paused for the landscape extension, then `render_final.sh portrait` (it keeps the frames already on disk) and `finish_final.sh portrait`, then the h3/h4 entries restored at 15 s (from 434888c, merged with this change, not checked out over it).
  - Gates: typecheck, lint and build; `check:layout` all 12 routes at 1440 and 390 (one warning, as before); `check:rules` with motion all 12 routes (check 14 sees h1 and h2 placed); `check:a11y` all 12 routes; `npm run contrast` over frames 193, 234 and 300 at 1440 and 390 (6.53:1 at worst, as before); `perf:vitals` alone on all 11 pages (home's mobile median LCP 1.95s, CLS 0.065; the rest 1.91-2.04s, /download 2.28s, /platform 2.30s); a three-lens review (two doc findings and render_final.sh ignoring its pass argument, fixed). PR frames: `docs/screenshots/hero-film/` (t9, t10_5, t13 and t14_8 added).
- 16 and 17 November (the owner: refresh.tech had changed, do the same for Lienry). First refresh update:
  `docs/reviews/2026-11-16-refresh-update.md`. The owner's own logo went in the same week (`docs/brand`,
  `public/brand`). Live.
- 9 to 11 December (the owner asked again). Second refresh update: `docs/reviews/2026-12-09-refresh-update.md`,
  PR #33, live since 11 December (`8c5a9b6`): coded product screens that play short stories, outcome chapters on
  /platform, the fuller fit check, /notes with four explainers, and the checks that read claims, Demo data tags
  and notes figures as a visitor sees them (11, 13, 47).
- 23 December (the owner: go through refresh.tech's new version and make ours "look insane", with our own
  information). Third refresh update: `docs/reviews/2026-12-23-refresh-update.md`, PR #34, branch
  `claude/nifty-wozniak-ini85h`. The home steps became one pinned 3D scan of a building; every page gained a
  scene of its own (the map is under Building blocks); one drawing kit, three grounds and a glass plate run
  through all of it; the closing panel is a wall of glass the drone washes. No new media: everything new is drawn
  in code. Built from the old sections' anchors, so every link still lands.
  - A last review of every page, width and state confirmed 46 findings, all fixed. The first accessibility run on the new
    sections found 23 more (focus rings, a list that held its own pager, a faint time, muted text over the pane field), all fixed.
  - Check 48 is new (`check:layout`: a band's words stay in it). Check 21 looks at a drawing that moved a second time (back,
    then down again), as many of this round's drawings run on a clock of their own. `SPEC.demos` may count a route's
    coded screens on phones by a number of its own (`phone`).
  - Under reduced motion `globals.css` drops every animation's delay too, so nothing arrives late.
  - Gates on the final build: typecheck, lint and build pass; `check:layout`, `check:rules` (in full, with motion) and
    `check:a11y` pass on all 17 routes at 1440 and 390; `perf:vitals` passes on 16 pages (median largest paint 1.9 to 2.1 s on a
    slow phone, nothing shifts); the header over the film passes `npm run contrast` on five of its frames.
    Pictures: every page in `docs/screenshots`, the scan story in `home-scan-story.jpg`, the best scenes in `highlights-*.jpg`.
  - Left for later: the "count the climbs" tool, a second 3D stage on /platform, a two-tone treatment of the renders (the
    owner should see a sample first), relighting the darker stills. `p4-rental` and `p1-tower` are soft on dense screens.

## How the owner works

- They want results fast. Prefer to build, check, commit and push over long plans or multi-agent
  workflows: earlier sessions lost work to restarts mid-workflow.
- Deploy it yourself, always (the owner's call, 23 October): once the checks pass, push the branch,
  then run `git push origin <branch>:main` as a separate command. A combined command was refused once.
  The owner will also edit the site in VS Code on their own computer, so `git pull` before starting
  and expect commits on `main` that did not come from a Claude session.
- Keep the replies short. End with what changed and what you need from them.

## Running the site and the checks in a fresh container

```sh
npm ci
NODE_USE_ENV_PROXY=1 npm run media:fetch   # public/media is gitignored; this encodes all 25 assets
git checkout -- public/media/index.json    # fetch rewrites it; never commit that change
npm run typecheck && npm run lint
NODE_USE_ENV_PROXY=1 npm run build         # prebuild runs the fetch again with --soft
nohup npx next start -p 3000 > "$SCRATCH/next.log" 2>&1 &
node scripts/check-layout.mjs http://localhost:3000 [routes]
node scripts/check-rules.mjs  http://localhost:3000 [routes] [--no-motion]
node scripts/check-a11y.mjs   http://localhost:3000 [routes]
NODE_USE_ENV_PROXY=1 node scripts/perf-vitals.mjs http://localhost:3000 [routes] --runs 3
```

- **Restarting the server:** never run `pkill -f "next start"`, because it matches and kills your
  own shell. Find the `next-server` pid with `ps -eo pid,args | grep next-server` and kill that.
- **Run order:** run `perf-vitals` alone. Run `check-a11y` alone, or with at most one other check:
  under heavy load it times out mid-transition on the home carousel and step tabs.
- **Rules check [14]:** it fails while anything in `public/video` is uncommitted, and on any file
  added there on the branch except a software window's own recordings (`SPEC.windowRecordings`). An
  asset the site keeps but does not show is listed in `SPEC.unplaced` in `scripts/check-rules.mjs` with its
  reason, and check 14 fails if it is placed again while still listed. The list is empty since 30 December 2026.
- **Run time:** a full `check:rules` run with motion takes about 25 minutes; iterate with `--no-motion`
  and a few routes. Both checks take `--inject <file.js>`, an init script added to every page, to break a
  rule on purpose and prove the check fails on it.
- **Proxy:** Chromium does not trust the proxy CA. The scripts route requests through Playwright
  (`scripts/media/lib.mjs` `routed()`), and Node needs `NODE_USE_ENV_PROXY=1`.

## Rules that are easy to break

- **Honesty:** no customers, logos, testimonials, results, prices, savings, certifications or
  approvals. "approval" appears only in the FAQ's "We do not claim any approvals" (and the Honest by
  default rule in `companyPage.values.items`; keep that path, check 11 reads it). Figures are design
  intent (say so) or cited from `src/content/stats.ts` with their source links.
- **Original words:** take layout and interaction patterns from refresh.tech, never its text,
  headings, code, imagery, icons or logo. Write every line fresh for Lienry.
- **Fonts:** PT Serif and Inter (OFL), cut to what the site draws by `scripts/fonts.py` and declared in
  `globals.css` (`src/fonts/README.md`). Three files are asked for from the head, after the styles and the first
  picture (`FontPreloads`); asked for before them they cost a phone half a second.
- **Page weight (23 December 2026):** a phone's largest paint has 2.5 s, and three habits keep it there.
  A large drawing is a client component with plain props, so it is sent once (a server component's markup goes out
  twice, in the page and in its data). The page's first picture is `priority`, which asks for it from the head
  (`PreloadStill`), and a solution hero's still brings its own crop for phones (`variants.phone` in the media
  manifest). The 404's washed wall loads on demand (`LazyWall`), because the 404 is in every page's data.
- **Font swap:** a heading can wrap one line differently in the fallback font at phone widths. Give
  each hero its `mobileLines` (the larger of the two wraps from 360 to 412) or the page shifts.
- **Motion:** like the reference, sections do not fade in as they scroll; `Reveal` only animates with
  `animate` (the questions' heading). The home step timer runs 6 s a step; the reason cards widen over
  700 ms (the owner asked for half the reference's speed).
- **Logo strip:** the home strip shows what the system is designed for, set as marks. Never put real
  companies' logos there or anywhere as customers, partners or backers.
- **Transitions:** use `transition-[background-color,border-color,color]`, not `transition-colors`,
  on anything focusable: the latter animates the outline colour and the focus ring fails contrast.
- **Tailwind token collisions:** the theme defines `--container-grid`, so `inline-grid` compiles to
  `inline-size: 1392px`, not a display. Write `[display:inline-grid]`.
- **Hydration and LCP:** never put visible text under a Suspense fallback that is swapped after
  hydration (useSearchParams): the swap repaints it late and LCP jumps (/register-interest hit 4.8 s).
  Read the URL in a small child under Suspense and keep the visible tree outside it.
- **Media:** no new or replacement imagery without the owner's say. `docs/MEDIA.md` says
  where each still is shown.
- **Next.js 16:** read `node_modules/next/dist/docs` before touching framework APIs.

## Building blocks

What each file does is in its own comment; this is the map (23 December 2026).

- **Shared** (`src/components/ui`, `src/components/drawings`): `Band`, `Container`, `SectionHead`/`Headline`,
  `Button`, `IconButton`, `Pager`, `Picture`, `PaneField` (the drifting grid of panes), `DemoTag`, `RevealGate` (starts a
  scene once when it is on screen), `RevealList`, `ui/Wordmark`. `drawings/kit.tsx` is the one kit for every line
  drawing (`Drone`, `Dock`, `Trailer`, `Facade`, `House`, `Tap`, `SolarTable`, `hosePath`, `hoseAt`, `nozzleAt`), on light, night
  and accent grounds. `GlassScene` lays a coded card on a plate of glass over a still.
- **Page blocks** (`src/components/blocks`): `ProductHero` (/platform, /download: centred head, then the software window
  in a glass frame), `SplitHero` with `HeroDemoCard` and `HeroStory` (the solution pages), `WideStill` (the picture under it),
  `ToolHero` (/fit-check, /calculator), `BubbleHero` (/company), `FeatureRows` with `RowPanel` (a coded card per
  row, alive through `RowLife`), `PartsHub` (/platform's six parts), `OutcomeChapters` with `ChapterScenes`, `SystemsBand`,
  `PanelPair` with `SupplyOrbit`, `SafetyBlock` with `SafetyScenes`, `OnwardCards` (Keep exploring, on home's `ExploreTile`),
  `FaqCentered` and `FaqRows`, `AccentPanel` with `GlassWall` and `WashRun` (the closing ask), `FitCheck` with
  `fitcheck/` (the console, its drawing and its score model) and `fitguide/` (the rows under it), `Icon`, `holdLines`.
- **Home** (`src/components/home`): `Intro`, `Hero`, `Strip`, `ScanStory` (the pinned scene, its 3D in `three/scan`),
  `ExpandCards` with `CardStories` (the five reasons), `PlatformBento` with `PanelTexture`, `FactRow`, `WhyFit`,
  `SystemCards` with `SettingDrawings`, `Explore`, `SafetyPanel` with `SafetySheet`, `FaqForm`, `Finale`. `DroneGlyph`
  is the intro's quadcopter.
- **Solution pages' own scenes** (`src/components/solutions`): `HeightTower` (/commercial), `PanelArray` (/solar),
  `RequestStory` (/homes-and-rentals).
- **Company** (`src/components/company`), **notes** (`src/components/notes`), **the software page** (`src/components/download`), the **software window** (`src/components/software`, `three/house`),
  **calculator** (`src/components/sections/cost`), **enquiry** (`src/components/forms`).
- **Unused since before this round** (nothing reaches them; delete or reuse): `blocks/CenterHero`, `company/FounderList`,
  `sections/{CardGrid,ClosingSection,FeatureRow,HeroFilmFrame,PageHero,StepCards}`, `ui/{FactList,HoverClip,MediaCard,SnapTrack}`, `ui/useCountUp`, `content/pages`.
- **Copy:** one module per route in `src/content`; `software.ts` holds the demo data every coded screen reads, `stats.ts`
  the only statistics. Menus and footer links are in `src/lib/site.ts`.
- **Tokens** (`src/app/globals.css`): colours, type steps, radii and shadows; the grounds `ground-wash`, `ground-deep` and
  `ground-glass`; Band tones `plaster` (white), `paper`, `tint`, `ink`, `night`. `text-card` is a type step and a colour's
  name in Tailwind's eyes: write card titles as `text-[length:var(--text-card)]`.

## Waiting on the owner

1. The water and power we need at a house or an array, and what the real trailer looks like (the drawings show a plain one).
2. Can `co1-company` and `s5-software` be regenerated to the overcast look?
3. A contact email for /privacy, if one should be published. Until then the policy sends people to the
   enquiry form (the owner's call, 7 November: no address is invented). The policy should still be read by
   a legal adviser before launch; that note is off the live page and lives here.
4. The software window's three aerial photos (the house's, the apartment block's and the solar farm's): some 2018 sheets of the same department name a no-derivatives licence, where its
   terms today name plain attribution. A short email to Spatial Services would settle it.
5. Set up the Google script (`integrations/google/README.md`, about ten minutes) and add `ENQUIRY_WEBHOOK_URL` in
   Vercel. Without it /api/enquiry answers 503, so the booking card, the fit check's "Send me my result" and the
   enquiry form all show their "could not send" line.
6. Are the fit check's red and amber answer tones acceptable beside the one glass-blue accent?

## The 6 November review's decisions (the owner, 7 November: "go with your recommendations")

1. Home keeps the booking calendar beside the FAQ (a working tool refresh's closing panel cannot match).
2. Section heads may end on an italic payoff, about one in three (built 7 November).
3. Content sits in a 1200px rail; the header bar stays wide (built 7 November).
4. No announcement strip until there is a true, dated message (a pilot opening day).
5. The vision statement: the owner approved the draft on 7 November ("approve the vision statement and
   add it to company"). It is on /company between the story and the round (`company/VisionBand.tsx`,
   words in `companyPage.vision`), signed Founder and CEO with no name (the owner's call, 24 December), on a night panel over
   the darkened `h0-hero-still`. It is the founder's own statement: change its words only with their approval.
6. Menu group headings stay in Inter: they are navigation labels, and the feature cards carry the colour.
7. /privacy keeps the enquiry form as its contact route; the "reviewed by a legal adviser" line is off the
   live page (see Waiting on the owner, 4).

## Owner's calls left open by the second pass

- /company's hero fades to white later than the reference (an extra stop at 72%) so the lead keeps
  4.5:1; delete that stop to match the reference exactly.
- Check 8 lets a centred run be 6 lines below 768 (4 from 768): the reference's centred hero and tab
  leads run 5 to 6 lines in the phone column. Lower `SPEC.maxCentredLines.phone` to 4 and those leads
  need cutting or left-aligning on phones.
- The Drone part's new pill reads "See the surfaces" and links to #features; reword it if wanted.

## Possible next steps

- Swap in the owner's Higgsfield imagery and films when they have the account (the layouts take
  them as they are: tall 2:3 or 1:1.83 portraits for the expanding cards, 1200x483 for the step panel,
  4:3 for feature rows).
- Turn the mutation files used to prove the checks (`--inject`) into a committed self-test, so a
  later edit to either script cannot quietly stop a rule from failing.
- Answer any of the six questions above as the owner replies.
