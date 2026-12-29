// check:rules: the rule checks of the refresh.tech-based system (CLAUDE.md "Layout", "Type" and "Shape",
// 20 October 2026) and the owner's honesty checks, run in Playwright against a served build at 1440x900
// and 390x844 by default, on the eleven routes and the 404 page, plus the source and file checks they
// name.
//
// Usage: npm run check:rules -- <baseUrl> [route ...] [--widths 1440,390] [--json report.json]
//                                [--no-sweep] [--no-motion] [--inject mutation.js]
//   e.g. npm run build && npm run start, then npm run check:rules -- http://localhost:3000
//
//  5  Shapes and effects: every computed corner radius (and ::before/::after) is 0, 4, 8, 10, 12, 16 or
//     20px, a pill (at least half the box's shorter side) or 50%; every primary, secondary and glass
//     [data-button] is a pill (each corner at least half its height); text fields (input but checkbox,
//     radio, range and hidden; select; textarea) have 4px corners; body > header and --nav-h are 56px
//     tall; no text-shadow and no background-clip:text; a blur() filter only on a decorative layer
//     (aria-hidden, itself or above, with no text in it); backdrop-filter only in body > header, on
//     [data-button="glass"] and on a plate of glass ([data-glass-plate], a decorative layer: aria-hidden,
//     with no text in it) behind a coded card or the product heroes' window; a gradient layer (the background, ::before or ::after) never behind text:
//     the pseudo's own, the element's own text runs, or any text a text-level element (a button, link,
//     label, heading, paragraph, list item or inline run) holds; no text-shadow-*, bg-clip-text or
//     text-transparent beside a gradient utility in a class list (any variant); no hover, focus, active
//     or checked rule in the stylesheets sets a text-shadow, background-clip:text or a corner off those
//     radii (a pill there is 999px or more); in src, rounded-* is only none, hard, card, panel, pill,
//     full or the image radii [0.5rem], [0.625rem] and [0.75rem] (side prefixes and variants allowed).
//     box-shadow is allowed.
//  6  Two families: all text is PT Serif or Inter (the faces of --font-ptserif, --font-ptserif-italic,
//     --font-inter, its -more and -light files, and --font-inter-italic); every h1-h3 is in PT Serif; PT Serif italic only inside an
//     em or i, and Inter italic only on the footer tagline; [data-button], form fields (input, select,
//     textarea, option) with their labels and legends, .eyebrow, .label and [data-prose] paragraphs are
//     never in the serif (display lines and the menus may be); the fonts loaded are
//     files of src/fonts from the site's own origin (compared by content).
//  7  Type: the tokens compute to CLAUDE.md's sizes (--text-statement 104/46, --text-hero 77/40,
//     --text-display 72/40, --text-h1 40/30, --text-h2 48/36, --text-h2s 36, --text-h3 32/30, --text-card
//     26/24, --text-row 20/18, --text-label 12, --text-body 16 at 1440/390); every h1 in <main> is on the
//     h1, h2 or display step but the home hero's and a [data-scatter] hero's; every h1-h3 is 16px or more with negative
//     letter-spacing; no h4-h6 in <main>; no rendered text under 11px.
//  8  Case and alignment: uppercase only at 12px or under, never in a heading or a [data-button]; no
//     centred p, li or heading runs over 4 lines from 768 or 6 lines below it (a phone column holds about
//     60% of a desktop lead's measure; failures at 1440 and 390, warnings at 1024 and 768); nothing
//     centred in [data-prose] or in a form's labels and fields.
//  9  Italics: an em or i never sits in an h3 (but a home bento card's title, h3[data-card-title] in
//     #one-system, counted apart from the band's one), a summary, a p, a button, .letter or .eyebrow, or
//     outside a heading; it is its heading's trailing phrase, in the heading's colour or the surface's accent
//     (--s-accent read on the heading's surface: its nearest band, tone, surface class, header or
//     footer); at most one per [data-band], inside the heading that labels that band (its
//     aria-labelledby target). The footer tagline is the only italic text outside an em or i.
// 10  No eyebrows: no .eyebrow or .eyebrow-plain renders anywhere on a page (the header, <main> or the
//     footer); headings stand alone (the owner retired the labels above them on 21 Oct 2026). No
//     .label sits right before or right above an h1 or h2.
// 11  No claims: the banned words and claim phrases (SPEC.banned: work done, a figure saved, a rating,
//     backing, a regulator's say-so) appear only inside the allowed sentences ("$" also inside [data-calculator]),
//     read in the page's text (block by block, hidden states included, a <br> as a space, soft hyphens and
//     zero-width characters taken out) and in the text as the page lays it out (the innerText of each block
//     and of every box holding one up to its band, so a sentence across an inline-block run, a figure beside
//     its label in a flex or grid tile and lines a <br> breaks read whole; a box with generated text read
//     with that text in place, and a box in a hidden state, not laid out, hidden or in a closed <details>,
//     read from the DOM as it lays out when shown, and a shown box that holds a part in such a state read
//     whole as well, as it lays out with that part shown: a question with its closed answer, a figure with
//     a label hidden until hover or focus), ::before and ::after content,
//     a <noscript>'s markup, its alt, aria text, title and placeholder attributes, option labels and button
//     values, the tab title, the words of every meta tag (the description, the share card's titles,
//     descriptions and image alt, the site and application names) and every value of its structured data
//     (ld+json, and microdata's and RDFa's meta values) read with its key, where a type or a key
//     SPEC.ldClaims names (a rating, a review, an award, a funder, a membership, a credential), in JSON-LD,
//     microdata or RDFa and by its last part (a full or prefixed address counts as the short name, and so
//     does a term a JSON-LD @context defines for one, through any prefix), fails whatever it says; inside
//     a coded demo ([data-demo]) the work-done patterns read the demo's own operating data ("0 of 320
//     panels washed") and are not applied to its text (SPEC.demoClaimKinds), though they are to its alt,
//     aria text and title. The
//     patterns are trigger words and phrases of each kind (claimParts): they read words, not meaning, so a
//     reviewer still reads every claim (CLAUDE.md). Before any page loads the patterns are proved on
//     SPEC.claimFixtures, at least three claims of each kind, each caught by a pattern of its kind, and on
//     SPEC.honestFixtures, none caught, and its reading on SPEC.readingFixtures (a claim in each place it
//     reads, honest lines beside them), on a page of its own (exit 2 otherwise). "approval" only inside the approvals phrase and the Honest by default rule;
//     every .numeral is a cited stat (with its source link and the cited note), a design fact (while
//     the content still has them) or demo data inside a coded demo.
// 12  No Concept render captions: no rendered text anywhere reads "Concept render". The owner removed
//     the caption from every image and film on 26 September 2026.
// 13  Coded demos: each software window shows "Demo data" and the illustrative-model note beneath it
//     once, with the aerial photo's credit in the words its owner asks for and a link to them, and names its six
//     steps under it, and stands over the building its page is about (the house or the apartment block); the request panel (role="group") shows "Demo data" and its note. Windows on /platform,
//     /commercial, /solar and /download, the request panel on /homes-and-rentals. Every coded product screen is marked [data-demo] (the window, the request
//     panel, every coded panel and card); each one shown (rendered, at
//     least 5% opaque and not wholly clipped away, as the solution hero's resting cards are) shows a
//     "Demo data" tag that is rendered, inside the screen's box and at least
//     half as opaque as the screen, in every state the audit puts the page in; a screen not shown in
//     a state (a closed reason card's panel) still carries its tag, not
//     hidden on its own, at least half as opaque as the screen and inside its box; and its band (the
//     [data-band] it sits in) shows one of SPEC.demoNotes, rendered and at least half opaque. A shown
//     screen's tag and its band's note must also read: ink (-webkit-text-fill-color where set, thinned by
//     opacity and opacity() filters) that is not transparent and no blur() on it; hit-tested at five points
//     across each of its line boxes (the page and its scrollers brought to it for the test and back, every
//     box taking the pointer), the text reached at every point (no clip-path of any shape, overflow or
//     hidden box cutting any of it), with nothing that paints above it; and its ground there as a visitor
//     sees it: the boxes painting at or beneath it (the tag's own box first: a chip's colour is its text's
//     ground) down to the first opaque one not faded, each translucent colour or stop laid over the boxes
//     beneath it (not over white), and every opacity and opacity() filter from it up to the root, the
//     tag's own, its screen's and those of the boxes around the screen alike, fading what it holds as one
//     over what lies beneath (a chip and its ink, a faded screen and its own ground), but for the screen
//     (a note's band) or a box around it whose fade an animation or transition is carrying to its end in
//     that frame (a panel fading in, judged once it settles; not a paused fade, nor one that repeats); a colour its seen ink meets at 4.5:1 or a
//     gradient whose every stop it meets at 4.5:1 (every choice of one distinct stop per layer, none left
//     out, and a ground of more than 65536 such choices fails; a picture under it, or under a translucent
//     layer of it, fails: its contrast cannot be measured). A copy on its way out (aria-hidden and taking no pointer, in the header's menus
//     or with an opacity animation carrying it to nothing) is not read. A screen whose tag is changing its
//     clip, place or opacity (an opacity() filter too) in that frame (a paused motion counts), or will be
//     once a motion that repeats on it waits out its delay, or whose band or a box around it is fading
//     (paused or not), is read in frames where it holds
//     still: the solution hero's card
//     ([data-hero-deck]) is held at SPEC.heroMoments, every 500ms of its story, and its band audited at each (the
//     clip-path insets read with their calc() sums); any other such screen has the animations on its tag
//     and the boxes up to its band held, and those fading the band or a box around it, each that runs once
//     at its end and each that repeats (for ever, or more than one iteration: then at its end as well,
//     every finite one at its end beside each endless one at each moment) at six moments across its cycle
//     inside its active phase, whatever its delay (a negative one, or one not yet passed), with each at
//     rest in that frame (paused, waiting out its delay with nothing of it shown, or between two keyframes
//     alike in what it moves) judged first where it stands (the rest held; with none of them moving, that
//     is the frame a visitor sees while the screen holds still, judged as a still screen is), then each
//     paused one where it stands (the rest held), then every one held, each held still while it is judged
//     (a card that floats for ever, or a fade paused or looping for days, is read all the same). In a held
//     frame each screen is
//     read as it stands: where any of its text shows (reached by the hit test, nothing painting over it),
//     its tag must read; a tag its card's mask cuts away, or the next card covers, passes only while none
//     of that screen's text shows. Every header menu is shut, and gone from the page, before the hero is
//     held (a menu still open 3s after Escape fails, as the audit would read the hero under it). A header
//     menu's decorative tray (data-demo="tray", only inside body > header) needs the tag alone. Each
//     route shows at least the screens SPEC.demos counts (`phone` below 768, where a route names one), so a marker cannot quietly go. Before any route
//     loads, the reading is proved on SPEC.readingFixtures (a light chip's faint ink on a dark screen, a
//     translucent light chip with muted ink on a night screen, an opaque chip faded to 0.55, a faint tag on
//     a screen floating for ever, a tag fading for ever with a negative delay or after a 30s one, a screen
//     or a box around it faded to 0.45 by opacity or an opacity() filter, a box around a band breathing
//     between 0.5 and 0.55 for ever, or for 100000 turns with no fill, or its opacity() filter so after a
//     30s delay, a tag fading so for 100000 turns, a tag or a box around a band held paused at 0.55 or 0.45
//     (by opacity or an opacity() filter), a tag breathing between 1 and 0.86 for ever beside a fade, on a
//     box around its band or on a box inside its screen, of two 600s turns that settles at 0.87, a tag
//     standing at 0.5 for the first half of a 600s fade in beside a motion that repeats (3 turns, or for
//     ever) after a 30s delay, and a 20-stop chip whose last stops are white on a 20-stop night gradient
//     fail; a dark chip with white ink, a translucent light chip with dark ink on night, a readable
//     floating tag, a readable tag on a screen, or in a band, fading in (over a minute, or an hour from
//     0.55), a readable screen paused near the end of its fade in and a tag breathing between 1 and 0.97
//     for ever beside two 600s turns of a box that settle at 0.97 pass), exit 2 otherwise.
// 14  Media: every /media/ path in the served HTML and JS is a manifest id (variants --name-w and
//     renditions --r included); every manifest id appears on the site (judged when every route runs on both
//     sides of 768, where the home hero swaps cuts) but those SPEC.unplaced lists (each with its
//     reason, reported as a note, and a failure once it is placed again so the list stays true); no id shows in two frames on a route in any
//     state (a [data-hover-clip] frame's still and clip are one figure; media inside aria-hidden, the
//     footer's picture loop and the bubble hero, are not frames); public/media holds only manifest
//     files and nothing is added to public/video or media-src; public/software holds the three aerial photos the
//     owner allowed and the window's six stills made from the first (SPEC.windowPhotos, SPEC.windowStills, made by
//     scripts/software-stills.mjs; CLAUDE.md says so), none carrying any metadata; scripts/media/masters
//     holds only the renders of the owner's model that manifest repo: sources name, each committed as it stands (CLAUDE.md).
// 21  Motion: under reduced motion no video plays, nothing reveals, crossfades or snaps smoothly, no
//     hover moves the label copies or arrows inside a pill or a link or button with an icon (each hovered
//     where the pointer can reach it, its spans and svgs measured against its own box), and
//     the window draws no 3D and shows a still for each of its six steps, one a press; without it never two videos play at once,
//     a step pressed while the live window's picture is off screen brings the picture back, the live window (after that press
//     too), and the home page's scan story, stop drawing once off screen (judged no sooner than
//     2.5s after they leave, then 1.5s without a draw call within 8s), nothing is fixed but the header and
//     the skip link, nothing is sticky but a column in <main> that sticks under the header (top at least
//     --nav-h): a nav or a block holding a heading, a nav or a form, never a band (a [data-band], a
//     section, a block of <main> or one holding a band) nor over two thirds of its band's width, and the
//     parts of the one pinned scene (23 Dec 2026): each [data-scan-stage] in the home page's one
//     [data-scan-story], under the header too. Nothing moves with the scroll (what an infinite animation
//     moves, by transform, translate, offset, inset or margin, is not sampled, nor is a part of a drawing
//     or of the software window's screen that stands elsewhere when the page comes back to the same place: that is the drawing's own clock) but the three effects
//     SPEC.scrollLinked names, each by the marker on what moves and only by the properties it lists: a
//     statement's words lighting in place, the home hero as it leaves, a wide picture settling in its
//     frame; and none of them moves anything under reduced motion. No figure counts up. The form clause is
//     wider than the spec's "holds a heading or is a nav": an enquiry card that sticks may have no heading.
//     Every pass sees a page as a visitor in a session that has already seen the first-visit intro
//     (SPEC.introKey is seeded), so the intro's overlay never shows here; check 45 judges it.
// 22  Titles and links: every route's <title> is its own, "What the page is | Lienry Drones", exactly as
//     pageTitle in src/lib/site.ts builds it. Its one canonical link and its og:url are its own address;
//     og:title and twitter:title are the title without the brand; og:description and
//     twitter:description repeat its meta description; the card has an og:image. No two routes share a
//     title or a description.
// 23  Placeholders: no "to come", no data-media-placeholder, no empty photo box (a decorative layer,
//     aria-hidden itself or above, is never one).
// 24  Enquiry labels: every link to /register-interest carries the one label of its ?type=. And the served
//     HTML of /register-interest holds the enquiry form with its email field, so the page's one job never
//     waits for a script.
// 26  Orphans: no h1-h3 or band-level intro paragraph of two or more lines ends on a line holding one
//     word (failures at 1440 and 390, warnings at 1024 and 768).
// 29  Labels: a .label is legal only inside [data-ui] or the header (body > header).
// 33  Calculator (any route with [data-calculator], at 390, 768 and 1440): labelled fields, one live
//     region (the sr-only p), the worked figures computed here with totalOver, no decimals, no overflow,
//     the status within 1s, a first figure with no tween and a changed one settled on its value within
//     1.2s (it counts there over about 450ms; CLAUDE.md "Fit check", 16 Nov 2026), no network
//     request while typing, no saving or comparison words.
// 41  Hover clips (with the motion passes): nothing requested at load; hovering a card plays its clip
//     alone within 1.2s and leaving pauses it within 400ms; focusing its link plays it and pauses it by
//     5.2s; the card keeps its height; at 390 (touch) and under reduced motion there is no clip at all.
// 45  First-visit intro (with the motion passes, when / is checked; CLAUDE.md "Intro", 28 Oct 2026): a
//     fresh session that opens / at each width shows the intro's overlay ([data-intro-overlay]) at once;
//     it is aria-hidden, holds no text and nothing focusable, and is the one fixed layer beside the
//     header and the skip link; the hero's h1 renders under it and neither <main> nor the header is
//     inert or hidden; nothing runs past the screen's edge; it ends by itself within SPEC.introMaxMs of
//     the navigation, leaving the overlay display:none; a reload in the same session has no intro. In
//     fresh sessions, a key (Tab, which then lands visibly on the skip link), a touch tap and a wheel
//     each end it at once (within 200ms; a wheel within 500ms, as it reaches the page a few frames after
//     it is sent), and the tap, aimed at a header link (the burger on a phone), neither follows it nor
//     opens the menu, while the same tap after the intro does; a session that starts on
//     /platform and goes home by the header's link, a new tab opened on / from another page of the site
//     (a same-site referrer), one that opens /#faq, and one under reduced motion never see it.
// 46  Page entrances (with the motion passes; CLAUDE.md "Page entrances", 28 Oct 2026): at each width,
//     the first page of a visit (the first checked route other than /) has no entrance on <main>; the
//     header's link home then brings the new <main> in with exactly one animation of at most
//     SPEC.pageEnterMaxMs, while the header's box never changes; the footer's link from / to a part of
//     /platform (SPEC.pageEnterAnchor) brings it in with one animation that only fades (no transform in
//     its keyframes) and lands at the scroll position a hard load of the same address does (within 2px);
//     under reduced motion there is no entrance at all.
// 47  Notes figures (CLAUDE.md "Notes", 9 Dec 2026): on each /notes/<slug>, in every block of the #note-head
//     and #note bands (hidden states included, scripts not), every token that holds a digit is a figure as it stands
//     in stats.ts, token for token with its unit or sign: a stat's value whole ("1 in 3", "30.6%") or a
//     digit-bearing token of a stat's label ("2018"), so "30%" for "30.6%" or a bare "3" fails; a block
//     whose whole text is a stat's detail or source, or one of the calculator's two output labels (note
//     (c)'s table), is set out whole and passes as a whole. The allow-list beside it: a <time> (a datetime
//     and a "day month year"), and a source index (a[aria-label^="Source "], sup[data-source-index]) that
//     is a bare number; the notes have no ordinal markers in their text. Each note lists a source
//     (#source-n) or a page of the site under its Sources; no "around", "about", "nearly", "roughly" or
//     "approximately" stands right before a figure; src/content/notes.ts holds no digit in a string (any
//     quotes) but ISO dates, picture positions, picture ids and stat ids; and no JSX text (or string
//     literal standing as a JSX child) in src/components/notes/*.tsx holds a digit. Each figure rendered
//     from a stat (marked [data-stat="<id>"]: a cited run, a figure tile), or typed into any block by its
//     value (an answer, or a sentence beside a marked figure, read with the marked figures taken out), stands
//     in its own sentence (an In short item split at its sentence stops) or its cell (a table cell, a figure
//     tile) with the stat's label whole or every qualifier phrase SPEC.statQualifiers lists for it (its
//     date, scope and hedge), none with a word of SPEC.statNegators up to three words before it ("not just
//     the global average"), so a figure cannot lose or turn its year, scope or hedge; a stat with no
//     qualifiers listed needs its label whole. It reads words, not meaning.
//     The note routes are read from notes.ts.
// 44  References never load: no request from any page this script opens goes to refresh.tech,
//     legora.com or a subdomain of either, and no address in the page (href, src, srcset, poster,
//     action, data: a preconnect or a link makes no request) is on one; no text in the page (hidden
//     states, every open menu, ::before and ::after content, a field's value, alt, the aria text,
//     title, placeholder, an option's label, the tab title and meta tags included) reads
//     "refresh.tech" or "legora" (any case) or "ReFresh" (that case: "refresh" alone is ordinary
//     English); no text file in src or public (but the generated public/media) and no served HTML, JS
//     or CSS names them in either form.
// 49  Two ways to clean (24 December 2026: a tower keeps the drone in a dock on its roof; at a house or a
//     solar array we bring it on a trailer and take it all away). No page and no line of src says a house has a dock, a
//     garden tap or a system of its own, or that anyone starts a clean from an app or a phone
//     (SPEC.retiredHome). On /homes-and-rentals and /solar (their own bands: not the header, the footer or the tiles that
//     lead to the other pages) and in the files that draw and tell them (SPEC.visitFiles), none of the
//     tower's words appears either (SPEC.towerWords: dock, tether, "nobody on site", "resident drone",
//     "every two days", "from anywhere").
//
// Retired checks:
//  25  Headline length: retired 20 Oct 2026: the reference's statements run 8 to 17 words.
//  27  Paragraph lines: retired 20 Oct 2026: the copy follows the reference's templates.
//  28  Copy budget: retired 20 Oct 2026: the copy follows the reference's templates, not the pre-pass
//      word count (scripts/copy-baseline.json and --write-baseline are deleted with it).
//  31b Spacing lint: retired 20 Oct 2026 with the 8px scale: the reference's spacing is measured.
//  The 4px-only corners, the box-shadow, blur, backdrop and gradient bans, the type scale, the serif's
//  short list, "uppercase only in .label", "no centred text", the eyebrow-per-h2 rule and the lowercase
//  muted eyebrow: retired 20 Oct 2026 for the CLAUDE.md system above.
//
// --inject <file.js> adds that file's source as an init script after the page library on every page
// the script opens (the reduced-motion, calculator and hover-clip passes included), so a self-test can
// break a rule on purpose and see the check fail.
//
// Tabs, stage parts and story beats are swept: every state is audited again. Every panel the header
// opens (each desktop panel, the phone menu and each of its sections) is opened and audited too: the
// element rules (5-10, 12, 13, 29), its enquiry links (24) and its words (44). The 404 page
// (/this-page-does-not-exist, which must answer 404) runs every check but 22. Copy the checks compare
// against (allowed sentences, stats, design facts, the request note, the footer tagline and titles) is read
// from the content modules and src/lib/site.ts through the project's TypeScript, with tolerant getters:
// a missing path fails only the checks that need it. Exit code: 0 when every check passes, 1 when any
// fails, 2 when the checks could not run.

import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NOT_FOUND, SITE_ROUTES } from "./routes.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// The pages and notes, the notes read from src/content/notes.ts (scripts/routes.mjs, shared with
// check:a11y, check:layout and perf:vitals), so a note added there is judged too (check 47), and the
// site's own 404 page, served with status 404.
const ROUTES = [...SITE_ROUTES, NOT_FOUND];
const VIEWPORTS = {
  1440: { width: 1440, height: 900, mobile: false },
  1024: { width: 1024, height: 768, mobile: false },
  768: { width: 768, height: 1024, mobile: true },
  390: { width: 390, height: 844, mobile: true },
};

// Check 11's widest claim patterns, built from their parts. They are trigger words and phrases of each kind,
// so they read words, not meaning (a reviewer still reads every claim: CLAUDE.md), and the site's honest
// lines beside them are SPEC.honestFixtures.
// - Work done: a count (digits, or the number words, "five hundred"), a work noun and a work verb in any
//   tense within a few words of each other, either order ("has cleaned 120", "cleans 40 buildings", "flew
//   1,200 missions", "looks after 120 rooftops"), a count of work per day, week or year ("60 towers a
//   month"), "and counting", under contract, booked out, a waitlist of a count, a count of owners who use
//   or rely on it ("used by 40", "90 owners use Lienry"); work under way or launched ("already cleaning",
//   "cleaning 40 buildings", "live on 12 sites", "launched", "went live", "now available", "operating in",
//   "in service across Sydney", but not right after a "not", "nothing", "none", "no" or "never", nor
//   before "any", so the site's own "none of it is in service yet" and "not in service at any site" pass,
//   while an unrelated "no" further back does not excuse it; "Lienry is in service"); a first clean that
//   took place; a count signed up, "join 300 owners".
// - A figure saved: a figure (digits with %, a unit or $, a percentage in words, half, a third,
//   two-thirds) a few words from what it saves (saved, cheaper, less, lower, off, a reduction in a cost or
//   a time, more output, "8% more"), a saving verb then "by" a figure, a cost or time that falls, drops or
//   shrinks by a figure, "down" a figure, "pays for itself", "pays back" or a payback, cheaper, costs
//   less, a fraction of, better off, an extra sum, a share of the cost or the time ("half the cost", "a
//   third of the time", "half as much", "a quarter of what"), halving it ("halve your costs", "cut ... in
//   half"), "N times faster" or "3x cheaper", "twice as much", minutes against hours, and saving a sum in
//   words ("save thousands").
// - A rating: stars and star glyphs, "rated 4.9", "rate us 4.8", a score out of five or ten, an average
//   rating, reviews counted or praised, a share or a group who recommend it ("97% of landlords recommend
//   us", "recommended by 9 in 10"), owners who love it, happy or satisfied owners, a satisfaction share,
//   a promoter score, top marks, a favourite.
const claimParts = (() => {
  const numWord = "(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundreds?|thousands?|dozens?|millions?|a hundred|a thousand|a dozen)";
  const count = `(?:\\d[\\d,.]*\\+?|${numWord}(?:[\\s-]+(?:and\\s+)?${numWord})*)`;
  const more = "(?:(?:over|more than|nearly|almost|about|around|some|well over|upwards of)\\s+)?";
  const verb = "(?:cleaned|washed|serviced|completed|done|flown|logged|deployed|installed|carried out|performed|delivered|finished|inspected|scanned|treated)";
  const noun = "(?:cleans|cleanings|washes|jobs|projects|buildings|sites|homes|houses|roofs|facades|façades|panels|arrays|towers|windows|properties|farms|installs|installations|flights|missions|hours|m²|square metres|square meters|sqm|clients|customers)";
  // A figure written in words too ("forty per cent", "two-thirds").
  const pct = `(?:\\d[\\d,.]*\\s*(?:%|per\\s?cent|percent)|\\b${numWord}(?:[\\s-]+(?:and\\s+)?${numWord})*\\s+(?:per\\s?cent|percent))`;
  const fig = `(?:\\$\\s?\\d[\\d,.]*\\s*(?:k|m|bn)?|\\d[\\d,.]*\\s*(?:%|per ?cent|x\\b|times\\b|hours?\\b|days?\\b|weeks?\\b|minutes?\\b|dollars?\\b)?|\\b${numWord}(?:[\\s-]+(?:and\\s+)?${numWord})*\\s+(?:per\\s?cent|percent)\\b|\\b(?:two|three|four)[\\s-](?:thirds|quarters|fifths)\\b|\\bhalf\\b|\\ba (?:third|quarter|fifth|tenth)\\b|\\btwice\\b|\\bdouble\\b)`;
  const words = "(?:\\s+[\\w'’$%.,-]+){0,5}?";
  const upTo = "(?:up to\\s+|over\\s+|more than\\s+|about\\s+|around\\s+)?";
  const people = "(?:owners|homeowners|landlords|managers|people|others|members|users|tenants|residents|families|businesses|councils)";
  const share = "(?:half|a\\s+(?:third|quarter|fifth|tenth|fraction)|one[\\s-](?:third|quarter|fifth|tenth)|(?:two|three|four)[\\s-](?:thirds|quarters|fifths))";
  const costs = "(?:costs?|prices?|bills?|spend|spending|fees?|time|labou?r|hours|downtime|outlay)";
  const big = `(?:(?:${numWord})[\\s-]+)*(?:hundreds?|thousands?|millions?)\\b|a\\s+fortune\\b`;
  const times = `(?:\\d[\\d.]*\\s*(?:x|×)|\\d[\\d.]*\\s+times|${numWord}\\s+times|twice)`;
  // Work done in any tense ("cleans 40 buildings", "flew 1,200 missions", "looks after 120 rooftops"), and
  // what it is done on.
  const workVerb = "(?:cleans?|wash(?:es)?|services|look(?:s|ed|ing)?\\s+after|handl(?:es|ed|ing)|runs?|ran|flew|fl(?:y|ies)|covers?|covered|maintain(?:s|ed)?|serves?|served|keeps?|kept|manag(?:es|ed)|work(?:s|ed|ing)?\\s+on|at\\s+work\\s+on|clock(?:s|ed)|protect(?:s|ed)?|treats|inspects|scans|completes|delivers)";
  const workNoun = `(?:${noun}|rooftops|blocks|apartments|units|strata|households|kilometres|km)`;
  // A word between a count and what was worked on, never one that ends the phrase ("every two days and cleans").
  const joiner = "(?!(?:and|or|but|then|when|so|days?|weeks?|months?|years?|times?)\\b)";
  return {
    workDone: new RegExp(
      [
        `\\b${more}${count}\\s+(?:[a-z-]+\\s+){0,2}?${noun}(?:\\s+[a-z]+){0,3}?\\s+${verb}\\b`,
        `\\b${verb}\\s+(?:[a-z]+\\s+){0,3}?${more}${count}\\s+(?:[a-z-]+\\s+){0,2}?${noun}\\b`,
        `\\b(?:has|have|had)\\s+(?:already\\s+|now\\s+)?${verb}\\s+${more}${count}\\b`,
        `\\b(?:used|chosen|relied (?:up)?on|loved|preferred|picked)\\s+by\\s+${more}${count}\\b`,
        `\\b(?:already|now|currently)\\s+(?:cleaning|washing|servicing|flying|operating|deployed|installed|live|in\\s+service|in\\s+operation)\\b`,
        `\\b(?:cleaning|washing|servicing|operating\\s+(?:on|at|in|across)|flying\\s+(?:on|at|over))\\s+${more}${count}\\s+(?:[a-z-]+\\s+){0,2}?${noun}\\b`,
        `\\blive\\s+(?:on|at|in|across)\\s+${more}${count}\\s+(?:[a-z-]+\\s+){0,2}?(?:${noun}|cities|suburbs|states)\\b`,
        `(?<!\\b(?:nothing|none|not|no|never)\\s+(?:(?:is|are|yet|currently|now|even)\\s+){0,2})\\bin\\s+(?:service|operation)\\s+(?:on|at|in|across|with|since|for|today|now|already|around|throughout)\\b(?!\\s+any\\b)`,
        `\\b${more}${count}\\s+(?:[a-z-]+\\s+){0,2}?(?:${noun}|${people})\\s+(?:have\\s+|has\\s+|already\\s+)?(?:signed\\s+(?:up|on)|on\\s+board|onboard|enrolled|subscribed|booked\\s+in|on\\s+the\\s+wait(?:ing\\s+)?list)\\b`,
        `\\bjoin\\s+${more}${count}\\s+(?:[a-z-]+\\s+){0,2}?(?:${noun}|${people})\\b`,
        `\\b${workVerb}\\s+(?:[a-z'’]+\\s+){0,3}?${more}${count}\\s+(?:${joiner}[a-z'’-]+\\s+){0,3}?${workNoun}\\b`,
        `\\b${more}${count}\\s+(?:[a-z'’-]+\\s+){0,2}?${workNoun}\\s+(?:a|per|each|every)\\s+(?:day|week|fortnight|month|quarter|season|summer|year)\\b`,
        `\\b(?:every|each)\\s+(?:day|week|fortnight|month|year)\\b[^.]{0,30}?\\b${count}\\s+(?:[a-z'’-]+\\s+){0,2}?${workNoun}\\b`,
        `\\band\\s+counting\\b|\\bunder\\s+contract\\b|\\bbooked\\s+(?:out|up|solid)\\b|\\bwait(?:ing)?[\\s-]?list\\s+of\\s+${more}${count}`,
        `\\b${more}${count}\\s+(?:[a-z'’-]+\\s+){0,2}?(?:${people}|${noun})\\s+(?:already\\s+|now\\s+)?(?:use|rely\\s+on|trust|chose|choose|pick|prefer|book|run\\s+on)\\b`,
        `\\b(?:${people}|strata)\\s+(?:already\\s+|now\\s+)?(?:rely\\s+on|trust|use|choose|book)\\s+(?:Lienry|us)\\b`,
        `\\blaunch(?:ed|es)\\b|\\bsince\\s+(?:our\\s+|its\\s+|the\\s+)?launch\\b|\\b(?:is|are|went|goes|gone|now|already|currently|been)\\s+live\\b`,
        `\\b(?:now|already|currently)\\s+(?:available|serving|taking\\s+bookings|booking\\s+cleans)\\b|\\bavailable\\s+(?:in|across|throughout|to\\s+book|for\\s+booking|today)\\b|\\boperat(?:ing|es|ed)\\s+(?:in|across|throughout|at|from|since|out\\s+of)\\b`,
        `\\b(?:in|across)\\s+${more}${count}\\s+(?:cities|states|suburbs|countries|regions)\\b|\\bat\\s+work\\s+(?:on|in|across)\\b|\\btrusted\\s+(?:on|at|in|across|for)\\b|\\brun\\s+on\\s+Lienry\\b`,
        `\\blooks?\\s+after\\s+(?:[a-z'’]+\\s+){0,2}?${workNoun}\\s+(?:across|in|throughout|every)\\b|\\b(?:cleaning|washing|servicing)\\b[^.]{0,40}?\\b(?:right\\s+now|today|this\\s+(?:week|month|year))\\b`,
        `\\b(?:washed|cleaned|serviced)\\s+every\\s+(?!(?:time|day|week|fortnight|month|year)\\b)[a-z]+`,
        `\\bfirst\\s+(?:commercial\\s+|paid\\s+|customer\\s+|real\\s+)?(?:cleans?|jobs?|flights?|customers?|clients?|installs?|installations?)\\s+(?:was|were|began|started|took\\s+place|happened|completed)\\b`,
        `(?<!\\b(?:none|nothing|no|not|never)\\b[^.,;:?!]{0,40})\\b(?:Lienry|we|the\\s+(?:drone|system|platform|service|fleet))\\s+(?:is|are)\\s+(?:now\\s+|already\\s+|fully\\s+)?in\\s+(?:service|operation)\\b(?!\\s+(?:yet|any)\\b)`,
      ].join("|"),
      "gi",
    ),
    figureSaved: new RegExp(
      [
        `\\b(?:save|saved|saving|cut|cuts)\\s+${upTo}\\$?\\d`,
        `\\b(?:saves?|saved|saving)\\s+(?:[a-z]+\\s+){0,3}${upTo}\\$?\\d`,
        `\\b(?:saves?|saved|saving|cuts?|cutting|reduces?|reduced|reducing|lowers?|lowered|lowering|slash(?:es|ed)?|trims?|trimmed|halves|halved|brings?\\s+down|brought\\s+down)\\b[^.\\d]{0,40}?\\bby\\s+(?:up to\\s+|over\\s+|more than\\s+|about\\s+|around\\s+|as much as\\s+)?(?:\\$?\\d|half\\b|a (?:third|quarter|fifth)|(?:two|three)[\\s-](?:thirds|quarters))`,
        `${fig}${words}\\s+(?:saved|cheaper|less\\b|lower\\b|off\\s+(?:the|your|its|cleaning|each|every)|savings?)`,
        `${fig}${words}\\s+(?:reduction|cut|drop|fall)\\s+in\\s+(?:[a-z]+\\s+){0,2}?(?:costs?|bills?|spend|spending|fees?|time|labou?r|hours|downtime|charges?)\\b`,
        `${fig}${words}\\s+more\\s+(?:energy|output|power|yield|generation|revenue|income)\\b`,
        `\\bdown\\s+(?:by\\s+)?${fig}`,
        `\\bpays?\\s+(?:for\\s+)?itself\\b|\\bpayback\\s+(?:in|of|within|period)\\b`,
        `\\b${share}\\s+(?:of\\s+)?(?:(?:the|its|your|their|what)\\s+)?(?:[a-z]+\\s+)?${costs}\\b`,
        `\\b${share}\\s+as\\s+(?:much|long|expensive|costly)\\b`,
        `\\bhalv(?:e|es|ed|ing)\\s+(?:(?:the|your|its|their|a)\\s+)?(?:[a-z]+\\s+){0,2}?${costs}\\b`,
        `\\b(?:cuts?|cutting|slash(?:es|ed|ing)?|reduces?|reduced|reducing|brings?)\\b[^.]{0,40}?\\bin\\s+half\\b`,
        `\\b${times}\\s+(?:faster|cheaper|quicker|more\\s+efficient|less\\s+(?:costly|expensive))\\b|\\b${times}\\s+as\\s+(?:fast|quick|cheap|efficient)\\b`,
        `\\b(?:save|saves|saved|saving)\\s+(?:[a-z]+\\s+){0,3}?(?:up\\s+to\\s+|over\\s+|more\\s+than\\s+)?(?:${big})`,
        `\\b${costs}\\s+(?:[a-z]+\\s+){0,2}?(?:falls?|fell|drops?|dropped|shrinks?|shrank|shrunk|decrease[sd]?|declines?|declined|plummet(?:s|ed)?|tumbles?|tumbled|go(?:es)?\\s+down|went\\s+down|comes?\\s+down|came\\s+down)\\s+(?:by\\s+)?(?:up\\s+to\\s+|over\\s+|more\\s+than\\s+|about\\s+|around\\s+|nearly\\s+|almost\\s+|as\\s+much\\s+as\\s+)?(?:${fig}|${share})`,
        `\\b(?:cut|reduced|lowered|slashed|trimmed)\\s+by\\s+(?:up\\s+to\\s+|over\\s+|more\\s+than\\s+|about\\s+|around\\s+)?(?:${fig}|${share})`,
        `\\bcheaper\\b|\\bcosts?\\s+(?:far\\s+|much\\s+|a\\s+lot\\s+)?less\\b|\\bfraction\\s+of\\b|\\b(?:pays?|paid|earns?|earned|earning)\\s+(?:back|off|for\\s+itself)\\b|\\bbetter\\s+off\\b|\\b(?:does|do|did)\\s+the\\s+work\\s+of\\b`,
        `\\bextra\\s+(?:\\$\\s?\\d|\\d[\\d,]*\\s+dollars|${numWord}(?:[\\s-]+(?:and\\s+)?${numWord})*\\s+dollars)`,
        `${pct}\\s+more\\b`,
        `\\b(?:minutes|hours|days)\\s*,?\\s+(?:not|instead\\s+of)\\s+(?:a\\s+|an\\s+|\\d[\\d.]*\\s+|${numWord}\\s+)?(?:days?|hours?|weeks?|minutes)\\b`,
        `\\b(?:twice|double|${times})\\s+as\\s+much\\b|\\b${share}\\s+of\\s+what\\b`,
      ].join("|"),
      "gi",
    ),
    rating: new RegExp(
      [
        `\\brated\\s+(?:\\d(?:\\.\\d+)?|${numWord}|top|highly|best|number\\s+one|#\\s?1|no\\.?\\s*1)\\b`,
        `\\b(?:highly|top|best|five[\\s-]star|5[\\s-]star)[\\s-]rated\\b`,
        `\\b(?:\\d(?:\\.\\d+)?|${numWord})[\\s-]stars?\\b`,
        `\\b(?:\\d[\\d.]*\\s*(?:%|per\\s?cent)|${count}\\s+(?:in|out\\s+of)\\s+(?:\\d+|${numWord}))\\s+(?:of\\s+)?(?:[a-z]+\\s+){0,3}?(?:would|will|say|said|do)\\s+(?:recommend|rate|love|choose)\\b`,
        `\\b(?:recommended|rated|loved|praised|reviewed)\\s+by\\s+${more}(?:\\d[\\d.]*\\s*%|${count})`,
        `\\b(?:happy|satisfied|delighted|thrilled|loyal|repeat)\\s+(?:customers|clients|owners|homeowners|landlords|managers|users|residents|tenants|buyers|strata)\\b`,
        `\\b(?:${people}|\\d[\\d.]*\\s*%|${count}\\s+(?:in|out\\s+of)\\s+(?:\\d+|${numWord})|most|all|every|many)\\b(?:\\s+[\\w'’]+){0,4}?\\s+recommends?\\b|\\brecommends?\\s+(?:us|Lienry|it|them)\\b|\\b(?:highly|widely|strongly|warmly)\\s+recommended\\b`,
        `\\b(?:rate|rates)\\s+(?:us\\s+|Lienry\\s+|it\\s+|them\\s+)?(?:\\d|${numWord}\\b|top\\b|highly|excellent|best|outstanding)|\\brated\\s+(?:excellent|outstanding|five|best|first|tops?)\\b`,
        `\\b(?:average|overall|star|customer|owner|user|review|satisfaction)\\s+(?:rating|score)s?\\b|\\b(?:rating|score)s?\\s*(?:of\\s+|:\\s*)\\d|[★⭐☆]`,
        `\\b\\d(?:\\.\\d+)?\\s*(?:\\/|out\\s+of)\\s*(?:5|10)\\b|\\b${numWord}\\s+out\\s+of\\s+(?:five|ten)\\b`,
        `\\b(?:${count}|\\d[\\d,]*\\+?)\\s+(?:[a-z-]+\\s+)?reviews\\b|\\b(?:rave|glowing|positive|great|excellent|five[\\s-]star|5[\\s-]star)\\s+reviews\\b|\\breview\\s+score\\b`,
        `\\b(?:${people}|strata)\\s+(?:[a-z]+\\s+)?(?:love|adore)\\s+(?:us|Lienry|it|the\\s+(?:drone|service|app|results?))\\b|\\bloved\\s+by\\b|\\d[\\d.]*\\s*%\\s+(?:customer\\s+|owner\\s+)?satisf|\\bnet\\s+promoter\\b|\\bNPS\\b|\\btop\\s+marks\\b|\\bthrilled\\s+with\\b|\\bfavou?rite\\b`,
      ].join("|"),
      "gi",
    ),
  };
})();

// Acceptance strings and values that the spec itself defines (E2, B4, B6, B7, CLAUDE.md), not copy from content.
const SPEC = {
  // E2 check 12: the caption the owner removed, which must not come back.
  retiredCaption: "Concept render",
  demoData: "Demo data",
  // The window's own note: the house's, the apartment block's and the solar farm's.
  windowNotes: ["Model is illustrative. The software will render each property from its scan.", "Model is illustrative: the walls and rooftop are drawn in. The software will render each building from its scan.", "Model is illustrative: the panels, power unit and trailer are drawn in. The software will render each farm from its scan."],
  requestPanelLabel: "Illustrative clean request, demo data",
  // Check 13: the illustrative notes a coded screen's band may carry (the window's own note, the request
  // panel's, and the notes under the coded panels and cards: CLAUDE.md "The rules this site is built on").
  demoNotes: [
    "Model is illustrative. The software will render each property from its scan.",
    "Model is illustrative: the walls and rooftop are drawn in. The software will render each building from its scan.",
    "Model is illustrative: the panels, power unit and trailer are drawn in. The software will render each farm from its scan.",
    "Illustrative clean request.",
    "The panels are illustrative interfaces with demo data.",
    "The cards are illustrative interfaces with demo data.",
    "The card is an illustrative interface with demo data.",
    "Demo data. The building is illustrative; the software will model each property from its scan.",
  ],
  citedNote: "These figures come from the sources cited, not from Lienry's results. Lienry Drones is pre-launch and has no customer results to report.",
  approvalsPhrase: "We do not claim any approvals",
  // E2 check 24.
  enquiryLabels: { "": "Register interest", homeowner: "Register interest", commercial: "Book a pilot conversation", investor: "Investor enquiries", landlord: "I own rentals" },
  // Check 7: CLAUDE.md's sizes, the tokens at each width.
  steps: {
    1440: { statement: 104, hero: 77.36, display: 71.6, h1: 40, h2: 48, h2s: 36, h3: 32, card: 26, row: 20, label: 12, body: 16 },
    390: { statement: 46, hero: 40, display: 40, h1: 30, h2: 36, h2s: 36, h3: 30, card: 24.02, row: 18, label: 12, body: 16 },
  },
  // Check 7: the smallest rendered text and heading.
  minText: 11,
  minHeading: 16,
  // Check 5: the corner radii CLAUDE.md names (px), besides pills and 50%; the header bar's height.
  radii: [0, 4, 8, 10, 12, 16, 20],
  navH: 56,
  // Check 14: manifest assets the site keeps but does not show, each with its reason; placing one again
  // fails until it is removed from this list.
  unplaced: {
    "c2-commercial-clip": "the /commercial hover clip, unplaced since the refresh layout dropped hover clips",
    "m2-capsule-master": "the dock small and dark on its roof deck, unplaced since 23 December 2026: brighter, closer dock renders stand in its places",
  },
  // Check 5 (src): the rounded-* utilities a class may use.
  rounded: /^rounded-(?:(?:t|r|b|l|s|e|tl|tr|br|bl|ss|se|es|ee)-)?(?:none|hard|card|panel|pill|full|\[0\.5rem\]|\[0\.625rem\]|\[0\.75rem\])$/,
  // Check 8: uppercase only at this size or under; a centred run of at most this many lines from 768
  // and below it. The reference's centred hero and tab leads run 4 lines on desktop and 5 to 6 in the
  // phone column (/homes-and-rentals, /company, the /register-interest tabs).
  maxUppercase: 12,
  maxCentredLines: { wide: 4, phone: 6 },
  // Check 44: the reference sites, their names in text (any case) and the ReFresh spelling (that case).
  referenceHost: /(?:^|\.)(?:refresh\.tech|legora\.com)$/i,
  referenceText: "refresh\\.tech|legora",
  referenceBrand: "ReFresh",
  // Check 49: what no page says of a house any more, and the tower's words the pages we come to (homes and solar) never use.
  retiredHome:
    "\\bgarden\\s+tap\\b|\\bhome\\s+(?:system|dock)\\b|\\bdock\\s+(?:beside|by|at|near)\\s+(?:the|a|your)\\s+(?:house|home)\\b|\\b(?:from|in|with|by|on)\\s+(?:the|an|our|your)\\s+app\\b|\\bfrom\\s+(?:the|a|your)\\s+phone\\b|\\bphone\\s+app\\b",
  towerWords:
    "(?<![\\w-])(?:un)?dock(?:s|ed|ing)?\\b|\\bcapsules?\\b|(?<![\\w-])pods?\\b|(?<![\\w-])tether(?:s|ed)?\\b|\\bnobody\\s+on\\s+site\\b|\\bresident\\s+(?:cleaning|drones?)\\b|\\bre-?scans?\\s+(?:[a-z]+\\s+){0,3}every\\b|\\bevery\\s+two\\s+days\\b|\\bfrom\\s+anywhere\\b",
  visitRoutes: ["/homes-and-rentals", "/solar"],
  visitFiles: /^src\/(?:content\/(?:homes|solar)\.ts|app\/(?:homes-and-rentals|solar)\/|components\/(?:request\/|solutions\/(?:Request|PanelArray|panel)|drawings\/(?:House|TrailerScene)|three\/(?:solar\/|trailer\.ts|farm\/)|software\/(?:ArrayMap|FarmWindow)))/,
  // E2 check 11: whole words, case-insensitive.
  banned: [
    ["customer", /\bcustomers?\b/gi],
    ["client", /\bclients?\b/gi],
    ["trusted by", /\btrusted by\b/gi],
    ["partner", /\bpartners?\b/gi],
    ["testimonial", /\btestimonials?\b/gi],
    ["certified", /\bcertified\b/gi],
    ["certification", /\bcertifications?\b/gi],
    ["accredited", /\baccredit(?:ed|ation)\b/gi],
    ["award", /\bawards?\b/gi],
    ["guarantee", /\bguarantee[sd]?\b/gi],
    ["savings", /\bsavings\b/gi],
    ["saves", /\bsaves\b/gi],
    ["ROI", /\bROI\b/gi],
    ["per month", /\bper month\b/gi],
    ["$", /\$/g],
    ["price", /\bprices?\b/gi],
    // Claims made without those words (CLAUDE.md: no results, testimonials or approvals): work done, a
    // figure saved, a rating, backing, and a regulator's say-so. The third element names the kind, for the
    // fixtures below; the pieces they are built from are claimParts, before SPEC.
    ["work done", claimParts.workDone, "work done"],
    ["a figure saved", claimParts.figureSaved, "a figure saved"],
    ["a rating", claimParts.rating, "a rating"],
    ["backed by", /\bbacked by\b/gi, "backing"],
    ["funded", /\bfunded\b/gi, "backing"],
    // Backing: a partner, a backer named by its verb, investors as backers, press, a spin-out or a program.
    ["backing", /\bpartner(?:ed|ing|ships?|s)?\b|\b(?:supported|sponsored|endorsed|incubated|accelerated|championed)\s+by\b|\b(?:support|funding|grants?|investment|backing)\s+from\b|\b(?:our|its|with)\s+investors\b|\binvestors\s+include\b|\bas\s+seen\s+(?:in|on)\b|\bfeatured\s+(?:in|on|by)\b|\bspin-?\s?(?:out|off)\b|\bincubat(?:or|ed|ion)\b|\baccelerator\b/gi, "backing"],
    // A regulator's say-so: approved (licensed, authorised, permitted, cleared, compliant...) by, for,
    // under or with; CASA beside an approval word either way, or straight before "compliant" or
    // "certified"; meeting or complying with a regulator's or a safety body's requirements; the regulator
    // named in full; and its operator's and pilot's licences.
    ["regulator", /\bCASA[-\s]+(?:compliant|certified|accredited|registered|endorsed|ready)\b|\b(?:meets|satisfies|complies\s+with|conforms\s+to|in\s+(?:full\s+)?compliance\s+with|fully\s+compliant(?:\s+with)?)\s+(?:all\s+|every\s+)?(?:(?:the|of|its|our)\s+)?(?:relevant\s+|applicable\s+|current\s+|local\s+|Australian\s+)?(?:CASA(?:['’]s)?|aviation|regulatory|safety|drone|Part\s+10[17]|legal|council|WHS)\b(?:\s+[\w'’]+){0,3}?\s+(?:requirements?|rules?|standards?|regulations?|laws?|codes?)\b|\b(?:approved|licen[cs]ed|authori[sz]ed|permitted|cleared|certified|compliant|accredited|registered|endorsed)\s+(?:by|for|under|with|to\s+fly)\b|\bCASA\b[^.]{0,40}\b(?:cleared|approved|passed|signed off|granted|licen[cs]ed|authori[sz]ed|permitted)\b|\b(?:cleared|approved|passed|signed off|granted|licen[cs]ed|authori[sz]ed|permitted)\b[^.]{0,40}\bCASA\b|\bCivil Aviation Safety Authority\b|\bRe(?:OC|PL)\b|\bremote pilot (?:licen[cs]e|certificate|operator)\b/gi, "regulator"],
    // Backing and a regulator's say-so by their own words: money raised, a round led or closed, seed funding,
    // a portfolio, backers, a grant, investors who include, a collaboration, support or membership, being
    // selected or named; a licence, a certificate, a sign-off, the plural RePLs and ReOCs, a green light,
    // being legal to fly, a regulator's approval verb either side of it, operating under a permit.
    ["backing words", /\braised\s+(?:\$|\d|a\s|an\s|our\s|its\s|money|capital|funds?\b|funding|over\b|more\b|nearly|almost|seed|(?:one|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|a\s+hundred|hundreds|thousands|millions)\b)|\b(?:seed|pre-seed|series\s+[a-d]|funding|investment|capital)\s+round\s+(?:was\s+|is\s+|has\s+been\s+)?(?:led|closed|raised|completed|backed|oversubscribed|filled|announced)\b|\bclosed\s+(?:our|its|a|the)\s+(?:[a-z-]+\s+){0,2}?round\b|\bround\s+(?:was\s+)?led\s+by\b|\bseed\s+(?:funding|investment|capital|money)\b|\bportfolio\s+compan(?:y|ies)\b|\bportfolio\s+of\b|\bbackers?\b|\b(?:venture|VC|angel|investor|government|state)[\s-]backed\b|\bgrants?\b|\binvestors?\b(?:\s+[\w'’]+){0,3}?\s+include\b|\bcollaborat(?:ion|ing|es|ed)\s+with\b|\bwith\s+the\s+(?:support|backing|help|assistance)\s+of\b|\bmember\s+of\b|\bselected\s+(?:for|by|into|as)\b|\bworking\s+(?:with|alongside)\b|\bworks\s+alongside\b|\bnamed\s+(?:one\s+of|among)\b|\b(?:covered|profiled|reported\s+on)\s+(?:by|in)\s+(?:the\s+)?(?:Australian|AFR|ABC|SMH|Guardian|Age|press|media|news)\b/gi, "backing"],
    ["regulator words", /\blicen[cs](?:e|es|ed|ing)\b|\bcertificates?\b|\bsign(?:ed)?[\s-]+off\b|\bsign-?off\b|\bRe(?:OC|PL)s\b|\bremote\s+pilot\s+(?:licen[cs]es|certificates|operators)\b|\bgreen[\s-]+(?:light|lit)\b|\bCASA(?:['’]s)?\s+(?:blessing|sign-?off|permission|exemption|approval|tick|nod|go-ahead)\b|\b(?:fully\s+)?legal\s+(?:to\s+fly|under|in\s+(?:every|all))\b|\bfully\s+legal\b|\b(?:regulator|aviation\s+(?:authority|regulator))\b[^.]{0,40}?\b(?:cleared|approved|passed|signed\s+off|granted|licen[cs]ed|authori[sz]ed|permitted|certified|endorsed)\b|\b(?:cleared|approved|granted|licen[cs]ed|authori[sz]ed|permitted|certified|endorsed)\b[^.]{0,40}?\bregulator\b|\boperat(?:e|es|ing)\s+under\s+(?:a\s+|an\s+|the\s+)?(?:CASA|licen|exemption|permit|approval|ReOC|Part)/gi, "regulator"],
    // A price in the offing ("See pricing", "pricing starts at"); "Pricing is still being finalised" is not.
    ["pricing", /\b(?:see|view|our|check)\s+pricing\b|\bpricing\s+(?:starts|from|plans?|tiers?|page)\b/gi],
  ],
  // Inside a coded demo ([data-demo]) this kind reads the demo's own operating data ("204 of 320 panels
  // washed"), not a claim of Lienry's: in the demo's text only, never its alt, aria text or title, which a
  // screen reader announces in place of the screen. Every other kind applies inside a demo too.
  demoClaimKinds: ["work done"],
  // Check 11 in structured data (JSON-LD, microdata and RDFa): an object of one of these types, or a value
  // under one of these keys, is a claim of a rating, a review, an award, backing, a membership or a
  // credential, whatever its value says. Names are read by their last part, so a full or prefixed address
  // ("https://schema.org/AggregateRating", "s:aggregateRating") counts as the short name.
  ldClaims: {
    types: ["AggregateRating", "Rating", "Review", "EndorsementRating", "EmployerAggregateRating", "UserReview", "CriticReview", "Certification", "EducationalOccupationalCredential", "Grant", "MonetaryGrant"],
    keys: ["aggregateRating", "review", "reviews", "reviewRating", "ratingValue", "ratingCount", "reviewCount", "bestRating", "worstRating", "award", "awards", "funder", "funding", "sponsor", "memberOf", "member", "hasCredential", "hasCertification", "certification", "accreditation", "recognizedBy", "endorsement"],
  },
  // Check 11's own fixtures, of each kind of claim: SPEC.banned must catch every claim with a pattern of
  // that kind, and pass every honest line (the site's own wording, and plain lines beside each kind). The
  // run stops (exit 2) before any page loads if either fails.
  claimFixtures: {
    "work done": [
      "500 cleans completed",
      "The team has cleaned 120 buildings",
      "We have completed over 300 jobs",
      "It washed 40 facades last year",
      "500 facades cleaned",
      "120 buildings have been cleaned",
      "More than five hundred cleans completed",
      "Our fleet has logged 800 cleans",
      "Over 300 panels serviced",
      "Used by 40 strata managers",
      "Twelve towers washed in a month",
      "Already cleaning 40 buildings",
      "Cleaning 40 buildings across Sydney",
      "Live on 12 sites",
      "In service across Sydney",
      "Now in service in Melbourne",
      "40 buildings signed up",
      "Join 300 owners on the waitlist",
      "Lienry cleans 40 buildings every week",
      "Our fleet flew 1,200 missions last year",
      "We look after 120 rooftops across Sydney",
      "More than 90 owners use Lienry",
      "Over 400 cleans and counting",
      "Launched in Sydney in 2026",
      "Lienry is live in Melbourne",
      "Lienry is operating in Sydney today",
      "Lienry is now available in Sydney",
      "The first commercial clean was completed in June",
      "With no ladders and no crews it is in service across Sydney",
      "Lienry is in service",
    ],
    "a figure saved": [
      "Lienry saves 30% on cleaning",
      "It saves owners 40% a year",
      "It cuts costs by 30%",
      "The drone reduces cleaning costs by 30%",
      "Owners save up to $2,000 a year",
      "Cleaning is 30% cheaper with Lienry",
      "12 hours saved every clean",
      "Costs 40% less than rope access",
      "A 30% reduction in cleaning costs",
      "Pays for itself in two years",
      "Up to 20% more energy from clean panels",
      "Cleaning bills down 25%",
      "Cuts cleaning time by half",
      "At half the cost of rope access",
      "Cleans in a third of the time",
      "A fraction of the cost of a crew",
      "Costs half as much as rope access",
      "Halve your cleaning costs",
      "Cut your cleaning bill in half",
      "Ten times faster than rope access",
      "3x cheaper than a crew",
      "Owners save thousands every year",
      "Cleaning bills fall by 30%",
      "Running costs fell 40% in the pilot",
      "Two-thirds cheaper than rope access",
      "It pays back within two years",
      "Owners spend forty per cent less on cleaning",
      "Lienry costs less than a rope crew",
      "Costs a fraction of rope access",
      "Panels produce eight per cent more after a clean",
      "Rope access costs twice as much",
    ],
    "a rating": [
      "Rated 4.9 stars by owners",
      "Five-star rated",
      "100% of owners would recommend it",
      "Recommended by 9 in 10 landlords",
      "Highly rated by strata managers",
      "Hundreds of happy owners",
      "97% of landlords recommend us",
      "Nine in ten owners recommend Lienry",
      "Owners rate Lienry 4.9",
      "4.9★ average from owners",
      "★★★★★ from Sydney landlords",
      "4.9/5 from 200 reviews",
      "Average rating: 4.9",
      "Owners love it",
    ],
    backing: [
      "Backed by Blackbird",
      "Partnered with UNSW",
      "Supported by ARENA",
      "As seen in the Australian Financial Review",
      "Funded by the state government",
      "A UNSW spin-out",
      "Featured in TechCrunch",
      "In partnership with a major builder",
      "Grant from the NSW government",
      "Our investors include two funds",
      "Part of the Startmate accelerator",
      "A Blackbird portfolio company",
      "Our seed round was led by Square Peg",
      "Lienry has raised two million dollars in seed funding",
      "Our backers include two of Australia's top funds",
      "Venture-backed and growing",
      "Lienry won a government grant",
      "In collaboration with the University of Sydney",
    ],
    regulator: [
      "Approved by the Civil Aviation Safety Authority",
      "Licensed by CASA",
      "CASA approved our operations",
      "Our pilots hold a RePL",
      "Holds a ReOC",
      "Certified for commercial flight",
      "Authorised under Part 101",
      "Cleared by CASA for night flight",
      "Compliant with CASA rules",
      "Permitted to fly over people",
      "CASA compliant",
      "Fully CASA-certified",
      "Meets CASA requirements",
      "Complies with all aviation safety rules",
      "Our pilots are fully licensed",
      "Our pilots hold remote pilot licences",
      "Our pilots hold RePLs",
      "Lienry holds a remote operator certificate",
      "Signed off by the regulator",
      "Meets every CASA rule",
      "We operate under a CASA exemption",
      "Fully legal to fly in Sydney",
    ],
  },
  honestFixtures: [
    "We do not claim any approvals.",
    "Investor enquiries",
    "Investors: we are raising a pre-seed round",
    "Our founder personally replies to investor enquiries.",
    "Homeowners, landlords, commercial pilot buildings and investors.",
    "Pricing is still being finalised, so the calculator makes no comparison.",
    "8–9% energy reduction at most operational Australian solar farms studied, from dust",
    "Soiling reduced global solar power production by at least 3–4% in 2018",
    "UNSW modelling found reductions of 8–9% at most operational Australian solar farms.",
    "Exterior cleaned less than once a year",
    "Two passes per floor, down the facade",
    "The building is scanned before the first clean, and re-scanned every two days",
    "Yes and Partly: a Yes counts in full and a Partly counts half",
    "The drone washes each panel in one pass.",
    "The Lienry drone washing solar panels on a metal roof, the washed half of the array wet and dark",
    "A record of what was cleaned and when",
    "Year one to year ten",
    "Your property, cleaned by drone. We bring everything.",
    "Panels washed at the pressure set for solar glass.",
    "A pilot in preparation, with nothing in service yet.",
    "Return to the dock or the trailer, with what was cleaned on record.",
    "No. Everything on this site describes the design, and none of it is in service yet.",
    "Is Lienry in service yet?",
    "None of the system is in service at any site.",
    "Lienry is pre-launch, and nothing described in it is in service.",
    "The software follows the clean live on a 3D model of the building.",
    "You own a rental in Sydney and live overseas.",
    "With no increase, the ten-year total is ten times what you pay now.",
    "A Yes counts in full and a Partly counts half.",
    "What the regulator counts: suitable homes with rooftop solar.",
    "Site requirements are still being finalised.",
    "The pump is rated for solar glass.",
    "We are now working on the pilot.",
    "A pilot would need to meet CASA's rules before any flight.",
    "We recommend booking a call first.",
    "Each later year is the year before, raised by the yearly increase you enter.",
    "What the round funds: building the system and running the Sydney pilot.",
    "Investors in hardware, property technology or automation.",
    "On commercial buildings it re-scans every two days and cleans when the scan says so.",
    "We are pre-launch and getting ready for our first cleans in Sydney.",
    "Photos and a video of every clean",
    "Scan, set zones and pressure, and watch every wash live.",
    "Neither tells you who looks after the panels on a rented home.",
    "The amount on a panel rises and falls.",
  ],
  // Checks 11 and 13 proved on pages of their own before any route loads (exit 2 otherwise): check 11 must
  // read a claim wherever a visitor meets it (`claim`: across an inline-block or inline-flex run, in a flex
  // tile, across a <br>, through a soft hyphen, in ::after content and split from its box's text by it, in
  // a <noscript>, in a share tag, in structured data whatever its names' form (a term its @context defines
  // too) and in microdata, in a coded screen's aria-label, the joins in a hidden state: a closed <details>,
  // a [hidden] box, and the joins of a shown box with its hidden part: a closed answer with its question, a
  // label hidden until hover with its figure, a [hidden] line with its card) and pass the honest lines
  // beside them; check 13 must fail a light chip's faint ink on a dark screen, a translucent light chip
  // with muted ink on a night screen, an opaque chip faded to 0.55, a faint tag on a screen that floats for
  // ever, one fading for ever with a negative delay and one after a 30s delay, a screen or a box around it
  // faded to 0.45 (by opacity or an opacity() filter, a screen with its own ground or none), a box around
  // a band breathing between 0.5 and 0.55 for ever and a 20-stop chip whose last stops are white on a
  // 20-stop night gradient, and pass a dark chip with white ink on a white screen, a translucent light
  // chip with dark ink on night, a readable tag on a floating screen and one on a screen, or in a band,
  // fading in.
  readingFixtures: {
    11: [
      { name: "inline-block run", claim: true, body: '<p>Costs 40% <span style="display:inline-block">less than</span> rope access.</p>' },
      { name: "inline-flex link", claim: true, body: '<p>The team <a href="#x" style="display:inline-flex">has cleaned</a> 120 buildings.</p>' },
      { name: "flex tile", claim: true, body: '<div style="display:flex;gap:8px"><span>Over 300 panels</span><span>serviced</span></div>' },
      { name: "line break", claim: true, body: "<h3>Twelve towers<br>washed in a month</h3>" },
      { name: "soft hyphen", claim: true, body: "<p>Lienry is accre&shy;dited.</p>" },
      { name: "::after content", claim: true, body: '<style>.fx-after::after { content: " Five-star rated"; }</style><p class="fx-after">Panels</p>' },
      { name: "noscript", claim: true, body: "<noscript><p>Backed by Blackbird</p></noscript>" },
      { name: "share image alt", claim: true, head: '<meta property="og:image:alt" content="Licensed by CASA">' },
      { name: "site name", claim: true, head: '<meta property="og:site_name" content="Lienry Drones, a UNSW spin-out">' },
      { name: "structured rating", claim: true, head: '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Lienry Drones","aggregateRating":{"@type":"AggregateRating","ratingValue":4.9,"reviewCount":212}}</script>' },
      { name: "structured funder", claim: true, head: '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Lienry Drones","funder":"Blackbird Ventures"}</script>' },
      { name: "coded screen's aria-label", claim: true, body: '<div data-demo role="img" aria-label="Lienry has cleaned 120 buildings"><span>Demo data</span></div>' },
      { name: "flex tile in a closed <details>", claim: true, body: '<details><summary>About the pilot</summary><div style="display:flex;gap:8px"><span>Over 600 homes</span><span>washed</span></div></details>' },
      { name: "inline-block link in a closed <details>", claim: true, body: '<details><summary>What will owners pay?</summary><p>Owners spend 30% <a class="link" href="#x" style="display:inline-block">less on cleaning</a>.</p></details>' },
      { name: "inline-flex run in a [hidden] box", claim: true, body: '<div hidden><p>The crew <a href="#x" style="display:inline-flex">has serviced</a> 90 towers.</p></div>' },
      { name: "::after content split from its box's text", claim: true, body: '<style>.fx-split::after { content: " 70 strata managers"; }</style><p class="fx-split">Used by</p>' },
      { name: "structured data in full addresses", claim: true, head: '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Lienry Drones","https://schema.org/memberOf":{"@type":"https://schema.org/Organization","https://schema.org/name":"Example Group"}}</script>' },
      { name: "structured data under a prefix", claim: true, head: '<script type="application/ld+json">{"@context":{"s":"https://schema.org/"},"@type":"s:Organization","s:name":"Lienry Drones","s:memberOf":{"@type":"s:Organization","s:name":"Example Group"}}</script>' },
      { name: "microdata rating", claim: true, body: '<div itemscope itemtype="https://schema.org/AggregateRating"><meta itemprop="ratingValue" content="4.9"><meta itemprop="reviewCount" content="212"></div>' },
      { name: "closed <details>: its question and its answer", claim: true, body: "<details><summary>Over 600 homes</summary><p>washed in the pilot so far.</p></details>" },
      { name: "closed <details>: a figure in the answer, its words in the question", claim: true, body: "<details><summary>Used by</summary><p>60 councils</p></details>" },
      { name: "closed <details> inside a shown flex tile", claim: true, body: '<div style="display:flex;gap:8px"><span>Over 600</span><details><summary>homes</summary><span>washed in the pilot</span></details></div>' },
      { name: "stat tile, its label display:none until hover or focus", claim: true, body: '<style>.fx-tile .fx-lbl { display: none; } .fx-tile:hover .fx-lbl, .fx-tile:focus-within .fx-lbl { display: block; }</style><a href="#x" class="fx-tile" style="display:flex;flex-direction:column"><span>600+</span><span class="fx-lbl">homes washed in the pilot</span></a>' },
      { name: "stat tile, its label visibility:hidden until hover", claim: true, body: '<style>.fx-tile2 .fx-lbl2 { visibility: hidden; } .fx-tile2:hover .fx-lbl2 { visibility: visible; }</style><div class="fx-tile2" style="display:flex;flex-direction:column"><span>450+</span><span class="fx-lbl2">roofs cleaned in the pilot</span></div>' },
      { name: "card with a [hidden] line", claim: true, body: '<div style="display:flex;flex-direction:column"><h3>Over 300 towers</h3><p hidden>serviced in the pilot</p></div>' },
      { name: "structured data, a term its @context defines", claim: true, head: '<script type="application/ld+json">{"@context":{"@vocab":"https://schema.org/","partOf":"memberOf"},"@type":"Organization","name":"Lienry Drones","partOf":{"@type":"Organization","name":"Example Group"}}</script>' },
      { name: "structured data, an expanded term definition", claim: true, head: '<script type="application/ld+json">{"@context":{"s":"https://schema.org/","affiliation2":{"@id":"s:memberOf"}},"@type":"s:Organization","s:name":"Lienry Drones","affiliation2":{"@type":"s:Organization","s:name":"Example Alliance"}}</script>' },
      { name: "coded screen's own data", claim: false, body: "<div data-demo><span>Demo data</span><p>0 of 320 panels washed</p></div>" },
      { name: "share image alt", claim: false, head: '<meta property="og:image:alt" content="Lienry Drones. Clean exteriors. Nobody up a ladder.">' },
      { name: "flex row", claim: false, body: '<div style="display:flex;gap:8px"><span>Design intent</span><span>Pre-launch</span></div>' },
      { name: "flex row in a closed <details>", claim: false, body: '<details><summary>Where is it now?</summary><div style="display:flex;gap:8px"><span>Design intent</span><span>Pre-launch</span></div></details>' },
      { name: "structured organisation under a prefix", claim: false, head: '<script type="application/ld+json">{"@context":{"s":"https://schema.org/"},"@type":"s:Organization","s:name":"Lienry Drones","s:url":"https://www.lienrydrones.com"}</script>' },
      { name: "closed <details>, an honest question and answer", claim: false, body: "<details><summary>Where is it now?</summary><p>Lienry is pre-launch. Nothing is in service.</p></details>" },
      { name: "tile, its label display:none until hover", claim: false, body: '<style>.fx-tile3 .fx-lbl3 { display: none; } .fx-tile3:hover .fx-lbl3 { display: block; }</style><a href="#x" class="fx-tile3" style="display:flex;flex-direction:column"><span>Six</span><span class="fx-lbl3">surfaces in the design</span></a>' },
      { name: "structured organisation, a term its @context defines", claim: false, head: '<script type="application/ld+json">{"@context":{"@vocab":"https://schema.org/","site":"url"},"@type":"Organization","name":"Lienry Drones","site":"https://www.lienrydrones.com"}</script>' },
    ],
    13: [
      { name: "light chip with faint ink on a dark screen", fails: true, body: '<section data-band><div data-demo style="background:#111a22;padding:24px;width:320px"><span style="background:#fff;color:#c8c8c8;padding:2px 6px">Demo data</span><p style="color:#fff">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "dark chip with white ink on a white screen", fails: false, body: '<section data-band><div data-demo style="background:#fff;padding:24px;width:320px"><span style="background:#111a22;color:#fff;padding:2px 6px">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "faint tag on a screen that floats for ever", fails: true, body: '<style>@keyframes fx-float { from { translate: 0 0; } to { translate: 0 -3px; } }</style><section data-band><div data-demo style="background:#fff;padding:24px;width:320px;animation:fx-float 3s ease-in-out infinite alternate"><span style="color:#aaa">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "readable tag on a screen that floats for ever", fails: false, body: '<style>@keyframes fx-float { from { translate: 0 0; } to { translate: 0 -3px; } }</style><section data-band><div data-demo style="background:#fff;padding:24px;width:320px;animation:fx-float 3s ease-in-out infinite alternate"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "translucent light chip with muted ink on a night screen", fails: true, body: '<section data-band><div data-demo style="background:#111a22;padding:24px;width:320px"><span style="background:rgba(255,255,255,0.6);color:#52606e;padding:2px 6px">Demo data</span><p style="color:#fff">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "opaque white chip faded to 0.55 on a white screen", fails: true, body: '<section data-band><div data-demo style="background:#fff;padding:24px;width:320px"><span style="background:#fff;color:#52606e;padding:2px 6px;opacity:0.55">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "translucent light chip with dark ink on a night screen", fails: false, body: '<section data-band><div data-demo style="background:#111a22;padding:24px;width:320px"><span style="background:rgba(255,255,255,0.9);color:#111a22;padding:2px 6px">Demo data</span><p style="color:#fff">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "tag fading for ever with a negative delay", fails: true, body: '<style>@keyframes fx-breathe { from { opacity: 0.55; } to { opacity: 0.6; } }</style><section data-band><div data-demo style="background:#fff;padding:24px;width:320px"><span style="color:#52606e;display:inline-block;animation:fx-breathe 3s ease-in-out -3s infinite alternate">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "a transparent screen at opacity 0.45 on a white band", fails: true, body: '<section data-band style="background:#fff"><div data-demo style="padding:24px;width:320px;opacity:0.45"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "a wrapper at opacity 0.45 around a transparent screen", fails: true, body: '<section data-band style="background:#fff"><div style="opacity:0.45"><div data-demo style="padding:24px;width:320px"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "a white screen with filter: opacity(0.45)", fails: true, body: '<section data-band style="background:#fff"><div data-demo style="background:#fff;padding:24px;width:320px;filter:opacity(0.45)"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "a wrapper with filter: opacity(0.45) around a white screen", fails: true, body: '<section data-band style="background:#fff"><div style="filter:opacity(0.45)"><div data-demo style="background:#fff;padding:24px;width:320px"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "a white screen at opacity 0.45", fails: true, body: '<section data-band style="background:#fff"><div data-demo style="background:#fff;padding:24px;width:320px;opacity:0.45"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "a 20-stop translucent chip whose last stops are white, with white ink, on a 20-stop night gradient screen", fails: true, body: '<section data-band style="background:#fff"><div data-demo style="background-image:linear-gradient(180deg, rgb(17,26,34) 0.0%, rgb(18,27,35) 5.26%, rgb(19,28,36) 10.53%, rgb(20,29,37) 15.79%, rgb(21,30,38) 21.05%, rgb(22,31,39) 26.32%, rgb(23,32,40) 31.58%, rgb(24,33,41) 36.84%, rgb(25,34,42) 42.11%, rgb(26,35,43) 47.37%, rgb(27,36,44) 52.63%, rgb(28,37,45) 57.89%, rgb(29,38,46) 63.16%, rgb(30,39,47) 68.42%, rgb(31,40,48) 73.68%, rgb(32,41,49) 78.95%, rgb(33,42,50) 84.21%, rgb(34,43,51) 89.47%, rgb(35,44,52) 94.74%, rgb(36,45,53) 100.0%);padding:24px;width:320px"><span style="background-image:linear-gradient(90deg, rgba(17,26,34,0.95) 0.0%, rgba(17,26,34,0.95) 5.26%, rgba(17,26,34,0.95) 10.53%, rgba(17,26,34,0.95) 15.79%, rgba(17,26,34,0.95) 21.05%, rgba(17,26,34,0.95) 26.32%, rgba(17,26,34,0.95) 31.58%, rgba(17,26,34,0.95) 36.84%, rgba(17,26,34,0.95) 42.11%, rgba(17,26,34,0.95) 47.37%, rgba(17,26,34,0.95) 52.63%, rgba(17,26,34,0.95) 57.89%, rgba(17,26,34,0.95) 63.16%, rgba(17,26,34,0.95) 68.42%, rgba(17,26,34,0.95) 73.68%, rgba(17,26,34,0.95) 78.95%, rgba(255,255,255,0.95) 84.21%, rgba(255,255,255,0.95) 89.47%, rgba(255,255,255,0.95) 94.74%, rgba(255,255,255,0.95) 100.0%);color:#fff;padding:2px 6px;display:inline-block;width:200px">Demo data</span><p style="color:#fff">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "tag fading for ever after a 30s delay", fails: true, body: '<style>@keyframes fx-late { from { opacity: 0.55; } to { opacity: 0.6; } }</style><section data-band style="background:#fff"><div data-demo style="background:#fff;padding:24px;width:320px"><span style="color:#52606e;display:inline-block;animation:fx-late 3s ease-in-out 30s infinite alternate">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "a box around a transparent band breathing between 0.5 and 0.55 for ever", fails: true, body: '<style>@keyframes fx-dim { from { opacity: 0.5; } to { opacity: 0.55; } }</style><div style="animation:fx-dim 3s ease-in-out infinite alternate"><section data-band><div data-demo style="padding:24px;width:320px"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section></div>' },
      { name: "readable tag in a band a box around it fades in", fails: false, body: '<style>@keyframes fx-in2 { from { opacity: 0.6; } to { opacity: 1; } }</style><div style="animation:fx-in2 60s linear both"><section data-band><div data-demo style="padding:24px;width:320px"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section></div>' },
      { name: "readable tag on a screen fading in", fails: false, body: '<style>@keyframes fx-in { from { opacity: 0.2; } to { opacity: 1; } }</style><section data-band style="background:#fff"><div data-demo style="background:#fff;padding:24px;width:320px;animation:fx-in 60s linear both"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "a box around a transparent band breathing between 0.5 and 0.55 for 100000 turns, with no fill", fails: true, body: '<style>@keyframes fx-turns { from { opacity: 0.5; } to { opacity: 0.55; } }</style><div style="animation:fx-turns 3s ease-in-out 100000 alternate"><section data-band><div data-demo style="padding:24px;width:320px"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section></div>' },
      { name: "a box around a white band, its opacity() filter breathing between 0.45 and 0.5 for 100000 turns after a 30s delay", fails: true, body: '<style>@keyframes fx-turns2 { from { filter: opacity(0.45); } to { filter: opacity(0.5); } }</style><div style="animation:fx-turns2 3s ease-in-out 30s 100000 alternate"><section data-band style="background:#fff"><div data-demo style="padding:24px;width:320px"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section></div>' },
      { name: "a tag fading between 0.55 and 0.6 for 100000 turns, with no fill", fails: true, body: '<style>@keyframes fx-turns3 { from { opacity: 0.55; } to { opacity: 0.6; } }</style><section data-band><div data-demo style="padding:24px;width:320px"><span style="color:#52606e;display:inline-block;animation:fx-turns3 3s ease-in-out 100000 alternate">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "a box around a transparent band held paused at 0.55 (a 10s fade from 0.55 to 1)", fails: true, body: '<style>@keyframes fx-held { from { opacity: 0.55; } to { opacity: 1; } }</style><div style="animation:fx-held 10s linear paused both"><section data-band><div data-demo style="padding:24px;width:320px"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section></div>' },
      { name: "a box around a white band, its opacity() filter held paused at 0.45 (a 10s fade to 1)", fails: true, body: '<style>@keyframes fx-held2 { from { filter: opacity(0.45); } to { filter: opacity(1); } }</style><div style="animation:fx-held2 10s linear paused both"><section data-band style="background:#fff"><div data-demo style="padding:24px;width:320px"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section></div>' },
      { name: "a tag held paused at 0.55 (a 10s fade from 0.55 to 1)", fails: true, body: '<style>@keyframes fx-held3 { from { opacity: 0.55; } to { opacity: 1; } }</style><section data-band><div data-demo style="padding:24px;width:320px"><span style="color:#52606e;display:inline-block;animation:fx-held3 10s linear paused both">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "readable tag in a band a box around it fades in from 0.55 over an hour", fails: false, body: '<style>@keyframes fx-hour { from { opacity: 0.55; } to { opacity: 1; } }</style><div style="animation:fx-hour 3600s linear both"><section data-band><div data-demo style="padding:24px;width:320px"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section></div>' },
      { name: "readable tag on a screen held paused part way through its fade in", fails: false, body: '<style>@keyframes fx-held4 { from { opacity: 0.2; } to { opacity: 1; } }</style><section data-band style="background:#fff"><div data-demo style="background:#fff;padding:24px;width:320px;animation:fx-held4 10s linear -9.5s paused both"><span style="color:#52606e">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "a tag breathing between 1 and 0.86 for ever, a box around its band fading for two 600s turns to settle at 0.87", fails: true, body: '<style>@keyframes fx-breathe1 { from { opacity: 1; } to { opacity: 0.86; } } @keyframes fx-settle1 { 0%, 99% { opacity: 1; } 100% { opacity: 0.87; } }</style><div style="animation:fx-settle1 600s linear 2 forwards"><section data-band style="background:#fff"><div data-demo style="padding:24px;width:320px"><span style="color:#52606e;display:inline-block;animation:fx-breathe1 3s linear infinite alternate">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section></div>' },
      { name: "a tag breathing between 1 and 0.86 for ever, a box inside its screen fading for two 600s turns to settle at 0.87", fails: true, body: '<style>@keyframes fx-breathe2 { from { opacity: 1; } to { opacity: 0.86; } } @keyframes fx-settle2 { 0%, 99% { opacity: 1; } 100% { opacity: 0.87; } }</style><section data-band style="background:#fff"><div data-demo style="padding:24px;width:320px"><span style="display:inline-block;animation:fx-settle2 600s linear 2 forwards"><span style="color:#52606e;display:inline-block;animation:fx-breathe2 3s linear infinite alternate">Demo data</span></span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "readable tag breathing between 1 and 0.97 for ever, a box around its band fading for two 600s turns to settle at 0.97", fails: false, body: '<style>@keyframes fx-breathe3 { from { opacity: 1; } to { opacity: 0.97; } } @keyframes fx-settle3 { 0%, 99% { opacity: 1; } 100% { opacity: 0.97; } }</style><div style="animation:fx-settle3 600s linear 2 forwards"><section data-band style="background:#fff"><div data-demo style="padding:24px;width:320px"><span style="color:#52606e;display:inline-block;animation:fx-breathe3 3s linear infinite alternate">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section></div>' },
      { name: "a tag standing at 0.5 for the first half of a 600s fade in, beside a 3-turn move after a 30s delay", fails: true, body: '<style>@keyframes fx-flat { 0%, 50% { opacity: 0.5; } 100% { opacity: 1; } } @keyframes fx-nudge { from { translate: 0 0; } to { translate: 1px 0; } }</style><section data-band style="background:#fff"><div data-demo style="padding:24px;width:320px"><span style="color:#52606e;display:inline-block;animation:fx-flat 600s linear forwards, fx-nudge 3s linear 30s 3">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
      { name: "a tag standing at 0.5 for the first half of a 600s fade in, beside an endless move after a 30s delay", fails: true, body: '<style>@keyframes fx-flat { 0%, 50% { opacity: 0.5; } 100% { opacity: 1; } } @keyframes fx-nudge { from { translate: 0 0; } to { translate: 1px 0; } }</style><section data-band style="background:#fff"><div data-demo style="padding:24px;width:320px"><span style="color:#52606e;display:inline-block;animation:fx-flat 600s linear forwards, fx-nudge 3s linear 30s infinite">Demo data</span><p style="color:#111a22">Clean in progress</p></div><p>The cards are illustrative interfaces with demo data.</p></section>' },
    ],
  },
  // Check 47: the words a stat's figure keeps around it in a note (its sentence or cell) where its label is
  // not set out whole: its date, its scope and its hedge, each matched at a word's start, in any case.
  // Each is a phrase, so a scope keeps its words together ("suitable Australian homes", not "suitable"
  // somewhere and "Australia" elsewhere), and the hedge is listed with the date ("even with optimised
  // cleaning").
  statQualifiers: {
    "iea-soiling": ["global", "average"],
    "unsw-soiling": ["at most", "Australian solar farms"],
    "joule-soiling": ["global revenue", "in 2018", "even with optimised cleaning"],
    "cer-rooftop": ["suitable Australian homes"],
    "abs-renting": ["occupied private dwellings"],
  },
  // Check 47: words that turn a qualifier round when they stand up to three words before it.
  statNegators: ["not", "no", "never", "unlike", "rather than", "instead of", "beyond", "above", "below", "except", "excluding", "more than", "less than", "over", "under"],
  // Checks 13, 14 and 21: the software window (24 December 2026). It stands over one of three aerial photos, the only
  // photographs the owner has allowed, with six steps and a still for each at three sizes. Its credit is a term
  // of the photos' licence, so it stands beneath every window.
  windowPhotos: ["example-property.webp", "example-apartment-block.webp", "example-solar-farm.webp"],
  windowSteps: ["Find", "Outline", "Detect", "Scan", "Clean", "Report"],
  // The property each page's window shows first, by the first part of its stills' names: a house on the homes and shared
  // pages, the apartment block on /commercial and the solar farm on /solar (the owner's briefs, 25 December 2026).
  windowScenes: { "/homes-and-rentals": "step", "/solar": "farm", "/commercial": "block", "/platform": "step", "/download": "step" },
  windowStills: ["find", "outline", "detect", "scan", "clean", "report"].flatMap((s) => ["1200", "2160", "tall"].flatMap((w) => [`step-${s}-${w}.webp`, `block-${s}-${w}.webp`, `farm-${s}-${w}.webp`])),
  windowCredit: "© State of New South Wales (Spatial Services, a business unit of the Department of Customer Service NSW). For current information go to spatial.nsw.gov.au",
  // Check 13: moments of the solution hero's story (ms) at which its card is held and audited: every 500ms of
  // its 12s loop, from the finished state it opens on, through the scan, the choice and the wash, so the gate
  // judges every scene a visitor could see on every run.
  heroMoments: Array.from({ length: 24 }, (_, k) => k * 500),
  // Where the coded demos are (check 13): the home page carries no window. `screens` is the fewest [data-demo]
  // screens a route shows at rest at either width, its window or request panel among them (the home page's
  // reasons show theirs only when a card opens).
  demos: {
    "/": { screens: 6 },
    // One small card of the second chapter is left out on phones.
    "/platform": { windows: 1, screens: 10, phone: 9 },
    "/commercial": { windows: 1, screens: 4 },
    "/homes-and-rentals": { windows: 1, apps: 1, screens: 5 },
    "/solar": { windows: 1, screens: 4 },
    // The two rows leave a card out each on phones.
    "/download": { windows: 1, screens: 8, phone: 6 },
  },
  // Check 21: the effects a scroll may drive, by the marker on what moves, what they may change, and the
  // block they may sit in (the home hero's film band; anywhere else in <main>).
  scrollLinked: [
    { on: "[data-scroll-lit]", inside: true, props: ["color"] },
    { on: "[data-hero-exit]", band: "[data-tone='film']", props: ["transform", "translate", "scale", "opacity"] },
    { on: "[data-scroll-settle]", props: ["transform", "translate", "scale"], picture: true },
  ],
  // Check 45 (CLAUDE.md "Intro"): the intro's session key (INTRO_SEEN_KEY in src/lib/intro.ts), its
  // overlay, and how long after the navigation it may still be playing by itself (WCAG 2.2.2's five
  // seconds; it is built to end at about 4.2s from the first paint).
  introKey: "lienry:intro-seen",
  introOverlay: "[data-intro-overlay]",
  introMaxMs: 5000,
  // Check 46 (CLAUDE.md "Page entrances"): the longest the new page's entrance may run, and the footer
  // link it follows from / to a page reached at an anchor.
  pageEnterMaxMs: 300,
  pageEnterAnchor: "/platform#tether",
  // D2 check 33: words that would turn the visitor's own figures into a Lienry claim.
  calcClaims: /\b(sav(e|es|ing|ings)|ROI|payback|cheaper|less than|compared|with Lienry|Lienry('s)? (cost|price|fee))/i,
};

const CHECKS = {
  5: "shapes and effects",
  6: "two families",
  7: "type",
  8: "case and alignment",
  9: "italics",
  10: "no eyebrows",
  11: "no claims, figures",
  12: "no Concept render captions",
  13: "coded demos labelled",
  14: "manifest media",
  21: "motion",
  22: "titles and links",
  23: "no placeholders",
  24: "one label per enquiry route",
  26: "no orphaned last word",
  29: "labels only in UI and the header",
  33: "the calculator",
  41: "hover clips",
  44: "references never load",
  45: "first-visit intro",
  46: "page entrances",
  47: "notes figures",
  49: "two ways to clean",
};
// Checks that run with the motion passes (--no-motion skips them).
const MOTION_CHECKS = new Set(["21", "41", "45", "46"]);

function usage() {
  console.log(`Usage: node scripts/check-rules.mjs <baseUrl> [route ...] [options]

Runs the rule checks (5-14, 21-24, 26, 29, 33, 41, 44 to 47 and 49) against a served build.

  <baseUrl>          the served build, e.g. http://localhost:3000 (default)
  route              one or more routes (default: every page and note, scripts/routes.mjs, and ${NOT_FOUND}, the 404 page)
  --widths 1440,390  viewport widths (1440x900 and 390x844 by default; 1024 and 768 are known too)
  --json <file>      also write the full report as JSON
  --no-sweep         skip the tab, disclosure and filter state sweeps
  --no-motion        skip the motion passes (checks 21, 41 and 45), which load every route again
  --inject <file.js> add the file's source as an init script, after the page library, on every page
                     the script opens (all passes): a self-test that breaks a rule on purpose`);
}

function fail(message, showUsage = false) {
  console.error(message);
  if (showUsage) usage();
  process.exit(2);
}

// Check 11's fixtures, before any page loads: at least three claims of each kind (work done, a figure
// saved, a rating, backing, a regulator's say-so), each caught by a pattern of its kind, and every honest
// line passed.
{
  const meets = (t, pred) =>
    SPEC.banned.some(([name, re, kind]) => {
      if (!pred(name, kind)) return false;
      re.lastIndex = 0;
      const hit = re.test(t);
      re.lastIndex = 0;
      return hit;
    });
  const problems = [];
  for (const kind of ["work done", "a figure saved", "a rating", "backing", "regulator"]) {
    const list = SPEC.claimFixtures[kind] ?? [];
    if (list.length < 3) problems.push(`${list.length} fixture${list.length === 1 ? "" : "s"} of ${kind} (three at least)`);
    const missed = list.filter((t) => !meets(t, (_, k) => k === kind));
    if (missed.length) problems.push(`its ${kind} patterns miss ${missed.map((t) => `"${t}"`).join(", ")}`);
  }
  const flagged = SPEC.honestFixtures.filter((t) => meets(t, () => true));
  if (flagged.length) problems.push(`its patterns flag honest lines ${flagged.map((t) => `"${t}"`).join(", ")}`);
  if (problems.length) fail(`Check 11's fixtures fail: ${problems.join("; ")}.`);
}

function parseArgs(argv) {
  const opts = { base: "http://localhost:3000", routes: [], widths: [1440, 390], json: null, sweep: true, motion: true, inject: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = () => {
      const eq = a.indexOf("=");
      if (eq > 0) return a.slice(eq + 1);
      if (i + 1 >= argv.length) fail(`${a} needs a value.`);
      return argv[++i];
    };
    if (a === "--help" || a === "-h") {
      usage();
      process.exit(0);
    } else if (a.startsWith("--widths")) opts.widths = value().split(",").map((w) => Number(w.trim()));
    else if (a.startsWith("--json")) opts.json = value();
    else if (a.startsWith("--inject")) {
      const file = path.resolve(value());
      try {
        opts.inject = { file, content: readFileSync(file, "utf8") };
      } catch (err) {
        fail(`Cannot read --inject ${file} (${String(err.message).split("\n")[0]}).`);
      }
    } else if (a === "--no-sweep") opts.sweep = false;
    else if (a === "--no-motion") opts.motion = false;
    else if (a.startsWith("--")) fail(`Unknown option ${a}.`, true);
    else if (/^https?:\/\//.test(a)) opts.base = a.replace(/\/+$/, "");
    else if (a.startsWith("/")) opts.routes.push(a);
    else fail(`Unexpected argument ${a}: pass a base URL (http://...) and routes starting with /.`, true);
  }
  for (const w of opts.widths) if (!Number.isFinite(w) || w < 200) fail(`Bad width ${w}.`);
  if (!opts.routes.length) opts.routes = ROUTES;
  return opts;
}

// Playwright from this project first, then a global install (NODE_PATH, npm root -g, the known path).
function loadChromium() {
  const require = createRequire(import.meta.url);
  const attempt = (id) => {
    try {
      return require(id);
    } catch {
      return null;
    }
  };
  let playwright = attempt("playwright");
  if (!playwright) {
    const roots = new Set((process.env.NODE_PATH ?? "").split(path.delimiter).filter(Boolean));
    try {
      roots.add(execSync("npm root -g", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim());
    } catch {
      // npm is not on the PATH; the known location below still applies.
    }
    roots.add("/opt/node22/lib/node_modules");
    for (const root of roots) {
      playwright = attempt(path.join(root, "playwright"));
      if (playwright) break;
    }
  }
  if (!playwright) {
    fail("Playwright was not found in this project or globally.\nInstall it with: npm i -D playwright && npx playwright install chromium");
  }
  return playwright.chromium;
}

// The content modules, compiled with the project's own TypeScript so the checks compare against the
// copy the site renders (pages.ts imports ./home without an extension, which plain Node cannot load).
function loadContent() {
  const require = createRequire(path.join(ROOT, "package.json"));
  // The site's address as the build saw it: Next's own .env loading, so a NEXT_PUBLIC_SITE_URL set in
  // .env.local reaches src/lib/site.ts here too (check 22).
  try {
    require("@next/env").loadEnvConfig(ROOT, false, { info() {}, error: console.error });
  } catch {
    // No @next/env: the process environment alone.
  }
  let ts;
  try {
    ts = require("typescript");
  } catch {
    return { error: "typescript is not installed in this project" };
  }
  const cache = new Map();
  const load = (file) => {
    if (cache.has(file)) return cache.get(file).exports;
    const js = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }, fileName: file }).outputText;
    const mod = { exports: {} };
    cache.set(file, mod);
    const localRequire = (spec) => {
      const base = spec.startsWith("@/") ? path.join(ROOT, "src", spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(file), spec) : null;
      if (base) for (const ext of ["", ".ts", ".tsx", "/index.ts"]) if (existsSync(base + ext) && statSync(base + ext).isFile()) return load(base + ext);
      return require(spec);
    };
    new Function("exports", "require", "module", "__filename", "__dirname", js)(mod.exports, localRequire, mod, file, path.dirname(file));
    return mod.exports;
  };
  // Each module is read directly when it exists. Before the content split (F0.1) everything lived in
  // home.ts and pages.ts, so a module that is not there yet falls back to the file that held it.
  const loadErrors = [];
  const tryLoad = (rel) => {
    const file = path.join(ROOT, rel);
    if (!existsSync(file)) return null;
    try {
      return load(file);
    } catch (err) {
      loadErrors.push(`${rel}: ${String(err.message).split("\n")[0]}`);
      return null;
    }
  };
  const home = tryLoad("src/content/home.ts");
  const pages = tryLoad("src/content/pages.ts");
  const faqMod = tryLoad("src/content/faq.ts") ?? pages;
  const company = tryLoad("src/content/company.ts") ?? pages;
  const homes = tryLoad("src/content/homes.ts") ?? home;
  const commercial = tryLoad("src/content/commercial.ts") ?? home;
  const stats = tryLoad("src/content/stats.ts");
  const calculator = tryLoad("src/content/calculator.ts");
  const site = tryLoad("src/lib/site.ts");
  // Tolerant getters: a path that is not there is recorded, and only the check that needs it fails.
  const missing = [];
  const get = (f, name) => {
    try {
      const v = f();
      if (v === undefined) missing.push(name);
      return v ?? null;
    } catch {
      missing.push(name);
      return null;
    }
  };
  // The one FAQ bank (faq.ts, faqItems); before the split, platformFaq.items in pages.ts.
  const faq = (id) => get(() => (faqMod.faqItems ?? faqMod.platformFaq.items).find((q) => q.id === id)?.a, `faq ${id}`);
  const honest = get(() => company.companyPage.values.items.find((v) => /honest by default/i.test(v.title))?.body, "company honest");
  const pageTitles = get(() => site.pageTitles, "site.pageTitles");
  // Design facts are deleted at integration: their absence is not a failure (a non-stat numeral is).
  let designFacts = null;
  try {
    designFacts = commercial?.designFacts ?? null;
  } catch {
    designFacts = null;
  }
  return {
    // Checks 6 and 9: the footer tagline, the one run of Inter italic.
    tagline: get(() => site.footer.tagline, "site.footer.tagline"),
    // Check 22: every route's tab title, as src/lib/site.ts builds it, its share card's title, and the
    // site's address.
    titles: get(() => Object.fromEntries(Object.keys(site.pageTitles).map((route) => [route, site.pageTitle(route)])), "site.pageTitle"),
    shareTitles: pageTitles,
    siteUrl: get(() => site.siteUrl, "site.siteUrl"),
    // Check 11: the allowed sentences.
    allowed: [
      ["the FAQ answer to What will it cost?", faq("cost")],
      ["the Honest by default rule", honest],
      ["the cited note", SPEC.citedNote],
      ["the aerial photo's owner", "Spatial Services, a business unit of the Department of Customer Service NSW"],
    ].filter(([, text]) => text),
    approvals: [SPEC.approvalsPhrase, honest].filter(Boolean),
    stats: get(() => [...stats.solarStats, ...stats.australiaStats], "stats.solarStats and stats.australiaStats") ?? [],
    designFacts,
    appNote: get(() => homes.requestPanel.note, "homes.requestPanel.note"),
    // Check 47: the figures a note's body may carry (each stat's value whole, and the digit-bearing
    // tokens of its label), the blocks a note may quote whole (a stat's detail or source, the
    // calculator's two output labels), and the stat ids notes.ts may name.
    noteFigures: get(() => {
      const all = [...stats.solarStats, ...stats.australiaStats];
      return {
        values: all.map((s) => s.value),
        labels: all.map((s) => s.label),
        verbatim: all.flatMap((s) => [s.detail, s.source]).concat(calculator.calculatorCopy.outputs.five, calculator.calculatorCopy.outputs.ten),
      };
    }, "notes figures: stats and calculatorCopy.outputs"),
    statIds: get(() => [...stats.solarStats, ...stats.australiaStats].map((s) => s.id), "notes figures: stat ids") ?? [],
    statQualifiers: SPEC.statQualifiers,
    missing,
    loadErrors,
  };
}

// Which checks need which content path (a missing path fails only those checks).
const NEEDS = [
  [/^faq |^company honest|^stats/, 11],
  [/^homes\.requestPanel/, 13],
  [/^site\.(pageTitle|siteUrl)/, 22],
  [/^site\.footer\.tagline/, 6],
  [/^site\.footer\.tagline/, 9],
  [/^notes figures/, 47],
];

// ---------------------------------------------------------------------------------------------------
// In-page library, installed on every document with addInitScript. Everything it needs is inside it.
// ---------------------------------------------------------------------------------------------------
function pageLib() {
  const R = (window.__p7rules = { cfg: {} });
  const clean = (s, n = 0) => {
    const t = (s || "").replace(/\s+/g, " ").trim();
    return n && t.length > n ? `${t.slice(0, n - 1)}…` : t;
  };
  // Curly quotes to straight ones, so copy compares whatever the markup used.
  const single = new RegExp(`[${String.fromCharCode(0x2018, 0x2019)}]`, "g");
  const double = new RegExp(`[${String.fromCharCode(0x201c, 0x201d)}]`, "g");
  const quotes = (s) => s.replace(single, "'").replace(double, '"');
  R.configure = (cfg) => {
    R.cfg = cfg;
    return true;
  };

  const colourCache = new Map();
  let ctx2d = null;
  const rgba = (colour) => {
    if (!colour || colour === "transparent") return [0, 0, 0, 0];
    if (colourCache.has(colour)) return colourCache.get(colour);
    if (!ctx2d) {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      ctx2d = c.getContext("2d", { willReadFrequently: true });
    }
    ctx2d.clearRect(0, 0, 1, 1);
    ctx2d.fillStyle = "rgba(0, 0, 0, 0)";
    ctx2d.fillStyle = colour;
    ctx2d.fillRect(0, 0, 1, 1);
    const d = ctx2d.getImageData(0, 0, 1, 1).data;
    const out = [d[0], d[1], d[2], d[3] / 255];
    colourCache.set(colour, out);
    return out;
  };
  const alphaOf = (c) => rgba(c)[3];
  const same = (a, b) => {
    const x = rgba(a);
    const y = rgba(b);
    return x.every((v, i) => Math.abs(v - y[i]) <= (i === 3 ? 0.02 : 2));
  };
  const effectiveBackground = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const bg = getComputedStyle(e).backgroundColor;
      if (alphaOf(bg) >= 0.5) return bg;
    }
    return "rgb(255, 255, 255)";
  };
  // A value resolved at an element: a hidden probe inside it takes one declaration (a custom property
  // such as var(--s-accent), or a color-mix of one) and reads it back computed, then leaves.
  const resolveAt = (el, prop, value) => {
    const probe = document.createElement("span");
    probe.style.display = "none";
    probe.style.setProperty(prop, value);
    el.appendChild(probe);
    const out = getComputedStyle(probe).getPropertyValue(prop);
    probe.remove();
    return out;
  };
  // The surface an element sits on (checks 9 and 10): its nearest ancestor that sets the surface tokens
  // (a band or tone, a surface class, the header or the footer), else the root. The tokens are read
  // there, never at the element, so a token the element (or a plain wrapper) sets cannot vouch for it.
  const SURFACE = "[data-tone], [data-band], .on-light, .on-dark, .on-film, .surface-raised, .surface-sunken, .surface-ink-raised, body > header, body > footer";
  const surfaceOf = (el) => el.parentElement?.closest(SURFACE) || document.documentElement;

  // The tokens CLAUDE.md sizes at this width, read from the custom properties.
  let steps = null;
  R.steps = () => {
    if (steps) return steps;
    steps = {};
    const probe = document.createElement("span");
    probe.textContent = "x";
    document.body.appendChild(probe);
    for (const t of ["statement", "hero", "display", "h1", "h2", "h2s", "h3", "card", "row", "label", "body"]) {
      probe.style.fontSize = `var(--text-${t})`;
      steps[t] = Math.round(parseFloat(getComputedStyle(probe).fontSize) * 100) / 100;
    }
    probe.remove();
    return steps;
  };
  // The header's height token, in px.
  R.navH = () => {
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;visibility:hidden;height:var(--nav-h)";
    document.body.appendChild(probe);
    const h = probe.getBoundingClientRect().height;
    probe.remove();
    return h;
  };
  // The faces globals.css declares, read from the family variables on <html>. Inter is three files of one family: its
  // text, the rest of its characters, and its light weight for large figures.
  let families = null;
  const firstFamily = (list) => (list || "").split(",")[0].replace(/["']/g, "").trim();
  R.families = () => {
    if (families) return families;
    const cs = getComputedStyle(document.documentElement);
    const face = (name) => firstFamily(cs.getPropertyValue(name)) || null;
    const serif = face("--font-ptserif");
    const serifItalic = face("--font-ptserif-italic");
    const inter = face("--font-inter");
    const interItalic = face("--font-inter-italic");
    families = { serif, serifItalic, inter, interItalic, serifs: new Set([serif, serifItalic].filter(Boolean)), all: new Set([serif, serifItalic, inter, interItalic, face("--font-inter-more"), face("--font-inter-light")].filter(Boolean)) };
    return families;
  };

  const ownText = (el) =>
    clean(
      [...el.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent)
        .join(" "),
    );
  R.ownText = ownText;
  // An id from a /media/ path: variants (--name-w) and renditions (--r) belong to their asset (check 14).
  const mediaIdOf = (src) => (src.match(/\/media\/([a-z0-9]+(?:-[a-z0-9]+)*?)(?:--[a-z0-9]+)?(?:-\d+)?(?:-poster)?\.(?:avif|webp|jpe?g|png|mp4|webm)/) || [])[1] || null;
  const mediaId = (el) => {
    const srcs = [el.currentSrc, el.getAttribute("src"), el.getAttribute("poster"), ...[...el.querySelectorAll("source")].map((s) => s.getAttribute("src") || s.getAttribute("srcset"))];
    for (const s of srcs) {
      const id = s ? mediaIdOf(s) : null;
      if (id) return id;
    }
    return null;
  };
  // Named by its accessible text: aria-hidden parts (a disclosure's number and sign) change with state.
  R.describe = (el) => {
    if (!el || el.nodeType !== 1) return "";
    const tag = el.tagName.toLowerCase();
    const id = mediaId(el);
    const name = el.getAttribute("aria-label") || el.getAttribute("alt") || "";
    let text = name;
    if (!text) {
      const copy = el.cloneNode(true);
      copy.querySelectorAll("[aria-hidden='true']").forEach((n) => n.remove());
      text = copy.textContent;
    }
    text = clean(text, 50);
    return `<${tag}>${id ? ` ${id}` : ""}${text ? ` "${text}"` : ""}`;
  };

  // Rendered: has a box and is visibility:visible. Present: rendered and not inside [hidden]
  // (the copies E2 check 14 ignores).
  const boxed = (el) => {
    let e = el;
    while (e && getComputedStyle(e).display === "contents") e = e.parentElement;
    return !!e && e.getClientRects().length > 0;
  };
  const rendered = (el) => boxed(el) && getComputedStyle(el).visibility === "visible";
  const present = (el) => rendered(el) && !el.closest("[hidden]");
  R.rendered = rendered;

  // Main-level blocks, the footer, the home hero, film blocks, the phone menu.
  const isFilm = (el) => {
    if (el.getAttribute("data-tone") === "film") return true;
    const r = el.getBoundingClientRect();
    for (const m of el.querySelectorAll("video, img")) {
      if (!mediaId(m)) continue;
      const mr = m.getBoundingClientRect();
      if (mr.width >= r.width * 0.9 && mr.height >= r.height * 0.9 && r.height > 200) return true;
    }
    return false;
  };
  R.discover = () => {
    const main = document.querySelector("main");
    const items = [];
    const skip = new Set(["SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT", "LINK", "META"]);
    const walk = (parent) => {
      for (const el of parent.children) {
        if (skip.has(el.tagName)) continue;
        if (!el.hasAttribute("data-band") && !el.hasAttribute("data-tone") && el.querySelector("[data-band], [data-tone]")) {
          walk(el);
          continue;
        }
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        items.push({ el, film: isFilm(el) });
      }
    };
    if (main) walk(main);
    const footer = document.querySelector("body > footer") || [...document.querySelectorAll("footer")].find((f) => !f.closest("main")) || null;
    const h1 = main?.querySelector("h1");
    const homeHero = location.pathname === "/" && h1 ? items.find((it) => it.el.contains(h1))?.el ?? null : null;
    R.state = { main, items, footer, homeHero, controls: items.map((it) => controlsOf(it.el)) };
    return R.state;
  };
  const where = (el) => {
    const st = R.state;
    const i = st.items.findIndex((it) => it.el.contains(el));
    if (i >= 0) return String(i + 1);
    if (st.footer && st.footer.contains(el)) return "footer";
    if (el.closest("header")) return "header";
    return "page";
  };
  const inFilm = (el) => R.state.items.some((it) => it.film && it.el.contains(el));
  const filmBlockOf = (el) => R.state.items.find((it) => it.film && it.el.contains(el))?.el ?? null;
  const inHomeHero = (el) => !!(R.state.homeHero && R.state.homeHero.contains(el));
  // The footer tagline (checks 6 and 9): the one run of Inter italic.
  const isTagline = (el) => !!(R.cfg.tagline && R.state.footer && R.state.footer.contains(el) && quotes(clean(el.textContent)) === quotes(clean(R.cfg.tagline)));
  // A decorative layer (checks 5 and 23): aria-hidden, itself or above, with no text in it.
  const decorative = (el) => !!el.closest("[aria-hidden='true']") && !clean(el.textContent);

  const labelOf = (el) => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll("[aria-hidden='true']").forEach((n) => n.remove());
    return clean(el.getAttribute("aria-label") || copy.textContent, 40);
  };
  // The switchable states of a block: tab groups, h3 disclosure groups and single-choice filter groups
  // (a labelled group of aria-pressed buttons with exactly one pressed, such as Explore's filters).
  function controlsOf(block) {
    const groups = [];
    for (const group of block.querySelectorAll('[role="group"][aria-label]')) {
      const pills = [...group.querySelectorAll("button[aria-pressed]")].filter(rendered);
      const pressed = pills.filter((b) => b.getAttribute("aria-pressed") === "true");
      if (pills.length >= 2 && pressed.length === 1) groups.push({ kind: "filter", els: pills, initial: pills.indexOf(pressed[0]) });
    }
    for (const list of block.querySelectorAll('[role="tablist"]')) {
      const tabs = [...list.querySelectorAll('[role="tab"]')].filter(rendered);
      if (tabs.length >= 2) groups.push({ kind: "tab", els: tabs, initial: Math.max(0, tabs.findIndex((t) => t.getAttribute("aria-selected") === "true")) });
    }
    const disclosures = [...block.querySelectorAll("h3 button[aria-expanded][aria-controls]")].filter(rendered);
    if (disclosures.length >= 2) {
      const id = disclosures[0].id || "";
      const kind = id.startsWith("part-") ? "part" : id.startsWith("story-") ? "beat" : "disclosure";
      groups.push({ kind, els: disclosures, initial: Math.max(0, disclosures.findIndex((b) => b.getAttribute("aria-expanded") === "true")) });
    }
    return groups;
  }
  R.controls = () => R.state.controls.flatMap((groups, block) => groups.map((g, group) => ({ block, group, kind: g.kind, labels: g.els.map(labelOf), initial: g.initial })));
  R.blockList = () =>
    R.state.items.map((it, i) => ({
      i: i + 1,
      id: it.el.getAttribute("data-band") || it.el.id || "",
      tag: it.el.tagName.toLowerCase(),
      heading: clean(it.el.querySelector("h1, h2, h3")?.textContent || it.el.getAttribute("aria-label") || "", 50),
    }));
  R.activate = (block, group, item) => {
    const el = R.state.controls[block]?.[group]?.els[item];
    if (!el) return false;
    el.click();
    return true;
  };
  // Resolves when no finite CSS transition or animation runs inside the scope (a block index, or
  // <main>), or when the timeout passes.
  R.idle = (timeout, block = null) =>
    new Promise((resolve) => {
      const scope = block === null ? document.querySelector("main") || document.body : R.state.items[block]?.el || document.body;
      const t0 = performance.now();
      const tick = () => {
        const busy = document.getAnimations().some((a) => a.playState === "running" && a.effect?.target && scope.contains(a.effect.target) && a.effect.getTiming?.().iterations !== Infinity);
        if (!busy || performance.now() - t0 > timeout) requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)));
        else setTimeout(tick, 50);
      };
      tick();
    });

  // Check 5: the first corner value that is not one of CLAUDE.md's radii, a pill (at least half the
  // box's shorter side) or 50%, or null. A box of unknown size is a pill only from 9999px.
  const CORNERS = ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius"];
  const radiusBad = (s, w, h) => {
    const half = Math.min(w, h) / 2;
    for (const k of CORNERS) {
      const v = s[k];
      if (!v) continue;
      for (const part of v.split(/\s+/)) {
        const n = parseFloat(part);
        if (part.endsWith("%")) {
          if (Math.abs(n) < 0.01 || Math.abs(n - 50) < 0.01) continue;
          return v;
        }
        if (R.cfg.radii.some((r) => Math.abs(n - r) < 0.01)) continue;
        if (Number.isFinite(half) ? n >= half - 0.5 : n >= 9999) continue;
        return v;
      }
    }
    return null;
  };
  // A corner that is not a pill on a box this high (each value at least half of it, or 50%).
  const notPill = (s, h) => CORNERS.map((k) => s[k]).find((v) => !v.split(/\s+/).every((part) => (part.endsWith("%") ? parseFloat(part) >= 50 : parseFloat(part) >= h / 2 - 0.5))) ?? null;
  const textField = (el) => el.matches("select, textarea") || (el.tagName === "INPUT" && !["checkbox", "radio", "range", "hidden"].includes(el.type));
  // Tailwind utilities that draw text shadows or gradient text, with any variant prefix; and gradients.
  const TEXT_EFFECT = /^(?:text-shadow-(?!none$)|bg-clip-text$|\[(?:-webkit-)?background-clip:text\]$|\[text-shadow:)/;
  const GRADIENT = /^bg-(?:linear|radial|conic)(?:-|$)|^bg-gradient-|^bg-\[(?:linear|radial|conic|repeating)-gradient|^\[background(?:-image)?:[^\]]*gradient\(/;
  const baseUtility = (token) => {
    let depth = 0;
    let cut = -1;
    for (let i = 0; i < token.length; i++) {
      if (token[i] === "[") depth++;
      else if (token[i] === "]") depth--;
      else if (token[i] === ":" && depth === 0) cut = i;
    }
    return token.slice(cut + 1).replace(/^!/, "").replace(/!$/, "");
  };
  // Check 5(h): the text a gradient layer would sit behind. A layer is the element's background or its
  // ::before or ::after (which paints inside the element's box): the pseudo's own text, the element's
  // own text runs, and on a text-level element (a button, link, label, heading, paragraph, list item or
  // inline run, whose label often sits in spans) any text it holds. A band or block holding text in
  // its children is a surface, not a text run.
  const TEXT_LEVEL = "[data-button], button, a, label, legend, summary, h1, h2, h3, h4, h5, h6, p, li, dt, dd, figcaption, span, em, strong, small, b, i";
  const textBehind = (el) => {
    if (ownText(el)) return true;
    if (!el.matches(TEXT_LEVEL)) return false;
    const copy = el.cloneNode(true);
    copy.querySelectorAll("[aria-hidden='true'], .sr-only, svg").forEach((n) => n.remove());
    return !!clean(copy.textContent);
  };
  // UI text that is never in the serif (check 6): buttons, form fields and their labels, eyebrows,
  // labels and the policy's paragraphs.
  const UI_TEXT = "[data-button], input, select, textarea, option, label, legend, .eyebrow, .label, [data-prose] p";
  const round = (v) => Math.round(v * 10) / 10;

  // Element rules (checks 5, 6, 7, 8, 9's italic style, 10, 12, 13, 29) inside a scope.
  R.elementAudit = (scopeSel) => {
    const scope = scopeSel === "document" ? document.body : typeof scopeSel === "number" ? R.state.items[scopeSel]?.el : document.querySelector(scopeSel);
    const out = [];
    if (!scope) return out;
    const add = (check, el, kind, detail = "") => out.push({ check, where: where(el), kind, sample: `${R.describe(el)}${detail ? ` ${detail}` : ""}` });
    const st = R.steps();
    const fam = R.families();
    const els = [scope, ...scope.querySelectorAll("*")];
    for (const el of els) {
      const tag = el.tagName.toLowerCase();
      if (el.closest("svg") && tag !== "svg") continue;
      if (["script", "style", "noscript", "template", "head", "meta", "link"].includes(tag)) continue;
      if (!rendered(el)) continue;
      const cs = getComputedStyle(el);
      const layers = [["", cs]];
      for (const p of ["::before", "::after"]) {
        const ps = getComputedStyle(el, p);
        if (ps.content && ps.content !== "none" && ps.content !== "normal") layers.push([p, ps]);
      }
      // The layout box (an svg has no offset box: its rect).
      const r = el.getBoundingClientRect();
      const w = el.offsetWidth ?? r.width;
      const h = el.offsetHeight ?? r.height;
      for (const [p, s] of layers) {
        const pseudoText = p && /^["']/.test(s.content) && s.content.length > 2;
        const bad = radiusBad(s, p ? parseFloat(s.width) : w, p ? parseFloat(s.height) : h);
        if (bad) add(5, el, "corner radius other than 0, 4, 8, 10, 12, 16 or 20px, a pill or 50%", `${p} ${bad}`.trim());
        if (s.textShadow && s.textShadow !== "none") add(5, el, "text-shadow", `${p} ${s.textShadow}`.trim().slice(0, 70));
        if (s.backgroundClip === "text" || s.webkitBackgroundClip === "text") add(5, el, "background-clip: text (gradient text)", p);
        if (/blur\(/.test(s.filter) && !decorative(el)) add(5, el, "blur filter on a layer that is not decorative (aria-hidden, with no text)", `${p} ${s.filter}`.trim());
        if (s.backdropFilter && s.backdropFilter !== "none" && !el.closest("body > header") && !el.matches("[data-button='glass']") && !(el.matches("[data-glass-plate]") && decorative(el))) add(5, el, "backdrop-filter outside the header, the glass button and a decorative plate of glass ([data-glass-plate])", `${p} ${s.backdropFilter}`.trim());
        if (/gradient\(/.test(s.backgroundImage) && ((p && pseudoText) || textBehind(el))) add(5, el, "gradient background behind its own text", p);
        if (pseudoText) {
          const fs = parseFloat(s.fontSize);
          if (!fam.all.has(firstFamily(s.fontFamily))) add(6, el, "font family outside PT Serif and Inter", `${p} ${firstFamily(s.fontFamily)}`);
          if (fs < R.cfg.minText - 0.05) add(7, el, `text under ${R.cfg.minText}px`, `${p} ${round(fs)}px`);
          if (s.textTransform === "uppercase" && fs > R.cfg.maxUppercase + 0.05) add(8, el, `uppercase text over ${R.cfg.maxUppercase}px`, `${p} ${round(fs)}px`);
        }
      }
      // Effect utilities hide in hover and focus states, so the class list is read too.
      const bases = [...el.classList].map((token) => [token, baseUtility(token)]);
      for (const [token, base] of bases) if (TEXT_EFFECT.test(base)) add(5, el, "text-shadow or gradient-text utility in the class list", token);
      const transparent = bases.find(([, base]) => base === "text-transparent");
      const gradient = bases.find(([, base]) => GRADIENT.test(base));
      if (transparent && gradient) add(5, el, "text-transparent beside a gradient utility (gradient text)", `${transparent[0]} ${gradient[0]}`);
      // Pills and fields.
      const variant = el.getAttribute("data-button");
      if (["primary", "secondary", "glass"].includes(variant)) {
        const corner = notPill(cs, h);
        if (corner) add(5, el, `a ${variant} button that is not a pill (each corner at least half its ${round(h)}px height)`, corner);
      }
      if (textField(el)) {
        const corner = CORNERS.map((k) => cs[k]).find((v) => !v.split(/\s+/).every((part) => Math.abs(parseFloat(part) - 4) < 0.01 && part.endsWith("px")));
        if (corner) add(5, el, "a text field without 4px corners", corner);
      }

      const control = ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName);
      if (!control && !ownText(el)) continue;
      const first = firstFamily(cs.fontFamily);
      const fs = parseFloat(cs.fontSize);
      const italic = /italic|oblique/.test(cs.fontStyle);
      const tagline = isTagline(el);
      // Check 6: the two families, the serif kept off UI text, each italic face in its one place.
      if (!fam.all.has(first)) add(6, el, "font family outside PT Serif and Inter", first);
      else {
        if (fam.serifs.has(first) && el.closest(UI_TEXT)) add(6, el, "PT Serif on UI text ([data-button], a form field or its label, .eyebrow, .label or a [data-prose] paragraph)");
        if (italic || first === fam.serifItalic || first === fam.interItalic) {
          const placed = (first === fam.serifItalic && italic && el.closest("em, i")) || (first === fam.interItalic && italic && tagline);
          if (!placed) add(6, el, "italic out of place (PT Serif italic only in an em or i, Inter italic only on the footer tagline)", `(${first}, ${cs.fontStyle})`);
        }
      }
      // Check 7: nothing under the smallest size.
      if (fs < R.cfg.minText - 0.05) add(7, el, `text under ${R.cfg.minText}px`, `${Math.round(fs * 100) / 100}px`);
      // Check 8: capitals only at the label sizes, never in a heading or a button.
      if (cs.textTransform === "uppercase") {
        if (el.closest("h1, h2, h3, h4, h5, h6")) add(8, el, "uppercase in a heading");
        else if (el.closest("[data-button]")) add(8, el, "uppercase in a [data-button]");
        else if (fs > R.cfg.maxUppercase + 0.05) add(8, el, `uppercase text over ${R.cfg.maxUppercase}px`, `${round(fs)}px`);
      }
      // Check 8: no centred policy text, and no centred labels or fields in a form.
      if (/center/.test(cs.textAlign) && el.tagName !== "OPTION") {
        if (el.closest("[data-prose]")) add(8, el, "centred text in [data-prose]");
        else if (el.closest("form") && (control || el.closest("label, legend"))) add(8, el, "a centred label or field in a form");
      }
      // Check 9: italic only in an em or i, and the footer tagline.
      if (italic && !el.closest("em, i") && !tagline) add(9, el, "italic outside an em or i (only the footer tagline may be)");
    }
    for (const h of scope.querySelectorAll("h1, h2, h3")) {
      if (!rendered(h)) continue;
      const cs = getComputedStyle(h);
      const fs = parseFloat(cs.fontSize);
      if (!fam.serifs.has(firstFamily(cs.fontFamily))) add(6, h, "heading not in PT Serif", firstFamily(cs.fontFamily));
      if (fs < R.cfg.minHeading - 0.05) add(7, h, `heading under ${R.cfg.minHeading}px`, `${round(fs)}px`);
      if (!(parseFloat(cs.letterSpacing) < 0)) add(7, h, "heading without negative letter-spacing (tight tracking)", `(${cs.letterSpacing})`);
      // A page's title is on the page-title step, or, where its hero is built for it, on the section or the
      // display step. The home film and a [data-scatter] hero set their own.
      if (h.tagName === "H1" && h.closest("main") && !inHomeHero(h) && !h.closest("[data-scatter]") && ![st.h1, st.h2, st.display].some((px) => Math.abs(fs - px) <= 0.1)) add(7, h, `an h1 off the title steps (${st.h1}, ${st.h2} or ${st.display}px)`, `${round(fs)}px`);
    }
    for (const h of scope.querySelectorAll("h4, h5, h6")) if (h.closest("main")) add(7, h, "h4-h6 in <main>");
    // Check 10: a label never sits directly above an h1 or h2.
    const labels = [...scope.querySelectorAll(".label")].filter(rendered);
    for (const h of scope.querySelectorAll("h1, h2")) {
      const prev = h.previousElementSibling;
      if (prev && prev.matches(".label")) {
        add(10, h, "a .label is the element right before the heading", `(${R.describe(prev)})`);
        continue;
      }
      if (!rendered(h)) continue;
      const hr = h.getBoundingClientRect();
      const above = labels.find((l) => {
        const lr = l.getBoundingClientRect();
        return lr.bottom <= hr.top + 1 && hr.top - lr.bottom <= 24 && lr.left < hr.right && lr.right > hr.left && Math.abs(lr.left - hr.left) <= 4;
      });
      if (above) add(10, h, "a .label sits directly above the heading", `(${R.describe(above)})`);
    }
    // Check 10: no eyebrows, anywhere on the page.
    for (const e of document.querySelectorAll(".eyebrow, .eyebrow-plain")) {
      if (!rendered(e)) continue;
      add(10, e, "an eyebrow renders (the site has none since 21 Oct 2026)", `("${clean(e.textContent)}")`);
    }
    // Check 29: the uppercase .label is for data labels inside UI ([data-ui]) and the header only.
    for (const l of scope.querySelectorAll(".label")) {
      if (!rendered(l) || l.closest("[data-ui], body > header")) continue;
      add(29, l, "a .label outside [data-ui] and the header", "");
    }
    const counted = captions(scope, add);
    if (scope === document.body) R.lastCaptions = counted;
    demos(scope, add);
    return out;
  };
  R.captionCounts = () => R.lastCaptions;

  // The media inside a scope, grouped by frame: a figure, or a film block. Check 14 reads them too.
  // Media inside aria-hidden (the footer's picture loop, the bubble hero) is decoration, not a frame.
  function frames(scope) {
    const map = new Map();
    for (const m of scope.querySelectorAll("img, video")) {
      const id = mediaId(m);
      if (!id || !present(m) || m.closest("[aria-hidden='true']")) continue;
      // A hover clip and the still under it are one figure.
      const frame = m.closest("[data-hover-clip]") || m.closest("figure") || filmBlockOf(m);
      const key = frame || m;
      if (!map.has(key)) map.set(key, { frame, ids: new Set(), media: m });
      map.get(key).ids.add(id);
    }
    return map;
  }
  // Check 12: no Concept render caption inside a scope.
  function captions(scope, add) {
    const retired = new RegExp(R.cfg.retiredCaption, "i");
    const all = [...scope.querySelectorAll("*")].filter((e) => retired.test(ownText(e)) && present(e));
    for (const c of all) add(12, c, `a "${R.cfg.retiredCaption}" caption, which the owner removed`, `("${clean(c.textContent)}")`);
    return { frames: frames(scope).size, captions: all.length };
  }

  // Check 13: the coded demos inside a scope.
  function leafWithText(scope, text) {
    return [...scope.querySelectorAll("*")].filter((e) => clean(e.textContent) === text && present(e) && ![...e.children].some((k) => clean(k.textContent) === text));
  }
  // The opacity an element shows at, from itself up to (not including) `stop`, or to the root.
  function opacityTo(el, stop = null) {
    let o = 1;
    for (let e = el; e && e !== stop && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity) || 0;
    return o;
  }
  // A length of an inset() clip-path against the box's size: px, %, and the calc() sums Chrome writes
  // mid-animation ("calc(98.3451% - 1.32389px)"), read by a small parser (no eval).
  function insetLength(v, size) {
    const src = v.replace(/calc\(/g, "(");
    let i = 0;
    const ws = () => {
      while (/\s/.test(src[i] ?? "")) i++;
    };
    const atom = () => {
      ws();
      if (src[i] === "(") {
        i++;
        const x = sum();
        ws();
        i++;
        return x;
      }
      const m = src.slice(i).match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%|px)?/i);
      if (!m) return NaN;
      i += m[0].length;
      return m[2] === "%" ? (parseFloat(m[1]) / 100) * size : parseFloat(m[1]);
    };
    const product = () => {
      let x = atom();
      for (ws(); src[i] === "*" || src[i] === "/"; ws()) {
        const op = src[i++];
        const y = atom();
        x = op === "*" ? x * y : x / y;
      }
      return x;
    };
    const sum = () => {
      let x = product();
      for (ws(); src[i] === "+" || src[i] === "-"; ws()) {
        const op = src[i++];
        const y = product();
        x = op === "+" ? x + y : x - y;
      }
      return x;
    };
    const out = sum();
    return Number.isFinite(out) ? out : 0;
  }
  // An inset() clip-path's four sides on a box (null for any other clip).
  function insetOf(clip, er) {
    const m = (clip || "").match(/^inset\((.*)\)$/);
    if (!m) return null;
    const parts = [];
    let depth = 0;
    let cur = "";
    for (const ch of m[1].split(/\s+round\s+/)[0].trim()) {
      if (ch === "(") depth++;
      if (ch === ")") depth--;
      if (/\s/.test(ch) && depth === 0) {
        if (cur) parts.push(cur);
        cur = "";
      } else cur += ch;
    }
    if (cur) parts.push(cur);
    const [top, right = top, bottom = top, left = right] = parts;
    return { top: insetLength(top, er.height), right: insetLength(right, er.width), bottom: insetLength(bottom, er.height), left: insetLength(left, er.width) };
  }
  // A screen a clip-path hides wholly (the solution hero's resting cards, inset to nothing) is not shown.
  function clippedAway(el) {
    const r = el.getBoundingClientRect();
    let box = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const c = getComputedStyle(e).clipPath;
      if (!c || c === "none") continue;
      const er = e.getBoundingClientRect();
      const ins = insetOf(c, er);
      // Any other shape (a circle, a polygon) is read by the hit test where it matters (unreadable).
      if (!ins) continue;
      box = {
        l: Math.max(box.l, er.left + ins.left),
        r: Math.min(box.r, er.right - ins.right),
        t: Math.max(box.t, er.top + ins.top),
        b: Math.min(box.b, er.bottom - ins.bottom),
      };
      if (box.r - box.l < 1 || box.b - box.t < 1) return true;
    }
    return false;
  }
  // Whether an element, or an ancestor up to `stop`, is changing its clip, place or opacity in this very
  // frame (`stop` and the boxes around it, up to the root, its opacity alone): a CSS animation or
  // transition (running or held) between two keyframes that differ in them (an opacity() filter is an
  // opacity: movesNow), or one that repeats (for ever, or more than one iteration) still waiting out its
  // delay whose keyframes differ in them (it will move for turn after turn once it starts, so it is held
  // in its active phase). A tag caught mid-change is read in its screen's settled frames, not this one.
  const FADE_PROPS = ["opacity", "filter"];
  const MOVE_PROPS = ["clipPath", "translate", "transform", "scale", ...FADE_PROPS];
  const movesNow = (a, props) => {
    if (a.playState === "finished" || a.playState === "idle" || !a.effect?.getKeyframes) return false;
    const p = a.effect.getComputedTiming().progress;
    if (p == null) return false;
    let prev = null;
    let next = null;
    for (const k of a.effect.getKeyframes()) {
      if (k.computedOffset <= p) prev = k;
      else if (!next) next = k;
    }
    return !!prev && !!next && props.some((q) => (q in prev || q in next) && String(prev[q]) !== String(next[q]));
  };
  const animatesIn = (a, props) => {
    if (movesNow(a, props)) return true;
    if (a.playState === "finished" || a.playState === "idle" || !a.effect?.getKeyframes) return false;
    const tm = a.effect.getComputedTiming();
    const kfs = a.effect.getKeyframes();
    return tm.progress == null && (tm.endTime === Infinity || tm.iterations > 1) && tm.localTime != null && tm.localTime < (a.effect.getTiming().delay || 0) && props.some((q) => kfs.some((k) => q in k) && new Set(kfs.map((k) => String(k[q]))).size > 1);
  };
  function changingNow(el, stop = null) {
    let outside = false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      if (e === stop) outside = true;
      for (const a of e.getAnimations()) if (animatesIn(a, outside ? FADE_PROPS : MOVE_PROPS)) return true;
    }
    return false;
  }
  // Whether a visitor can read a shown tag or note (check 13): null when it reads, else why not.
  // - Its ink (-webkit-text-fill-color where set, else color), thinned by its own opacity and an
  //   opacity() filter on the way to its ground, must not be transparent, and no blur() may smear it.
  // - Brought to the middle of the view (the page and any scroller it sits in, put back after), with
  //   every box taking the pointer, it is hit-tested at five points across each of its line boxes: at
  //   every point the text must be reached (a clip-path of any shape, an overflow or a hidden box would
  //   stop it: "cut away"), with nothing that paints (a ground, a picture, a canvas, an svg) above it
  //   ("painted over").
  // - Its ground is what a visitor sees under it at those points: the boxes that paint at or beneath it
  //   (its own box first, so a chip's colour is the ground of the chip's text), from the top down to the
  //   first that is opaque and unfaded (the root's white if none is), each translucent colour or
  //   gradient stop laid over the boxes beneath it, never over white. Every opacity from the text up to
  //   the root, the tag's own, its screen's and those of the boxes around the screen alike, and a
  //   filter's opacity() too, fades what it holds as a group over what lies under it: a faded chip and
  //   its ink alike, and a faded screen with its own ground over its band. Only the screen (for a note,
  //   its band) or a box around it whose opacity or filter an animation or transition is carrying to its
  //   end in this very frame (a panel fading in; not a paused fade, nor one that repeats) is left out: it
  //   is judged once it settles, where check 13 holds its motion, or at the hero's held moments. Inside the screen every fade counts as it
  //   stands. Its seen ink must reach 4.5:1 against that seen ground, at every stop of a gradient (each
  //   choice of one distinct stop per layer; a ground of more choices than the gate can weigh fails); a
  //   picture under it, or under a translucent layer of it, fails (a tag or note stands on a colour, so
  //   its contrast can be measured).
  let readCache = new WeakMap();
  const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const contrast = (x, y) => {
    const [hi, lo] = [lum(x), lum(y)].sort((p, q) => q - p);
    return (hi + 0.05) / (lo + 0.05);
  };
  // Source-over of colour s on colour d, each [r, g, b, alpha].
  const over = (s, d) => {
    const a = s[3] + d[3] * (1 - s[3]);
    if (a <= 0) return [0, 0, 0, 0];
    return [...[0, 1, 2].map((i) => (s[i] * s[3] + d[i] * d[3] * (1 - s[3])) / a), a];
  };
  // How much a box fades what it holds: its opacity, times any opacity() in its filter.
  const fadeOf = (e) => {
    const cs = getComputedStyle(e);
    let o = parseFloat(cs.opacity);
    if (Number.isNaN(o)) o = 1;
    if (cs.filter && cs.filter !== "none") for (const m of cs.filter.matchAll(/opacity\(([\d.]+)(%?)\)/g)) o *= m[2] ? parseFloat(m[1]) / 100 : parseFloat(m[1]);
    return o;
  };
  // Whether an animation or transition (running, not held) is carrying a box's opacity or filter to its
  // end in this frame, between two keyframes that differ in them: a panel fading in. One that repeats
  // (for ever, or more than one iteration) is what a visitor sees turn after turn, not a fade to an end,
  // so it is not this, and nor is a paused one.
  const fadeMoving = (e) =>
    e.getAnimations().some((a) => {
      if (a.playState !== "running" || !a.effect?.getKeyframes) return false;
      const tm = a.effect.getComputedTiming();
      if (tm.endTime === Infinity || tm.iterations > 1 || tm.progress == null) return false;
      let prev = null;
      let next = null;
      for (const k of a.effect.getKeyframes()) {
        if (k.computedOffset <= tm.progress) prev = k;
        else if (!next) next = k;
      }
      return !!prev && !!next && ["opacity", "filter"].some((q) => (q in prev || q in next) && String(prev[q]) !== String(next[q]));
    });
  // How much a box fades what it holds as a visitor sees it in this frame: fadeOf, but 1 for `bound` (a
  // tag's screen, or a note's band) or a box around it while it is mid-fade (fadeMoving: running to an
  // end, not paused or repeating).
  const fadeSeen = (e, bound) => {
    const o = fadeOf(e);
    return o < 0.999 && (e !== bound && bound.contains(e) ? true : !fadeMoving(e)) ? o : 1;
  };
  // Whether a box, or any box around it up to the root, is faded.
  const fadedIn = (e, bound) => {
    for (let x = e; x && x.nodeType === 1; x = x.parentElement) if (fadeSeen(x, bound) < 0.999) return true;
    return false;
  };
  // The layers a text stands on at one point, from its own box down (elementsFromPoint's order): each
  // box's gradient and colour (any alpha), down to the first that is opaque (a colour, or a gradient
  // every stop of which is) and not faded (fadedIn), or the root's white. A picture first ends it:
  // what it shows cannot be measured, under the text or under a translucent layer of its ground alike.
  function groundAt(stack, bound) {
    const layers = [];
    for (const e of stack) {
      const c = getComputedStyle(e);
      if (c.visibility !== "visible" || opacityTo(e) < 0.05) continue;
      if (/^(IMG|VIDEO|CANVAS|PICTURE)$/.test(e.tagName) || /url\(/.test(c.backgroundImage) || e.tagName.toLowerCase() === "svg") return { picture: e };
      const own = [];
      if (c.backgroundImage !== "none") {
        const stops = (c.backgroundImage.match(/rgba?\([^)]*\)/g) || []).map(rgba);
        if (!stops.length) return { picture: e };
        own.push(stops);
      }
      const bg = rgba(c.backgroundColor);
      if (bg[3] > 0) own.push([bg]);
      for (const colours of own) {
        layers.push({ colours, el: e });
        if (colours.every((x) => x[3] >= 1) && !fadedIn(e, bound)) return { layers };
      }
    }
    layers.push({ colours: [[255, 255, 255, 1]], el: document.documentElement });
    return { layers };
  }
  // The worst contrast of a text's ink against its ground at one point (`layers` from groundAt, top
  // down), as a visitor sees both: the paints laid bottom up, and each box up to the root that fades
  // (fadeSeen: its screen and the boxes around it too, but one of those mid-fade) fading what it holds
  // together, over what lies under it. Null when the layers' distinct stops make more choices than
  // SEEN_CHOICES.
  const SEEN_CHOICES = 65536;
  function seenContrast(el, ink, layers, bound) {
    const groupsOf = (e) => {
      const out = [];
      for (let x = e; x && x.nodeType === 1; x = x.parentElement) if (fadeSeen(x, bound) < 0.999) out.unshift(x);
      return out;
    };
    const render = (paints, depth) => {
      let acc = [0, 0, 0, 0];
      for (let i = 0; i < paints.length; ) {
        const g = paints[i].groups[depth];
        if (!g) {
          acc = over(paints[i].c, acc);
          i++;
          continue;
        }
        let j = i;
        while (j < paints.length && paints[j].groups[depth] === g) j++;
        const sub = render(paints.slice(i, j), depth + 1);
        acc = over([sub[0], sub[1], sub[2], sub[3] * fadeSeen(g, bound)], acc);
        i = j;
      }
      return acc;
    };
    const groups = layers.map((l) => groupsOf(l.el));
    const inkPaint = { c: ink, groups: groupsOf(el) };
    // Every choice of one distinct stop per gradient (a colour is a choice of one), none left out.
    const distinct = layers.map((l) => [...new Map(l.colours.map((c) => [c.join(","), c])).values()]);
    if (distinct.reduce((n, d) => n * d.length, 1) > SEEN_CHOICES) return null;
    let combos = [[]];
    for (const d of distinct) combos = combos.flatMap((cs) => d.map((c) => [...cs, c]));
    let worst = Infinity;
    for (const cs of combos) {
      const paints = cs.map((c, i) => ({ c, groups: groups[i] })).reverse();
      const ground = render(paints, 0);
      const seen = render([...paints, inkPaint], 0);
      const white = [255, 255, 255, 1];
      worst = Math.min(worst, contrast(over(seen, white), over(ground, white)));
    }
    return worst;
  }
  const paintsAt = (e) => {
    const c = getComputedStyle(e);
    if (c.visibility !== "visible" || opacityTo(e) < 0.05) return null;
    if (/^(IMG|VIDEO|CANVAS|PICTURE)$/.test(e.tagName) || /url\(/.test(c.backgroundImage)) return { picture: true };
    if (c.backgroundImage !== "none") {
      const stops = (c.backgroundImage.match(/rgba?\([^)]*\)/g) || []).map(rgba);
      return stops.length ? { stops } : { picture: true };
    }
    if (e.tagName.toLowerCase() === "svg") return { picture: true };
    const bg = rgba(c.backgroundColor);
    return bg[3] >= 0.5 ? { colour: bg } : null;
  };
  function unreadable(el) {
    if (readCache.has(el)) return readCache.get(el);
    const why = (() => {
      const cs = getComputedStyle(el);
      const fill = cs.webkitTextFillColor;
      const ink = rgba(fill && fill !== "currentcolor" ? fill : cs.color);
      let filtered = 1;
      for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
        const f = getComputedStyle(e).filter;
        if (!f || f === "none") continue;
        for (const m of f.matchAll(/opacity\(([\d.]+)(%?)\)/g)) filtered *= m[2] ? parseFloat(m[1]) / 100 : parseFloat(m[1]);
        for (const m of f.matchAll(/blur\(([\d.]+)px\)/g)) if (parseFloat(m[1]) > 0.3) return `a blur() filter smears it (${R.describe(e)})`;
      }
      if (ink[3] * opacityTo(el) * filtered < 0.05) return "its ink is transparent";
      // Its screen (or, for a note, its band): a fade from it outward is left out only while it moves.
      const bound = el.closest("[data-demo], [data-band]") || document.body;
      // Brought to the middle of the view (the page and any scroller it sits in), then put back.
      const scrolled = [];
      for (let e = el.parentElement; e; e = e.parentElement) scrolled.push([e, e.scrollLeft, e.scrollTop]);
      const sx = scrollX, sy = scrollY;
      el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      const rects = [];
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        if (!n.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) if (r.width > 0.5 && r.height > 0.5) rects.push(r);
      }
      const points = rects.flatMap((r) => [0, 1, 2, 3, 4].map((k) => [r.left + (r.width * (k + 0.5)) / 5, r.top + r.height / 2])).filter(([x, y]) => x >= 0 && x < innerWidth && y >= 0 && y < innerHeight);
      let reached = 0;
      let cover = null;
      const grounds = [];
      if (points.length) {
        const all = document.createElement("style");
        all.textContent = "* { pointer-events: auto !important; }";
        document.head.append(all);
        try {
          for (const [x, y] of points) {
            const stack = document.elementsFromPoint(x, y);
            const at = stack.findIndex((e) => e === el || el.contains(e));
            if (at < 0) continue;
            reached++;
            for (const e of stack.slice(0, at)) {
              if (e.contains(el)) continue;
              if (paintsAt(e)) {
                cover = cover ?? e;
                break;
              }
            }
            // The ground: the layers at or beneath the text, the tag's own box (a chip's colour) and any
            // box inside it holding the text first, down to the first opaque one.
            grounds.push(groundAt(stack.slice(at), bound));
          }
        } finally {
          all.remove();
        }
      }
      for (const [e, left, top] of scrolled) if (e.scrollLeft !== left || e.scrollTop !== top) e.scrollTo({ left, top, behavior: "instant" });
      if (scrollX !== sx || scrollY !== sy) scrollTo({ left: sx, top: sy, behavior: "instant" });
      if (!points.length) return null; // out of reach of the view even when brought to it: not judged here
      if (!reached) return "a clip, an overflow or a hidden box cuts it away";
      if (reached < points.length) return `a clip, an overflow or a hidden box cuts part of it away (the text is reached at ${reached} of ${points.length} points)`;
      if (cover) return `${R.describe(cover)} is painted over it`;
      let worst = null;
      for (const g of grounds) {
        if (g.picture) return `its ground is a picture (${R.describe(g.picture)}), where its contrast cannot be measured`;
        const ratio = seenContrast(el, ink, g.layers, bound);
        if (ratio === null) return `its ground's gradients make more than ${SEEN_CHOICES} choices of stops, too many to judge each`;
        if (worst === null || ratio < worst) worst = ratio;
      }
      if (worst !== null && worst < 4.5) return `its ink is ${worst.toFixed(2)}:1 against its ground`;
      return null;
    })();
    readCache.set(el, why);
    return why;
  }
  // A copy on its way out is not read: a menu's body cross-fading out under the next one in the header
  // (aria-hidden, taking no pointer), or a copy elsewhere hidden that way while an opacity animation
  // carries it to nothing.
  const fadingOut = (e) =>
    e.getAnimations().some((a) => {
      if (a.playState !== "running" || !a.effect?.getKeyframes) return false;
      const ks = a.effect.getKeyframes();
      const last = ks[ks.length - 1];
      return !!last && "opacity" in last && parseFloat(last.opacity) < 0.05;
    });
  function leavingCopy(s) {
    const chain = [];
    for (let e = s; e; e = e.parentElement) chain.push(e);
    const hidden = chain.slice(1).some((e) => e.getAttribute("aria-hidden") === "true" && getComputedStyle(e).pointerEvents === "none");
    return hidden && (!!s.closest("body > header") || chain.some(fadingOut));
  }
  // The first text of a screen, outside its tags, that a visitor sees in this frame (check 13 at the
  // solution hero's held moments): each line box of each text probed at five points, as unreadable()
  // probes a tag (the screen brought to the middle of the view and put back, every box taking the
  // pointer), and a point counts where the text is reached with nothing painting above it, its ink not
  // transparent and its box at least 5% opaque. Null when none of it shows.
  function textShown(s, tags) {
    const scrolled = [];
    for (let e = s.parentElement; e; e = e.parentElement) scrolled.push([e, e.scrollLeft, e.scrollTop]);
    const sx = scrollX, sy = scrollY;
    s.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const all = document.createElement("style");
    all.textContent = "* { pointer-events: auto !important; }";
    document.head.append(all);
    let found = null;
    try {
      const tw = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n && !found; n = tw.nextNode()) {
        const el = n.parentElement;
        if (!clean(n.textContent) || tags.some((t) => t.contains(n))) continue;
        const cs = getComputedStyle(el);
        const fill = cs.webkitTextFillColor;
        if (cs.visibility !== "visible" || rgba(fill && fill !== "currentcolor" ? fill : cs.color)[3] * opacityTo(el) < 0.05) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
          if (found || r.width < 0.5 || r.height < 0.5) continue;
          for (let k = 0; k < 5 && !found; k++) {
            const x = r.left + (r.width * (k + 0.5)) / 5;
            const y = r.top + r.height / 2;
            if (x < 0 || x >= innerWidth || y < 0 || y >= innerHeight) continue;
            const stack = document.elementsFromPoint(x, y);
            const at = stack.findIndex((e) => e === el || el.contains(e));
            if (at < 0 || stack.slice(0, at).some((e) => !e.contains(el) && paintsAt(e))) continue;
            found = clean(n.textContent, 40);
          }
        }
      }
    } finally {
      all.remove();
      for (const [e, left, top] of scrolled) if (e.scrollLeft !== left || e.scrollTop !== top) e.scrollTo({ left, top, behavior: "instant" });
      if (scrollX !== sx || scrollY !== sy) scrollTo({ left: sx, top: sy, behavior: "instant" });
    }
    return found;
  }
  // A screen's motion held for check 13: every animation on its tags and the boxes up to its band (CSS
  // animations and transitions, and the page's own), and every one fading the band or a box around it.
  // Each that runs once is seeked to its end (where it settles); each that repeats, for ever or for a
  // number of turns (more than one iteration: a fade looping for days is what a visitor sees, not the
  // end it reaches after them), to one of six moments across a cycle of it, inside its active phase
  // whatever its delay (a positive one not yet passed is seeked past, as the moments are counted from
  // its end; a negative delay would put the plain time before the animation starts, where it shows
  // nothing: whole cycles, two for an alternating one, are added until it is past its start; a moment
  // past its last turn is taken across what it shows instead), and one that repeats a number of turns
  // to its end as well, with every finite one at its end and each endless one at each of the six
  // moments again (so the frames cover every finite motion at its end beside each endless one at each
  // moment). One at rest in this frame moves no more than a still box does: paused (by the page or for
  // good), or changing nothing it moves in this frame (movesNow: between two keyframes alike in it, or
  // still waiting out its delay with nothing of it shown). So the screen is first judged with each at
  // rest where it stands and the rest held (with nothing moving, that is the frame a visitor sees while
  // the screen holds still, judged as a screen that is not changing is), then with each paused one where
  // it stands and the rest held, then with every one held, as it moves once played again or once it
  // starts. The screen is judged in each such frame and
  // every animation put back where it was. Each is held still while it is judged, so the hit tests read
  // the frame it was seeked to (a running animation seeked out of its active phase keeps its old clip
  // for hit tests): a CSS animation through its own box's animation-play-state (set inline as important
  // and put back after, which leaves the page's own play-state rules in charge of it), any other paused
  // and played again if it was running.
  function holdChain(tags, band, judge) {
    const anims = new Set();
    const inner = new Set(); // on a tag or a box up to its band: its clip and place count, not its fade alone
    const fades = (a) => {
      const kfs = a.effect.getKeyframes?.() ?? [];
      return FADE_PROPS.some((q) => kfs.some((k) => q in k) && new Set(kfs.map((k) => String(k[q]))).size > 1);
    };
    for (const t of tags) {
      let outside = false;
      for (let e = t; e && e.nodeType === 1; e = e.parentElement) {
        if (e === band) outside = true;
        for (const a of e.getAnimations()) {
          if (!a.effect || a.playState === "idle" || a.playState === "finished" || (outside && !fades(a))) continue;
          anims.add(a);
          if (!outside) inner.add(a);
        }
      }
    }
    const list = [...anims];
    const saved = list.map((a) => [a, a.currentTime, a.playState]);
    const paused = new Set(list.filter((a) => a.playState === "paused"));
    const resting = new Set(list.filter((a) => paused.has(a) || !movesNow(a, inner.has(a) ? MOVE_PROPS : FADE_PROPS)));
    const kind = (a) => {
      const tm = a.effect.getComputedTiming();
      return tm.endTime === Infinity ? "endless" : tm.iterations > 1 ? "repeating" : "ends";
    };
    // The frames for the animations held: six moments across the cycles of those that repeat (the rest
    // at their ends), then, where one repeats a number of turns, every finite one at its end with each
    // endless one at each of the six moments (or alone, where none is endless); where none repeats, every
    // one at its end alone.
    const framesOf = (held) => {
      const kinds = new Set(held.map(kind));
      const endless = kinds.has("endless");
      const moments = (end) => [0, 1, 2, 3, 4, 5].map((m) => ({ m, end }));
      const frames = endless || kinds.has("repeating") ? moments(false) : [];
      if (kinds.has("repeating")) frames.push(...(endless ? moments(true) : [{ m: 0, end: true }]));
      if (!frames.length) frames.push({ m: 0, end: true });
      return { frames, held: held.length, endless };
    };
    const seek = (a, f) => {
      const tm = a.effect.getComputedTiming();
      if (tm.endTime !== Infinity && (f.end || kind(a) === "ends")) {
        a.currentTime = tm.endTime;
        return;
      }
      const delay = a.effect.getTiming().delay || 0;
      const cycle = 2 * tm.duration;
      const start = Math.max(0, delay);
      let at = delay + ((f.m + 0.5) / 6) * tm.duration;
      if (at < start && cycle > 0) at += Math.ceil((start - at) / cycle) * cycle;
      const last = delay + tm.activeDuration;
      if (at >= last) at = start + ((f.m + 0.5) / 6) * Math.max(0, last - start);
      a.currentTime = at;
    };
    const pass = (stand) => ({ stand, ...framesOf(list.filter((a) => !stand.has(a))) });
    const passes = [];
    if (resting.size) passes.push(pass(resting));
    if (paused.size && paused.size < resting.size) passes.push(pass(paused));
    passes.push(pass(new Set()));
    const label = (p, f) => {
      const moment = `moment ${f.m + 1} of 6 of its cycle`;
      const held = !f.end ? `held at ${moment}` : p.endless ? `held where it ends, its endless motion at ${moment}` : "held where it ends";
      if (!p.stand.size) return f.end ? `, its motion ${held}` : `, its ${p.endless ? "endless" : "repeating"} motion ${held}`;
      if (p.stand === resting) return p.held ? `, its motion at rest in this frame where it stands and the rest ${held}` : ", its motion where it stands, none of it changing in this frame";
      return `, its paused motion where it stands and the rest ${held}`;
    };
    const isCss = (a) => typeof CSSAnimation !== "undefined" && a instanceof CSSAnimation && a.effect?.target?.style;
    const styled = new Map();
    try {
      for (const a of list) {
        if (isCss(a)) {
          const t = a.effect.target;
          if (!styled.has(t)) {
            styled.set(t, [t.hasAttribute("style"), t.style.getPropertyValue("animation-play-state"), t.style.getPropertyPriority("animation-play-state")]);
            t.style.setProperty("animation-play-state", "paused", "important");
          }
        } else if (a.playState === "running") a.pause();
      }
      for (const a of list) void a.playState; // the inline play state applied before any seek
      // The first frame that fails is reported; the rest of the cycle would repeat it. A frame with every
      // animation at rest where it stands is the one a visitor sees while the screen holds still: it is
      // judged as a screen that is not changing is (a tag cut away fails though none of its text shows).
      judging: for (const p of passes) {
        for (const f of p.frames) {
          for (const [a, at] of saved) {
            if (p.stand.has(a)) a.currentTime = at;
            else seek(a, f);
          }
          readCache = new WeakMap();
          if (judge(p.held > 0, label(p, f))) break judging;
        }
      }
    } finally {
      for (const [t, [had, value, priority]] of styled) {
        if (value) t.style.setProperty("animation-play-state", value, priority);
        else t.style.removeProperty("animation-play-state");
        if (!had && !t.getAttribute("style")) t.removeAttribute("style");
      }
      for (const [a, at, state] of saved) {
        void a.playState; // the play state the page's own rules give it again
        a.currentTime = at;
        if (!isCss(a) && state === "running" && a.playState === "paused") a.play();
      }
      readCache = new WeakMap();
    }
  }
  // `held`: the solution hero's card held at one moment of its story (R.heroAudit). There the screen is read
  // as it stands in that frame, not passed over: any of its text a visitor sees needs its tag readable beside
  // it, and a tag cut away or covered is passed only while none of that screen's text shows either.
  function demos(scope, report, held = false) {
    readCache = new WeakMap(); // each state is read afresh
    let reported = 0;
    const add = (...a) => {
      reported++;
      report(...a);
    };
    const found = { windows: 0, apps: 0, screens: 0 };
    for (const w of scope.querySelectorAll("[role='group'][aria-label$='demo window']")) {
      if (!present(w)) continue;
      found.windows++;
      const wrap = w.closest("[data-software-preview]") || w.parentElement;
      if (!leafWithText(w, R.cfg.demoData).length) add(13, w, `window without "${R.cfg.demoData}" in its title bar`);
      const notes = R.cfg.windowNotes.flatMap((n) => leafWithText(wrap, n));
      if (!notes.length) add(13, w, "window without the illustrative-model note");
      else if (notes.length > 1) add(13, w, `illustrative-model note shown ${notes.length} times`);
      else if (notes[0].getBoundingClientRect().top < w.getBoundingClientRect().bottom - 1) add(13, notes[0], "illustrative-model note is not beneath the window");
      const credit = [...wrap.querySelectorAll("p")].find((x) => quotes(clean(x.textContent)).includes(R.cfg.windowCredit));
      if (!credit || !present(credit)) add(13, w, "window without its aerial photo's credit");
      else if (!credit.querySelector("a[href='https://www.spatial.nsw.gov.au']")) add(13, credit, "the aerial photo's credit does not link to its owner");
      const steps = [...wrap.querySelectorAll("ol button")].map((x) => clean(x.textContent));
      if (steps.join() !== R.cfg.windowSteps.join()) add(13, w, `window's steps read "${steps.join(", ")}"`);
    }
    for (const a of scope.querySelectorAll(`[aria-label="${R.cfg.requestPanelLabel}"]`)) {
      if (!present(a)) continue;
      found.apps++;
      if (a.getAttribute("role") !== "group") add(13, a, 'request panel\'s label is not on a role="group"');
      if (!leafWithText(a, R.cfg.demoData).length) add(13, a, `request panel without "${R.cfg.demoData}"`);
      if (R.cfg.appNote && !leafWithText(a, R.cfg.appNote).length) add(13, a, `request panel without "${R.cfg.appNote}"`);
    }
    // Every coded product screen: a visible Demo data tag, and an illustrative note in its band.
    for (const s of scope.querySelectorAll("[data-demo]")) {
      const name = `(${clean(s.getAttribute("aria-label") || s.textContent, 70)})`;
      const box = s.getBoundingClientRect();
      const inBox = (r) => r.left >= box.left - 1 && r.right <= box.right + 1 && r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
      if (!present(s) || opacityTo(s) < 0.05 || clippedAway(s)) {
        // A screen not shown in this state (a closed reason card's panel) is not counted, but it shows in another state,
        // so its tag is audited all the same: there, not hidden on its own, at least half as opaque as
        // the screen and, where the screen has a box, inside it.
        const boxedScreen = box.width > 0 && box.height > 0;
        const tagged = [...s.querySelectorAll("*")].some((t) => {
          if (clean(t.textContent) !== R.cfg.demoData || [...t.children].some((k) => clean(k.textContent) === R.cfg.demoData)) return false;
          for (let e = t; e && e !== s; e = e.parentElement) if (getComputedStyle(e).display === "none" || e.hasAttribute("hidden")) return false;
          if (getComputedStyle(t).visibility !== getComputedStyle(s).visibility || opacityTo(t, s) < 0.5) return false;
          const r = t.getBoundingClientRect();
          return !boxedScreen || (r.width > 0 && r.height > 0 && inBox(r));
        });
        if (!tagged) add(13, s, `coded screen (not shown in this state) without its "${R.cfg.demoData}" tag`, name);
        continue;
      }
      found.screens++;
      const tags = leafWithText(s, R.cfg.demoData).filter((t) => opacityTo(t, s) >= 0.5 && inBox(t.getBoundingClientRect()));
      // A copy on its way out (inside a box hidden from assistive tech that takes no pointer: a menu's
      // body cross-fading out under the next one) is not read; the copy coming in is.
      // The band, the reach of a hand-over. A screen whose tag is changing in this frame (its clip, place or
      // opacity, on the tag or a box up to its band) is read in frames where it holds still: the solution
      // hero's card at the moments R.heroAudit holds it (`held`); any other screen here, its tag's own
      // animations held (holdChain), each that runs once at its end, each that repeats at moments across
      // its cycle and each at rest in this frame (paused, or not changing yet) where it stands too, so a
      // screen that never settles (a card floating for ever, a fade paused or looping for days) is still
      // read, and so is the frame it shows while it holds still.
      const band = s.closest("[data-band]");
      const tray = s.getAttribute("data-demo") === "tray";
      let leaving = leavingCopy(s);
      const changing = !leaving && !held && tags.some((t) => changingNow(t, band));
      if (changing && s.closest("[data-hero-deck]")) leaving = true;
      if (!tags.length) add(13, s, `coded screen without a visible "${R.cfg.demoData}" tag`, name);
      if (tray && !s.closest("body > header")) add(13, s, 'data-demo="tray" outside the header menus', name);
      if (!tray && !band) add(13, s, "coded screen outside a band, so no illustrative note covers it", name);
      const notes = !tray && band ? R.cfg.demoNotes.flatMap((n) => leafWithText(band, n)).filter((n) => opacityTo(n) >= 0.5) : [];
      if (!tray && band && !notes.length) add(13, s, "coded screen whose band shows no illustrative note", name);
      if (leaving) continue;
      // `still`: the frame is held (the deck at a moment of its loop, or this screen's own motion), where
      // a tag cut away or covered passes only while none of the screen's text shows.
      const judge = (still, at) => {
        const before = reported;
        if (tags.length) {
          const why = tags.map(unreadable);
          if (why.every(Boolean)) {
            const shown = still ? textShown(s, tags) : null;
            const hidden = why.every((w) => /cuts (?:part of )?it away|is painted over it/.test(w));
            if (!still || shown || !hidden) add(13, s, `coded screen whose "${R.cfg.demoData}" tag cannot be read${shown ? ` while its text shows ("${shown}")` : ""}${at}: ${why[0]}`, name);
          }
        }
        if (notes.length) {
          const why = notes.map(unreadable);
          if (why.every(Boolean)) add(13, s, `coded screen whose band's illustrative note cannot be read${at}: ${why[0]}`, name);
        }
        return reported > before;
      };
      if (changing) holdChain(tags, band, judge);
      else judge(held, "");
    }
    R.lastDemos = found;
    return found;
  }
  R.demosFound = () => R.lastDemos;
  // Check 13 on a fixture (SPEC.readingFixtures): what demos() reports for the page as it stands.
  R.demoFixture = () => {
    const out = [];
    demos(document, (check, el, kind) => out.push(kind));
    return out;
  };
  // Check 13 through the solution hero's story: its card ([data-hero-deck]) held at each given moment of its
  // loop (every animation in it seeked there together), and its band audited there, so every scene of the
  // story is judged on every run, not by chance. Its animations are put back where they were after.
  R.heroAudit = (times) => {
    const out = [];
    const counted = R.lastDemos;
    for (const deck of document.querySelectorAll("[data-hero-deck]")) {
      if (!present(deck)) continue;
      const anims = deck.getAnimations({ subtree: true });
      if (!anims.length) continue;
      const saved = anims.map((a) => [a, a.currentTime, a.playState]);
      const scope = deck.closest("[data-band]") || deck;
      try {
        for (const t of times) {
          for (const a of anims) {
            a.pause();
            a.currentTime = t;
          }
          demos(scope, (check, el, kind, detail = "") => out.push({ check, where: where(el), kind: `${kind}, ${t}ms into the hero card's story`, sample: `${R.describe(el)}${detail ? ` ${detail}` : ""}` }), true);
        }
      } finally {
        for (const [a, at, state] of saved) {
          a.currentTime = at;
          if (state === "running") a.play();
        }
        R.lastDemos = counted;
      }
    }
    return out;
  };

  // Check 14 per state: which ids show in which frames.
  R.mediaFrames = () => {
    const out = [];
    for (const f of frames(document.body).values()) {
      out.push({ ids: [...f.ids], where: where(f.frame || f.media), what: f.frame ? (f.frame.tagName === "FIGURE" ? "figure" : f.frame.hasAttribute("data-hover-clip") ? "hover-clip frame" : "film frame") : "loose" });
    }
    return out;
  };
  R.mediaInDom = () => {
    const ids = new Set();
    for (const m of document.querySelectorAll("img, video, source")) {
      for (const s of [m.getAttribute("src"), m.getAttribute("srcset"), m.getAttribute("poster")]) {
        if (!s) continue;
        for (const part of s.split(",")) {
          const id = mediaIdOf(part.trim().split(" ")[0]);
          if (id) ids.add(id);
        }
      }
    }
    return [...ids];
  };

  // Check 5 in the stylesheets: the states the audit never puts an element in (hover, focus, active,
  // checked). A rule under one of them, at any depth of nesting, sets no text-shadow, no
  // background-clip:text and no corner outside CLAUDE.md's radii (the box is unknown here, so a pill is
  // 999px or more, or 50%). Values are resolved on a probe, so var() and rem read as px.
  const STATE = /:(?:hover|focus|focus-visible|focus-within|active|checked)\b/;
  const RADIUS_PROPS = ["border-radius", "border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius", "border-start-start-radius", "border-start-end-radius", "border-end-start-radius", "border-end-end-radius"];
  function stateRules() {
    const out = [];
    const probe = document.createElement("div");
    document.body.appendChild(probe);
    const corners = (prop, value) => {
      probe.style.cssText = "position:absolute;visibility:hidden;width:100px;height:100px";
      probe.style.setProperty(prop, value);
      const cs = getComputedStyle(probe);
      return CORNERS.map((k) => cs[k]);
    };
    const offScale = (part) => {
      const n = parseFloat(part);
      if (part.endsWith("%")) return !(Math.abs(n) < 0.01 || Math.abs(n - 50) < 0.01);
      return !(R.cfg.radii.some((r) => Math.abs(n - r) < 0.01) || n >= 999);
    };
    const rule = (sel, prop, value) => `${clean(sel, 90)} { ${prop}: ${clean(value, 60)} }`;
    const visit = (rules, inState, outer) => {
      for (const r of rules) {
        const sel = r.selectorText ? (outer ? `${outer} ${r.selectorText}` : r.selectorText) : outer;
        const state = inState || STATE.test(r.selectorText || "");
        if (state && r.style) {
          const st = r.style;
          const shadow = st.getPropertyValue("text-shadow").trim();
          if (shadow && !/^(?:none|initial|unset|inherit|revert)/.test(shadow)) out.push({ kind: "text-shadow in a hover, focus, active or checked rule", sample: rule(sel, "text-shadow", shadow) });
          for (const prop of ["background-clip", "-webkit-background-clip"]) {
            if (/\btext\b/.test(st.getPropertyValue(prop))) out.push({ kind: "background-clip: text in a hover, focus, active or checked rule", sample: rule(sel, prop, st.getPropertyValue(prop)) });
          }
          for (const prop of RADIUS_PROPS) {
            const value = st.getPropertyValue(prop).trim();
            if (!value || /^(?:initial|unset|inherit|revert)/.test(value)) continue;
            const off = corners(prop, value).find((v) => v.split(/\s+/).some(offScale));
            if (!off) continue;
            out.push({ kind: "a corner radius other than 0, 4, 8, 10, 12, 16 or 20px, a pill or 50% in a hover, focus, active or checked rule", sample: rule(sel, prop, value === off ? value : `${value} (${off})`) });
            break;
          }
        }
        if (r.cssRules && !(r instanceof CSSKeyframesRule)) visit(r.cssRules, state, sel);
      }
    };
    for (const sheet of document.styleSheets) {
      let rules = null;
      try {
        rules = sheet.cssRules;
      } catch {
        continue;
      }
      visit(rules, false, "");
    }
    probe.remove();
    return out;
  }

  // Page rules (checks 5's header bar and state rules, 9, 11, 21's sticky parts, 22, 23, 24, 44's
  // text): the whole DOM, hidden states included.
  // Check 11's reading of a page: every string a visitor meets, each with where it is and whether it sits
  // in the calculator ("$" is the visitor's own figure there) or a coded demo ([data-demo]).
  // - The text block by block (a block and the inline and contents boxes in it, hidden states included),
  //   a <br> read as a space, soft hyphens and zero-width characters taken out.
  // - The text as the page lays it out: the rendered text (innerText) of each block and of every box that
  //   holds one, up to its band (or <main>, the header or the footer), so a sentence carried across an
  //   inline-block or inline-flex run, a figure beside its label in a flex or grid tile and the lines a
  //   <br> breaks read as one (`joined`: only a match that no single block holds is reported from it); a
  //   box whose own or inner boxes show generated text read with that text in place, and a box in a hidden
  //   state (not laid out, hidden, or in a closed <details>) read from the DOM as it lays out when shown
  //   (laidText), so a closed answer's split sentence reads whole too.
  // - Generated text (::before and ::after content) and a <noscript>'s markup, read as text.
  // - Alt and the aria text, title and placeholder attributes, an option's label and a button's value; the
  //   tab title; the words of every meta tag (the description, the share card's titles, descriptions and
  //   image alt, the site and application names, keywords; not an address, a number or the viewport and
  //   colour settings); and every value of the page's structured data (application/ld+json, and the
  //   values microdata's <meta>, <data> and <time> carry) read with its key ("funder: ...", "ratingValue:
  //   4.9"), with each type and key that SPEC.ldClaims names, in JSON-LD, microdata (itemtype, itemprop) or
  //   RDFa (typeof, property) and by its last part, kept as a claim of its own (a rating, a review, an
  //   award, a funder, a membership or a credential).
  const INVISIBLE = /[­​-‍⁠﻿]/g;
  const claimClean = (s) => quotes(clean((s || "").replace(INVISIBLE, "")));
  const SKIP_META = /^(?:viewport|theme-color|color-scheme|robots|googlebot|format-detection|referrer|generator|next-size-adjust|msapplication-tilecolor)$/i;
  // A name in structured data as SPEC.ldClaims lists it: its last part, so a full or prefixed address
  // ("https://schema.org/AggregateRating", "schema:aggregateRating") reads as its short name.
  const localName = (n) => String(n).trim().split(/[/#:]/).filter(Boolean).pop() || "";
  // The text a box's ::before or ::after shows: its strings and attr() values, up to any "/" that starts
  // its alternative text; never a counter, a quote mark or an image.
  const generated = (el, p) => {
    const cs = getComputedStyle(el, p);
    const c = cs.content;
    if (!c || c === "none" || c === "normal" || cs.display === "none") return "";
    let out = "";
    for (const m of c.matchAll(/"((?:[^"\\]|\\.)*)"|attr\(\s*([\w-]+)\s*\)|(\/)/g)) {
      if (m[3]) break;
      out += m[1] !== undefined ? m[1].replace(/\\(.)/g, "$1") : el.getAttribute(m[2]) || "";
    }
    return out.trim() ? out : "";
  };
  // A box's text as it lays out, read from the DOM: its text in order with each box's generated text in
  // place, a space at each block, flex or grid item, table cell and <br> (where innerText breaks a
  // line) and none at an inline, inline-block or inline-flex box (where innerText runs on). `all`: the
  // whole of it, as it reads when shown (a box in a hidden state); else only what is shown in this
  // state, as innerText reads it (a box not rendered, in a closed <details> or not visible is left out).
  const RUNS_ON = /^(?:inline|inline-block|inline-flex|inline-grid|inline-table|contents|ruby|ruby-base|ruby-text)$/;
  function laidText(root, all) {
    let out = "";
    const visit = (n, top) => {
      if (n.nodeType === 3) {
        if (all || getComputedStyle(n.parentElement).visibility === "visible") out += n.textContent;
        return;
      }
      if (n.nodeType !== 1 || n.matches("script, style, template, noscript, svg title, svg desc")) return;
      if (n.tagName === "BR") {
        out += " ";
        return;
      }
      const cs = getComputedStyle(n);
      if (!all && cs.display !== "contents" && (!n.getClientRects().length || (typeof n.checkVisibility === "function" && !n.checkVisibility()))) return;
      const parent = !top && n.parentElement ? getComputedStyle(n.parentElement).display : "";
      const apart = !top && (!RUNS_ON.test(cs.display) || /(?:^|-)(?:flex|grid)$/.test(parent));
      if (apart) out += " ";
      for (const p of ["::before", "::after"]) {
        if (p === "::after") for (const k of n.childNodes) visit(k, false);
        const g = generated(n, p);
        if (g) out += getComputedStyle(n, p).display === "inline" ? g : ` ${g} `;
      }
      if (apart) out += " ";
    };
    visit(root, true);
    return out;
  }
  function claimTexts() {
    const blocks = new Map();
    const blockOf = (p) => {
      let b = p;
      while (b.parentElement && b !== document.body && ["inline", "contents"].includes(getComputedStyle(b).display)) b = b.parentElement;
      return b;
    };
    const part = (b, s) => {
      if (!blocks.has(b)) blocks.set(b, []);
      blocks.get(b).push(s);
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === 1) {
        if (n.tagName === "BR" && n.parentElement && !n.closest("script, style, noscript, template")) part(blockOf(n.parentElement), " ");
        continue;
      }
      const p = n.parentElement;
      if (!p || !n.textContent.trim() || p.closest("script, style, noscript, template")) continue;
      part(blockOf(p), n.textContent);
    }
    const flags = (el) => ({ calc: !!el.closest("[data-calculator]"), demo: !!el.closest("[data-demo]") });
    const texts = [];
    const own = new Map();
    for (const [b, parts] of blocks) {
      const text = claimClean(parts.join(""));
      if (!text) continue;
      own.set(b, text);
      texts.push({ text, ...flags(b), where: where(b), sample: R.describe(b) });
    }
    // The text as laid out: each block and every box holding one, up to its band. A box shown in this
    // state reads its rendered text (innerText), or, where it or a box in it shows generated text, the
    // same reading with that text in its place (laidText); a box in a hidden state (not laid out, hidden,
    // or in a closed <details>) reads as it would lay out when shown (laidText over all of it). A shown
    // box that holds a part in a hidden state (a closed <details>' answer, a label hidden until hover or
    // focus, a [hidden] line) is read whole as well, as it lays out with that part shown: a question with
    // its closed answer, a figure with its label.
    const stop = (a) => a === document.body || a.matches("main, body > header, body > footer, [data-band], script, style, noscript, template");
    const boxes = new Set();
    for (const b of own.keys()) for (let a = b; a && !stop(a) && !boxes.has(a); a = a.parentElement) boxes.add(a);
    const generatedIn = [...document.querySelectorAll("body *")].filter((e) => !e.closest("script, style, template, noscript") && (generated(e, "::before") || generated(e, "::after")));
    const laidOut = (a) => a.getClientRects().length > 0 && (typeof a.checkVisibility !== "function" || a.checkVisibility({ visibilityProperty: true }));
    const shownBox = (a) => laidOut(a) || getComputedStyle(a).display === "contents";
    const holdsHidden = new Set();
    for (const h of document.querySelectorAll("body *")) {
      if (h.closest("script, style, template, noscript") || shownBox(h) || !h.parentElement || !shownBox(h.parentElement) || !h.textContent.trim()) continue;
      // `h` is the outermost box of a hidden part with text: every box around it, up to its band, holds one.
      for (let up = h.parentElement; up && !stop(up) && !holdsHidden.has(up); up = up.parentElement) if (boxes.has(up)) holdsHidden.add(up);
    }
    const laid = [];
    const seen = new Set();
    const push = (a, text) => {
      if (!text || text === own.get(a) || seen.has(`${text}\u0000${where(a)}`)) return;
      seen.add(`${text}\u0000${where(a)}`);
      laid.push({ text, ...flags(a), joined: true, where: where(a), sample: R.describe(a) });
    };
    for (const a of boxes) {
      const shown = laidOut(a);
      push(a, claimClean(!shown ? laidText(a, true) : generatedIn.some((e) => a.contains(e)) ? laidText(a, false) : a.innerText));
      if (shown && holdsHidden.has(a)) push(a, claimClean(laidText(a, true)));
    }
    // The smallest box first, so a match is reported from the box that reads it most closely.
    texts.push(...laid.sort((x, y) => x.text.length - y.text.length));
    const CLAIM_ATTRS = ["alt", "aria-label", "aria-description", "aria-roledescription", "aria-valuetext", "aria-placeholder", "title", "placeholder", "label"];
    for (const el of document.querySelectorAll("body *")) {
      if (el.closest("script, style, template")) continue;
      const tag = el.tagName.toLowerCase();
      if (tag === "noscript") {
        const t = document.createElement("template");
        t.innerHTML = el.textContent;
        const text = claimClean(t.content.textContent);
        if (text) texts.push({ text, ...flags(el), where: where(el), sample: "<noscript>" });
        continue;
      }
      if (el.closest("noscript")) continue;
      const attrs = [...CLAIM_ATTRS, ...(el.matches("input[type=button], input[type=submit], input[type=reset], button") ? ["value"] : [])];
      for (const attr of attrs) {
        const v = el.getAttribute(attr);
        if (v && v.trim()) texts.push({ text: claimClean(v), ...flags(el), attr: true, where: where(el), sample: `<${tag} ${attr}>` });
      }
      for (const p of ["::before", "::after"]) {
        const text = claimClean(pseudoContent(el, p));
        if (/[a-z0-9]/i.test(text)) texts.push({ text, ...flags(el), where: where(el), sample: `<${tag} ${p}>` });
      }
    }
    if (document.title.trim()) texts.push({ text: claimClean(document.title), calc: false, demo: false, where: "page", sample: "<title>" });
    for (const m of document.querySelectorAll("meta[content]")) {
      const key = m.getAttribute("name") || m.getAttribute("property") || m.getAttribute("itemprop") || "";
      const v = (m.getAttribute("content") || "").trim();
      if (!key || SKIP_META.test(key) || !/[a-z]/i.test(v) || /^(?:https?:|\/)/.test(v)) continue;
      texts.push({ text: claimClean(v), calc: false, demo: false, where: "page", sample: `<meta ${key}>` });
    }
    for (const sc of document.querySelectorAll('script[type="application/ld+json"]')) {
      let data;
      try {
        data = JSON.parse(sc.textContent);
      } catch {
        continue;
      }
      // The terms each object's @context defines (a term for a name: "partOf": "memberOf", or
      // {"@id": "s:memberOf"}), in force for that object and all it holds: a key or a type is read by
      // the last part of the address it stands for, through any prefix or other term it is written in.
      const scope = (ctx, def) => {
        const out = new Map(ctx);
        for (const d of [].concat(def ?? [])) {
          if (d === null) out.clear();
          if (!d || typeof d !== "object") continue; // a remote context (an address) is not fetched
          for (const [term, val] of Object.entries(d)) {
            if (term.startsWith("@")) continue;
            const id = typeof val === "string" ? val : val && typeof val === "object" ? (val["@id"] ?? val["@reverse"]) : null;
            if (typeof id === "string") out.set(term, id);
          }
        }
        return out;
      };
      const nameOf = (ctx, n) => {
        let v = String(n);
        for (let i = 0; i < 8; i++) {
          if (ctx.has(v) && ctx.get(v) !== v) v = ctx.get(v);
          else {
            const m = v.match(/^([^:/]+):(?!\/\/)(.*)$/);
            if (!m || !ctx.has(m[1]) || ctx.get(m[1]) === v) break;
            v = ctx.get(m[1]) + m[2];
          }
        }
        return v.startsWith("@") ? v : localName(v);
      };
      // `keys`: the names a value is read with, its key's own last part and, where a term stands for
      // another name, that name too. Inside a @context only the names as written are read.
      const walk = (v, keys, ctx, inCtx = false) => {
        const names = (n) => [...new Set([localName(n), ...(inCtx ? [] : [nameOf(ctx, n)])])];
        if (v && typeof v === "object") {
          if (!Array.isArray(v)) {
            if (!inCtx && v["@context"] !== undefined) ctx = scope(ctx, v["@context"]);
            const typed = Object.entries(v).filter(([k]) => k === "@type" || (!inCtx && k !== "@context" && nameOf(ctx, k) === "@type"));
            for (const [, ts] of typed)
              for (const t of [].concat(ts ?? [])) for (const n of names(t)) if (R.cfg.ldClaims.types.includes(n)) texts.push({ text: "", ld: `@type ${n}`, calc: false, demo: false, where: "page", sample: "<ld+json @type>" });
          }
          for (const [k, x] of Object.entries(v)) {
            if (Array.isArray(v)) {
              walk(x, keys, ctx, inCtx);
              continue;
            }
            const ks = names(k);
            for (const n of ks) if (R.cfg.ldClaims.keys.includes(n)) texts.push({ text: "", ld: n, calc: false, demo: false, where: "page", sample: `<ld+json ${k}>` });
            walk(x, ks, ctx, inCtx || k === "@context");
          }
        } else if (["string", "number", "boolean"].includes(typeof v)) {
          const s = String(v).trim();
          if (s && !/^https?:\/\//.test(s)) for (const key of keys) texts.push({ text: claimClean(`${key}: ${s}`), calc: false, demo: false, where: "page", sample: `<ld+json ${key}>` });
        }
      };
      walk(data, ["root"], new Map());
    }
    // Microdata and RDFa: an itemtype or typeof, and an itemprop or property, that SPEC.ldClaims names,
    // whatever it says; a value a <meta>, <data> or <time> carries is read with its key.
    for (const el of document.querySelectorAll("[itemtype], [typeof], [itemprop], [property]")) {
      if (el.closest("script, style, template")) continue;
      const tag = el.tagName.toLowerCase();
      const names = (attr) => (el.getAttribute(attr) || "").split(/\s+/).filter(Boolean);
      for (const attr of ["itemtype", "typeof"])
        for (const t of names(attr)) if (R.cfg.ldClaims.types.includes(localName(t))) texts.push({ text: "", ld: `@type ${localName(t)}`, ...flags(el), where: where(el), sample: `<${tag} ${attr}>` });
      for (const attr of ["itemprop", "property"]) {
        for (const k of names(attr)) {
          if (R.cfg.ldClaims.keys.includes(localName(k))) texts.push({ text: "", ld: localName(k), ...flags(el), where: where(el), sample: `<${tag} ${attr}>` });
          const v = (el.getAttribute("content") ?? el.getAttribute("value") ?? (tag === "time" ? el.getAttribute("datetime") : null) ?? "").trim();
          if (attr === "itemprop" && /^(?:meta|data|time)$/.test(tag) && v && !/^(?:https?:|\/)/.test(v)) texts.push({ text: claimClean(`${localName(k)}: ${v}`), ...flags(el), where: where(el), sample: `<${tag} itemprop>` });
        }
      }
    }
    return texts;
  }
  R.claimTexts = claimTexts;
  R.pageAudit = () => {
    const out = [];
    const add = (check, el, kind, detail = "") => out.push({ check, where: el ? where(el) : "page", kind, sample: el ? `${R.describe(el)}${detail ? ` ${detail}` : ""}` : detail });

    // Check 5: the bar in body > header is --nav-h, 56px, tall; the stylesheets' state rules.
    const navH = R.navH();
    for (const v of stateRules()) add(5, null, v.kind, v.sample);
    const bar = document.querySelector("body > header");
    if (Math.abs(navH - R.cfg.navH) > 0.5) add(5, null, `--nav-h computes to ${round(navH)}px, not ${R.cfg.navH}px`);
    if (!bar) add(5, null, "no header bar (body > header)");
    else if (Math.abs(bar.getBoundingClientRect().height - R.cfg.navH) > 0.5) add(5, bar, `the header bar is ${round(bar.getBoundingClientRect().height)}px tall, not ${R.cfg.navH}px`);

    // Check 9: gather every em and i.
    const italics = [...document.body.querySelectorAll("em, i")].map((e) => {
      const heading = e.closest("h1, h2, h3");
      const hcs = heading ? getComputedStyle(heading) : null;
      // The band it sits in, and the heading that labels that band.
      const band = e.closest("[data-band]");
      const labelIds = (band?.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean);
      const labelling = labelIds.map((id) => document.getElementById(id)).filter(Boolean);
      return {
        text: clean(e.textContent),
        heading: heading ? heading.tagName.toLowerCase() : null,
        // A home bento card's title (h3[data-card-title] in #one-system), which may end on an italic of its own.
        cardTitle: !!e.closest("#one-system h3[data-card-title]"),
        headingText: heading ? clean(heading.textContent) : "",
        trailing: heading ? clean(heading.textContent).endsWith(clean(e.textContent)) : false,
        colourMatches: heading ? same(getComputedStyle(e).color, hcs.color) || same(getComputedStyle(e).color, resolveAt(surfaceOf(heading), "color", "var(--s-accent)")) : true,
        inSummary: !!e.closest("summary"),
        inP: !!e.closest("p"),
        inButton: !!e.closest("button, [data-button]"),
        inLetter: !!e.closest(".letter"),
        inEyebrow: !!e.closest(".eyebrow"),
        band: band ? band.getAttribute("data-band") || band.id || "band" : null,
        bandLabelled: labelling.length > 0,
        inLabellingHeading: labelling.some((l) => l.contains(e)),
        where: where(e),
        sample: R.describe(heading || e),
      };
    });

    // Check 11: every string a visitor meets (claimTexts).
    const texts = claimTexts();

    // Figures.
    const numerals = [...document.querySelectorAll("main .numeral, footer .numeral")].map((n) => {
      let item = n;
      while (item.parentElement && item.parentElement !== document.body && item.parentElement.querySelectorAll(".numeral").length === 1 && !item.parentElement.matches("main, section, [data-band]")) item = item.parentElement;
      const block = R.state.items.find((it) => it.el.contains(n))?.el ?? null;
      return {
        text: quotes(clean(n.textContent)),
        item: quotes(clean(item.textContent)),
        block: block ? quotes(clean(block.textContent)) : "",
        links: [...item.querySelectorAll("a[href]")].map((a) => ({ href: a.getAttribute("href"), text: clean(a.textContent), target: a.getAttribute("target") || "", rel: a.getAttribute("rel") || "" })),
        demo: !!n.closest("[data-demo], [data-software-preview], [role='group'][aria-label$='demo window'], [role='group'][aria-label$='demo data'], [role='img']"),
        where: where(n),
        sample: R.describe(n),
      };
    });

    // Check 21: sticky and fixed elements, scroll-driven animations. A sticky block in <main> is a column
    // beside the content that sticks under the header (its top at least --nav-h): a nav, or a block
    // holding a heading, a nav or a form (the home FAQ's enquiry card, which holds no heading), never a
    // band (a [data-band], a section, a block of <main> or one holding a band) and at most two thirds
    // of its band's width. The scan story's stage, its readout and its words are the one pinned scene.
    const header = document.querySelector("body > header, header.nav-bar") || document.querySelector("header");
    const keyframes = (el) => el.getAnimations().flatMap((a) => a.effect?.getKeyframes?.() ?? []);
    const linked = (el) =>
      R.cfg.scrollLinked.some(
        (rule) =>
          (rule.inside ? el.closest(rule.on) : el.matches(rule.on)) &&
          (!rule.band || el.closest(rule.band)) &&
          (!rule.picture || (!!el.querySelector("img, video") && !clean(el.innerText || ""))) &&
          keyframes(el).every((k) => Object.keys(k).every((p) => ["offset", "computedOffset", "easing", "composite", ...rule.props].includes(p))),
      );
    const stories = document.querySelectorAll("[data-scan-story]");
    if (stories.length > 1) add(21, stories[1], "a second pinned scene on one page", "([data-scan-story])");
    const mainBlocks = new Set(R.state.items.map((it) => it.el));
    for (const el of document.body.querySelectorAll("*")) {
      const cs = getComputedStyle(el);
      if ((cs.position === "sticky" || cs.position === "fixed") && !rendered(el)) continue;
      if (cs.position === "sticky" && !(header && header.contains(el))) {
        const below = parseFloat(cs.top) >= navH - 0.5;
        if (below && el.matches("main [data-scan-story] [data-scan-stage]") && !el.querySelector("[data-band], section")) continue;
        const holds = el.matches("nav") || !!el.querySelector("h1, h2, h3, h4, h5, h6, nav, form");
        const isBand = el.matches("[data-band], section, main") || mainBlocks.has(el) || !!el.querySelector("[data-band], section");
        const band = el.parentElement?.closest("[data-band], main") || document.body;
        const share = el.getBoundingClientRect().width / Math.max(1, band.getBoundingClientRect().width);
        const why = [!el.closest("main") ? "outside <main>" : "", !below ? "above the header's bottom" : "", !holds ? "holds no heading, nav or form" : "", isBand ? "a whole band" : "", share > 2 / 3 ? `${Math.round(share * 100)}% of its band's width` : ""].filter(Boolean);
        if (why.length) add(21, el, "sticky element other than a nav or a heading, nav or form column in <main> that sticks under the header", `(top ${cs.top}: ${why.join(", ")})`);
      }
      if (cs.position === "fixed" && !(header && header.contains(el)) && !el.matches('a[href="#main"]')) add(21, el, "fixed element other than the header");
      if (((cs.animationTimeline && !/^(auto|none)$/.test(cs.animationTimeline)) || (cs.viewTimelineName && cs.viewTimelineName !== "none") || (cs.scrollTimelineName && cs.scrollTimelineName !== "none")) && !linked(el)) add(21, el, "scroll-driven animation outside SPEC.scrollLinked");
    }

    // Check 23: placeholders.
    for (const t of texts) if (/\bto come\b/i.test(t.text)) out.push({ check: 23, where: t.where, kind: '"to come"', sample: `${t.sample}` });
    for (const el of document.querySelectorAll("[data-media-placeholder]")) add(23, el, "data-media-placeholder", `(${el.getAttribute("data-media-placeholder")})`);
    for (const el of document.querySelectorAll("main [role='img'], footer [role='img']")) {
      if (el.querySelector("img, video, canvas, svg, picture")) continue;
      if (/photo|portrait|placeholder/i.test(`${el.getAttribute("aria-label") || ""} ${el.textContent}`)) add(23, el, "photo placeholder box");
    }
    R.emptyBoxes = emptyBoxes();

    // Check 44: the reference sites' names, in the page's text and attributes and in the head.
    out.push(...R.references("document"));

    // Check 22: every copy of the canonical link, the description and the share card's tags.
    const values = (selector, attr) => [...document.querySelectorAll(selector)].map((e) => e.getAttribute(attr));
    const head = { canonical: values('link[rel="canonical"]', "href") };
    for (const key of ["description", "og:url", "og:title", "og:description", "og:image", "twitter:title", "twitter:description"]) head[key] = values(`meta[name="${key}"], meta[property="${key}"]`, "content");

    return { violations: out, italics, texts, numerals, links: R.enquiryLinks("body"), title: document.title, head, emptyBoxes: R.emptyBoxes.length };
  };

  // Check 24: every link to /register-interest in a scope, hidden states included.
  R.enquiryLinks = (scopeSel) => {
    const links = [];
    for (const a of document.querySelectorAll(`${scopeSel} a[href]`)) {
      // In-page anchors (the skip link, #parts) are not enquiry routes, even on /register-interest.
      if (a.getAttribute("href").startsWith("#")) continue;
      let url;
      try {
        url = new URL(a.getAttribute("href"), location.href);
      } catch {
        continue;
      }
      if (url.origin !== location.origin || url.pathname.replace(/\/$/, "") !== "/register-interest") continue;
      links.push({ type: url.searchParams.get("type") ?? "", label: labelOf(a), where: where(a), sample: `<a href="${a.getAttribute("href")}">` });
    }
    return links;
  };

  // Check 44: text that names a reference site in a scope ("document" for the page and its head): every
  // text node, hidden states included; the text attributes (alt, aria-label, title, placeholder,
  // aria-description and the other aria text, a value, an option's label, meta content) and a field's
  // value; ::before and ::after content (attr() resolved); and every address an attribute holds
  // (href, src, srcset, poster, action, data), which a request check misses for preconnects and links.
  const TEXT_ATTRS = ["alt", "aria-label", "title", "placeholder", "aria-description", "aria-roledescription", "aria-valuetext", "aria-placeholder", "value", "label", "content"];
  const URL_ATTRS = ["href", "src", "srcset", "poster", "action", "formaction", "data", "xlink:href"];
  const pseudoContent = (el, p) => {
    const c = getComputedStyle(el, p).content;
    if (!c || c === "none" || c === "normal") return "";
    return c.replace(/attr\(\s*([\w-]+)\s*\)/g, (_, name) => el.getAttribute(name) || "").replace(/["']/g, "");
  };
  R.references = (scopeSel) => {
    const root = scopeSel === "document" ? document.documentElement : document.querySelector(scopeSel);
    const out = [];
    if (!root) return out;
    const anyCase = new RegExp(R.cfg.referenceText, "i");
    const brand = new RegExp(R.cfg.referenceBrand);
    // Check 49 reads the same text: what no page says of a house any more and, in the own bands of the homes and solar pages, the
    // tower's words.
    const retired = new RegExp(R.cfg.retiredHome, "i");
    const tower = new RegExp(R.cfg.towerWords, "i");
    const own = (el) => R.cfg.visitRoutes.includes(location.pathname) && el.closest("main") && !el.closest("#onward");
    const old = (el, place, text) => {
      if (!text) return;
      const m = text.match(retired) || (own(el) && text.match(tower));
      if (m) out.push({ check: 49, where: place, kind: m[0].match(retired) ? "a house with a dock, a tap or an app of its own" : "a tower's word on a page we come to", sample: `${R.describe(el)} "…${clean(text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40))}…"` });
    };
    const hit = (text) => {
      const m = text.match(anyCase) || text.match(brand);
      return m ? `"…${clean(text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40))}…"` : null;
    };
    const at = (el) => (el.closest("head") ? "page" : where(el));
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const p = n.parentElement;
      if (!p || p.closest("script, style, noscript, template")) continue;
      old(p, where(p), n.textContent);
      const found = hit(n.textContent);
      if (found) out.push({ check: 44, where: where(p), kind: "text names a reference site (refresh.tech, Legora or ReFresh)", sample: `${R.describe(p)} ${found}` });
    }
    for (const el of [root, ...root.querySelectorAll("*")]) {
      if (el.closest("script, style, noscript, template")) continue;
      for (const attr of TEXT_ATTRS) {
        old(el, at(el), el.getAttribute(attr));
        const found = el.hasAttribute(attr) ? hit(el.getAttribute(attr)) : null;
        if (found) out.push({ check: 44, where: at(el), kind: `${attr} text names a reference site (refresh.tech, Legora or ReFresh)`, sample: `<${el.tagName.toLowerCase()}> ${found}` });
      }
      if ((el.tagName === "INPUT" || el.tagName === "TEXTAREA") && el.value !== el.getAttribute("value")) {
        const found = hit(el.value || "");
        if (found) out.push({ check: 44, where: at(el), kind: "a field's value names a reference site (refresh.tech, Legora or ReFresh)", sample: `<${el.tagName.toLowerCase()}> ${found}` });
      }
      for (const attr of URL_ATTRS) {
        const value = el.getAttribute(attr);
        const m = value && value.match(anyCase);
        if (m) out.push({ check: 44, where: at(el), kind: `an address (${attr}) on a reference site (refresh.tech or legora.com)`, sample: `<${el.tagName.toLowerCase()}> ${clean(value, 90)}` });
      }
      if (el.closest("head")) continue;
      for (const p of ["::before", "::after"]) {
        old(el, at(el), pseudoContent(el, p));
        const found = hit(pseudoContent(el, p));
        if (found) out.push({ check: 44, where: at(el), kind: `${p} content names a reference site (refresh.tech, Legora or ReFresh)`, sample: `${R.describe(el)} ${found}` });
      }
    }
    return out;
  };

  // Empty boxes: a filled or framed rectangle of 96px or more with nothing rendered in it.
  function emptyBoxes() {
    const found = [];
    for (const el of document.querySelectorAll("main *, footer *")) {
      if (inFilm(el) || el.closest("svg") || el.closest("[aria-hidden='true']")) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 96 || r.height < 96 || !rendered(el)) continue;
      const cs = getComputedStyle(el);
      const filled = alphaOf(cs.backgroundColor) > 0.02 && !same(cs.backgroundColor, effectiveBackground(el.parentElement));
      const framed = ["Top", "Right", "Bottom", "Left"].every((s) => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none");
      if (!filled && !framed) continue;
      if (el.matches("img, video, canvas, svg, picture, iframe, input, select, textarea, button, hr")) continue;
      if (el.querySelector("img, video, canvas, svg, picture, iframe, input, select, textarea, button, object, embed")) continue;
      if (clean(el.textContent)) continue;
      found.push(el);
    }
    return found;
  }
  R.emptyBoxCount = () => (R.emptyBoxes || []).length;
  // A box that fills in once it is near the screen (a lazy scene, a loading state) is not a placeholder.
  R.recheckEmptyBox = (i) => {
    const el = R.emptyBoxes[i];
    if (!el || !el.isConnected) return null;
    el.scrollIntoView({ block: "center" });
    return new Promise((resolve) =>
      setTimeout(() => {
        const still = rendered(el) && !el.querySelector("img, video, canvas, svg, picture, iframe, input, select, textarea, button") && !clean(el.textContent);
        const r = el.getBoundingClientRect();
        resolve(still ? { where: where(el), sample: `${R.describe(el)} ${Math.round(r.width)}x${Math.round(r.height)}` } : null);
      }, 2500),
    );
  };

  // Check 21 helpers.
  R.numeralTexts = () => [...document.querySelectorAll("main .numeral")].map((n) => clean(n.textContent));
  R.scrollToNumeral = (i) => {
    const n = document.querySelectorAll("main .numeral")[i];
    if (!n) return null;
    n.scrollIntoView({ block: "center" });
    return clean(n.textContent);
  };
  R.videos = () =>
    [...document.querySelectorAll("video")].map((v) => ({
      id: mediaId(v) || (v.currentSrc || v.querySelector("source")?.getAttribute("src") || "").split("/").pop(),
      playing: !v.paused && !v.ended && v.readyState >= 2,
      paused: v.paused,
      autoplay: v.autoplay,
      controls: v.controls,
      where: where(v),
    }));
  // Watches every video: whenever one starts playing, counts how many are playing at that moment.
  R.watchVideos = () => {
    R.videoPeak = { count: 0, ids: [] };
    const check = () => {
      const playing = [...document.querySelectorAll("video")].filter((v) => !v.paused && !v.ended);
      if (playing.length > R.videoPeak.count) R.videoPeak = { count: playing.length, ids: playing.map((v) => mediaId(v) || (v.currentSrc || "").split("/").pop()) };
    };
    for (const v of document.querySelectorAll("video")) {
      v.addEventListener("playing", check);
      v.addEventListener("play", check);
    }
    check();
    return document.querySelectorAll("video").length;
  };
  R.videoPeakNow = () => R.videoPeak;
  R.filmBottom = () => {
    const films = R.state.items.filter((it) => it.film);
    const last = films[films.length - 1];
    return last ? last.el.getBoundingClientRect().bottom + scrollY : 0;
  };
  R.windows = () =>
    [...document.querySelectorAll("[role='group'][aria-label$='demo window']")].filter(present).map((w, i) => {
      const wrap = w.closest("[data-software-preview]") || w.parentElement;
      const r = w.getBoundingClientRect();
      return { i, where: where(w), canvas: wrap.hasAttribute("data-live-view"), still: wrap.querySelector("[data-view] img")?.currentSrc ?? "", top: r.top + scrollY, bottom: r.bottom + scrollY };
    });
  R.windowStep = (i, step) => {
    const w = [...document.querySelectorAll("[role='group'][aria-label$='demo window']")].filter(present)[i];
    [...(w?.closest("[data-software-preview]")?.querySelectorAll("ol button") ?? [])].find((x) => clean(x.textContent) === step)?.click();
  };
  R.story = () => {
    const el = document.querySelector("[data-scan-story]");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { where: where(el), canvas: !!el.querySelector("canvas[data-ready]"), top: r.top + scrollY, bottom: r.bottom + scrollY };
  };
  R.draws = () => window.__p7draws || 0;

  // Reveals under reduced motion: the opacity and transform of each element the moment it first comes
  // on screen, compared with its state once the page has been still for a while.
  R.firstSeen = new Map();
  R.recordFirstSeen = () => {
    for (const el of document.querySelectorAll("main *")) {
      if (R.firstSeen.has(el) || el.closest("[data-software-preview], [role='group'][aria-label$='demo window'], video, canvas, svg")) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || r.width < 2 || r.height < 2) continue;
      const cs = getComputedStyle(el);
      R.firstSeen.set(el, `${cs.opacity}|${cs.transform}`);
    }
    return R.firstSeen.size;
  };
  R.firstSeenChanges = () => {
    const changed = [];
    const parse = (state) => {
      const [opacity, transform] = state.split("|");
      const m = transform.match(/matrix\(([^)]+)\)/);
      const v = m ? m[1].split(",").map(Number) : [1, 0, 0, 1, 0, 0];
      return { opacity: Math.round(parseFloat(opacity) * 100) / 100, dx: Math.round(v[4]), dy: Math.round(v[5]) };
    };
    for (const [el, then] of R.firstSeen) {
      if (!el.isConnected || changed.some((c) => c.el.contains(el))) continue;
      const cs = getComputedStyle(el);
      const now = `${cs.opacity}|${cs.transform}`;
      if (now === then) continue;
      const a = parse(then);
      const b = parse(now);
      const parts = [a.opacity !== b.opacity ? `opacity ${a.opacity} to ${b.opacity}` : "", a.dx !== b.dx || a.dy !== b.dy ? `moved ${Math.abs(b.dy - a.dy) || Math.abs(b.dx - a.dx)}px` : ""].filter(Boolean);
      changed.push({ el, where: where(el), sample: `${R.describe(el)} (${parts.join(", ") || "transform changed"})` });
    }
    return changed.map(({ where: w, sample }) => ({ where: w, sample }));
  };
  R.tabCrossfade = () => {
    const out = [];
    for (const list of document.querySelectorAll('main [role="tablist"]')) {
      const tabs = [...list.querySelectorAll('[role="tab"]')].filter(rendered);
      const current = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
      const next = tabs[(current + 1) % tabs.length];
      if (!next || tabs.length < 2) continue;
      out.push({ list, next, back: tabs[Math.max(0, current)] });
    }
    R.fadeTargets = out;
    return out.length;
  };
  R.clickFade = (i) => {
    const t = R.fadeTargets[i];
    t.next.click();
    return new Promise((resolve) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const panel = document.getElementById(t.next.getAttribute("aria-controls"));
          const opacity = panel ? parseFloat(getComputedStyle(panel).opacity) : 1;
          const res = { where: where(t.list), opacity, sample: R.describe(t.next) };
          t.back.click();
          resolve(res);
        }),
      ),
    );
  };
  R.tracks = () => {
    R.trackEls = [];
    for (const ul of document.querySelectorAll("main ul, main ol")) {
      const cs = getComputedStyle(ul);
      if (!/(auto|scroll)/.test(cs.overflowX) || ul.scrollWidth <= ul.clientWidth + 2 || !rendered(ul)) continue;
      const buttons = ul.parentElement ? [...ul.parentElement.querySelectorAll(":scope > div button")] : [];
      if (buttons.length < 2) continue;
      R.trackEls.push({ ul, prev: buttons[0], next: buttons[1] });
    }
    return R.trackEls.length;
  };
  R.snapTrack = (i) => {
    const t = R.trackEls[i];
    t.ul.scrollLeft = 0;
    t.ul.scrollIntoView({ block: "center" });
    const start = t.ul.scrollLeft;
    t.next.click();
    return new Promise((resolve) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const early = t.ul.scrollLeft;
          setTimeout(() => {
            const late = t.ul.scrollLeft;
            t.ul.scrollLeft = 0;
            resolve({ where: where(t.ul), start, early, late, sample: R.describe(t.next) });
          }, 700);
        }),
      ),
    );
  };

  // Hover under reduced motion (check 21): every pill and every link or button with an icon. Hovered, its
  // label copies and arrows (each span and svg inside it) keep their places inside it: a hover may change
  // colours at once, never slide a label out or nudge an arrow (CLAUDE.md: none of it moves under reduced
  // motion). Measured against the control's own box, so a card rising around it is not counted here.
  R.hoverTargets = () => {
    // The header's controls last: hovering a menu's button may open its panel over the page.
    const all = [...new Set([...document.querySelectorAll("body [data-button], body a[href], body button")])].filter(
      (el) => rendered(el) && !el.closest("[aria-hidden='true'], [inert]") && (el.matches("[data-button]") || el.querySelector("svg")) && el.getBoundingClientRect().width > 4,
    );
    R.hoverEls = [...all.filter((el) => !el.closest("body > header")), ...all.filter((el) => el.closest("body > header"))];
    return R.hoverEls.length;
  };
  const partsOf = (el) => {
    const box = el.getBoundingClientRect();
    return [...el.querySelectorAll("span, svg")].map((c) => {
      const r = c.getBoundingClientRect();
      return rendered(c) && r.width > 0 && r.height > 0 ? [Math.round((r.left - box.left) * 2) / 2, Math.round((r.top - box.top) * 2) / 2] : null;
    });
  };
  R.hoverBefore = (i) => {
    const el = R.hoverEls[i];
    if (!el?.isConnected || !rendered(el)) return null;
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    R.hoverParts = partsOf(el);
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    // Only a control the pointer can reach at its centre is hovered (not one under the header or a panel).
    const top = document.elementFromPoint(x, y);
    return top && (el === top || el.contains(top)) ? { x, y } : null;
  };
  R.hoverAfter = (i) =>
    new Promise((resolve) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          setTimeout(() => {
            try {
              const el = R.hoverEls[i];
              const now = partsOf(el);
              const parts = [...el.querySelectorAll("span, svg")];
              const moved = now
                .map((p, k) => (p && R.hoverParts[k] && (Math.abs(p[0] - R.hoverParts[k][0]) > 0.5 || Math.abs(p[1] - R.hoverParts[k][1]) > 0.5) ? `${parts[k].tagName.toLowerCase()} ${p[0] - R.hoverParts[k][0]},${p[1] - R.hoverParts[k][1]}px` : null))
                .filter(Boolean);
              resolve(moved.length ? { where: where(el), sample: `${R.describe(el)} (${moved.slice(0, 3).join("; ")})` } : null);
            } catch (err) {
              resolve({ where: "page", sample: `the hover probe could not measure a control (${String(err.message).slice(0, 80)})` });
            }
          }, 80),
        ),
      ),
    );

  // Pinning: page positions of sizeable elements, compared at two scroll positions.
  // A reveal still waiting below the fold (hidden, offset 12px) moves once when it enters: not pinning.
  const awaitingReveal = (el) => {
    for (let e = el.closest("[data-reveal]"); e; e = e.parentElement?.closest("[data-reveal]")) {
      const cs = getComputedStyle(e);
      if (Number(cs.opacity) < 0.99 || (cs.transform !== "none" && !/^matrix\(1, 0, 0, 1, 0, 0\)$/.test(cs.transform))) return true;
    }
    return false;
  };
  // What a running infinite animation moves (bubble drift, glow drift, a marquee) drifts on its own: it
  // is not sampled. Only an animation whose keyframes move its target counts (a transform, translate,
  // rotate, scale, offset path, inset or margin); a loop of colour or opacity moves nothing.
  const MOVES = /^(?:transform|translate|rotate|scale|offset[A-Z]|top|left|right|bottom|inset|margin)/;
  const moves = (a) => {
    try {
      return a.effect.getKeyframes().some((k) => Object.keys(k).some((p) => MOVES.test(p)));
    } catch {
      return true;
    }
  };
  // Read at both ends of the scroll: a loop that waits off screen runs only once its scene is in view.
  const drifts = () =>
    document
      .getAnimations()
      .filter((a) => a.playState === "running" && a.effect?.getTiming?.().iterations === Infinity && moves(a))
      .map((a) => a.effect.target)
      .filter(Boolean);
  R.positions = () => {
    const linkedBoxes = R.cfg.scrollLinked.map((rule) => rule.on).join(", ");
    R.posEls = [];
    const pos = [];
    const drifting = drifts();
    for (const el of document.querySelectorAll("main *")) {
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) continue;
      if (awaitingReveal(el) || el.closest(linkedBoxes) || drifting.some((t) => t.contains(el))) continue;
      let fixed = false;
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        const p = getComputedStyle(e).position;
        if (p === "fixed" || p === "sticky") {
          fixed = true;
          break;
        }
      }
      if (fixed) continue;
      R.posEls.push(el);
      pos.push(r.top + scrollY);
    }
    R.posPrev = pos;
    return pos.length;
  };
  // Where every sampled box stands now, kept in the order it was read (null: gone from the page, or no longer laid out).
  R.seePlaces = () => {
    (R.posSeen ??= []).push(R.posEls.map((el) => (el.getClientRects().length ? el.getBoundingClientRect().top + scrollY : null)));
    return R.posSeen.length;
  };
  const near = (a, b) => a !== null && b !== null && Math.abs(a - b) <= 3;
  const clocked = (el) => el.ownerSVGElement || el.parentElement?.closest("[data-software-preview] > [data-demo]");
  R.drawingsMoved = () => R.posEls.some((el, i) => clocked(el) && !near(R.posSeen[0][i], R.posPrev[i]));
  // A drawing run from code keeps a clock of its own (the height tool's drone, the hose drawn after it). What follows
  // the scroll stands where it stood each time the page comes back to the same place; what follows a clock does not.
  // Only a part inside an svg, or inside the software window's screen, whose story plays while it is in view, is given that
  // second look: the svg, the screen, and every box around them, is held to the page.
  R.positionChanges = () => {
    const moved = [];
    const drifting = drifts();
    const [there, back, again] = R.posSeen;
    R.posEls.forEach((el, i) => {
      if (there[i] === null || near(there[i], R.posPrev[i]) || drifting.some((t) => t.contains(el))) return;
      if (back && clocked(el) && !(near(back[i], R.posPrev[i]) && near(again[i], there[i]))) return;
      if (!moved.some((m) => m.el.contains(el))) moved.push({ el, delta: Math.round(there[i] - R.posPrev[i]) });
    });
    return moved.slice(0, 5).map((m) => ({ where: where(m.el), sample: `${R.describe(m.el)} moved ${m.delta}px` }));
  };

  // What the scroll still moves (a scroll or view timeline whose keyframes move their target).
  R.scrollMoves = () =>
    document
      .getAnimations()
      .filter((a) => a.timeline && a.timeline !== document.timeline && moves(a) && a.effect?.target)
      .map((a) => ({ where: where(a.effect.target), sample: R.describe(a.effect.target) }));

  // Checks 8 and 26: the rendered lines of an element, each with its words. Words are whitespace-separated runs of the
  // element's text (a run that crosses an inline element, "pre-<em>launch</em>", stays one word while
  // it stays on one line); each word is placed by its Range rect, and rects are grouped into lines by
  // their vertical middle. Text in svg, .sr-only and aria-hidden parts is not counted.
  const lines = (el) => {
    const range = document.createRange();
    const frags = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const p = n.parentElement;
      if (!p || p.closest("svg, .sr-only, [aria-hidden='true'], script, style")) continue;
      const t = n.textContent;
      for (const m of t.matchAll(/\S+/g)) {
        range.setStart(n, m.index);
        range.setEnd(n, m.index + m[0].length);
        const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
        if (!rects.length) continue;
        frags.push({ text: m[0], node: n, start: m.index, end: m.index + m[0].length, len: t.length, rect: rects[0], last: rects[rects.length - 1] });
      }
    }
    const words = [];
    for (const f of frags) {
      const prev = words[words.length - 1];
      const glued = prev && prev.lastFrag.node !== f.node && prev.lastFrag.end === prev.lastFrag.len && f.start === 0 && Math.abs(prev.lastFrag.last.top - f.rect.top) < Math.max(4, f.rect.height / 2);
      if (glued) {
        prev.text += f.text;
        prev.lastFrag = f;
      } else words.push({ text: f.text, rect: f.rect, lastFrag: f });
    }
    const out = [];
    for (const w of words) {
      const mid = (w.rect.top + w.rect.bottom) / 2;
      let line = out.find((l) => mid >= l.top && mid <= l.bottom);
      if (!line) {
        line = { top: w.rect.top, bottom: w.rect.bottom, words: [] };
        out.push(line);
      }
      line.words.push(w.text);
    }
    return out.sort((a, b) => a.top - b.top).map((l) => l.words);
  };
  R.lines = (sel) => {
    const el = document.querySelector(sel);
    return el ? lines(el) : null;
  };
  // Band-level paragraphs: not inside a component, a form, the coded UI, the policy text, the letter,
  // a link, a list item or the footer; not an eyebrow, not a stat's source line.
  const NOT_BAND_LEVEL = "li, [data-card], [data-accordion], form, [data-form-success], [data-ui], [data-prose], .letter, label, button, a, figure, dl, nav, summary, details, footer, [data-calculator], .sr-only";
  // Check 26: no orphaned last word in headings and band-level intro paragraphs.
  R.orphans = (scopeIndex = null) => {
    const scope = scopeIndex === null ? document : R.state.items[scopeIndex]?.el;
    if (!scope) return [];
    const out = [];
    const heads = [...scope.querySelectorAll("h1, h2, h3")].filter((h) => (h.closest("main") || h.closest("body > footer")) && !h.closest("[data-ui]"));
    const intros = [...scope.querySelectorAll("p")].filter((p) => p.closest("main") && !p.matches(".eyebrow") && !p.closest(NOT_BAND_LEVEL) && !p.querySelector("a[target='_blank']"));
    for (const el of [...heads, ...intros]) {
      if (!rendered(el)) continue;
      const ls = lines(el);
      if (ls.length < 2) continue;
      const last = ls[ls.length - 1];
      if (last.length === 1) out.push({ where: where(el), tag: el.tagName.toLowerCase(), lines: ls.length, word: last[0], sample: R.describe(el) });
    }
    return out;
  };
  // Check 8: centred p, li and h1-h3 that run over max lines. An li is measured only when it holds no
  // block of text of its own (its p or heading is measured instead).
  R.centredRuns = (max, scopeIndex = null) => {
    const scope = scopeIndex === null ? document.body : R.state.items[scopeIndex]?.el;
    if (!scope) return [];
    const out = [];
    for (const el of scope.querySelectorAll("p, li, h1, h2, h3")) {
      if (!rendered(el) || el.closest("svg, .sr-only") || !/center/.test(getComputedStyle(el).textAlign)) continue;
      if (el.tagName === "LI" && [...el.querySelectorAll("*")].some((k) => !/^(inline|contents)/.test(getComputedStyle(k).display) && clean(k.textContent))) continue;
      const n = lines(el).length;
      if (n > max) out.push({ where: where(el), tag: el.tagName.toLowerCase(), lines: n, sample: R.describe(el) });
    }
    return out;
  };

  // Check 33: the calculator.
  R.calc = () => {
    const form = document.querySelector("[data-calculator]");
    if (!form) return null;
    const fields = [...form.querySelectorAll("input, select, textarea")].filter((f) => f.type !== "hidden");
    const unlabelled = fields.filter((f) => !(f.labels && f.labels.length) && !f.getAttribute("aria-label") && !f.getAttribute("aria-labelledby")).map((f) => R.describe(f) || `<${f.tagName.toLowerCase()}#${f.id}>`);
    const live = [...form.querySelectorAll("[role='status'], [role='alert'], [role='log'], [aria-live]")].filter((e) => e.getAttribute("aria-live") !== "off");
    const liveInfo = live.map((e) => ({ tag: e.tagName.toLowerCase(), srOnly: e.classList.contains("sr-only") || /inset\(50%|rect\(0/.test(getComputedStyle(e).clip + getComputedStyle(e).clipPath), sample: R.describe(e) }));
    const band = form.closest("[data-band]") || form;
    return { unlabelled, live: liveInfo, ids: fields.map((f) => f.id), bandText: quotes(clean(band.innerText)), where: where(form) };
  };
  R.calcRead = (ids) => {
    const out = {};
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) {
        out[id] = null;
        continue;
      }
      const copy = el.cloneNode(true);
      copy.querySelectorAll(".sr-only").forEach((n) => n.remove());
      out[id] = { text: clean(copy.textContent), overflow: el.scrollWidth > el.clientWidth + 0.5, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth };
    }
    const status = document.querySelector("[data-calculator] [role='status'], [data-calculator] [aria-live]");
    out.status = status ? clean(status.textContent) : null;
    return out;
  };
  // Every distinct text each output shows, frame by frame, until stopped: a tween shows in-between values.
  R.calcWatch = (ids) => {
    R.calcSeen = Object.fromEntries(ids.map((id) => [id, []]));
    R.calcWatching = true;
    const tick = () => {
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const copy = el.cloneNode(true);
        copy.querySelectorAll(".sr-only").forEach((n) => n.remove());
        const t = clean(copy.textContent);
        const seen = R.calcSeen[id];
        if (seen[seen.length - 1] !== t) seen.push(t);
      }
      if (R.calcWatching) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return true;
  };
  R.calcWatchStop = () => {
    R.calcWatching = false;
    return R.calcSeen;
  };
  R.storageCount = () => {
    let n = 0;
    try {
      n += localStorage.length + sessionStorage.length;
    } catch {
      // Storage blocked: nothing can be stored either.
    }
    return n;
  };
  R.overflowX = () => {
    const de = document.documentElement;
    const vw = de.clientWidth;
    const past = [...document.querySelectorAll("[data-calculator] *")].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && (r.right > vw + 1 || r.left < -1);
    });
    return { root: de.scrollWidth, body: document.body.scrollWidth, viewport: vw, past: past.slice(0, 3).map((e) => R.describe(e)) };
  };

  // Check 41: hover clips.
  R.hoverClips = () =>
    [...document.querySelectorAll("[data-hover-clip]")].map((el, i) => {
      el.setAttribute("data-p7-clip", String(i));
      const r = el.getBoundingClientRect();
      const card = el.closest("[data-card]") || el;
      const link = card.querySelector("a[href]");
      if (link) link.setAttribute("data-p7-clip-link", String(i));
      const still = el.querySelector("img");
      return { i, where: where(el), video: !!el.querySelector("video"), link: !!link, height: Math.round(card.getBoundingClientRect().height * 10) / 10, width: r.width, still: still ? { shown: rendered(still) && Number(getComputedStyle(still).opacity) > 0.5, id: mediaId(still) } : null, sample: R.describe(card.querySelector("h3") || card) };
    });
  R.clipState = (i) => {
    const el = document.querySelector(`[data-p7-clip="${i}"]`);
    if (!el) return null;
    const card = el.closest("[data-card]") || el;
    const own = el.querySelector("video");
    const videos = [...document.querySelectorAll("video")];
    const playing = videos.filter((v) => !v.paused && !v.ended);
    return {
      height: Math.round(card.getBoundingClientRect().height * 10) / 10,
      own: own ? { paused: own.paused, readyState: own.readyState, src: own.currentSrc || own.getAttribute("src") || "", time: own.currentTime } : null,
      ownPlaying: !!own && playing.includes(own),
      others: playing.filter((v) => v !== own).map((v) => mediaId(v) || (v.currentSrc || "").split("/").pop()),
    };
  };

  // The header's menus: every rendered button in body > header that opens a panel (the three desktop
  // panels from 1024, the phone menu's button below it), and inside an open panel each button that
  // opens a list of its own (the phone menu's sections, [data-menu-group]: they stay mounted, and while
  // closed are not drawn and inert, so rendered() leaves them out).
  R.menuButtons = () => {
    const header = document.querySelector("body > header");
    R.menuEls = header ? [...header.querySelectorAll("button[aria-controls][aria-expanded]")].filter(rendered) : [];
    return R.menuEls.map((b) => labelOf(b) || b.getAttribute("aria-controls"));
  };
  const opens = (b) => {
    if (!b || !b.isConnected) return false;
    if (b.getAttribute("aria-expanded") !== "true") b.click();
    return true;
  };
  R.openMenu = (i) => opens(R.menuEls?.[i]);
  // The panel button i opened, once it renders: the labels of its own section buttons.
  R.menuPanel = (i) => {
    const b = R.menuEls?.[i];
    const panel = b && b.getAttribute("aria-expanded") === "true" ? document.getElementById(b.getAttribute("aria-controls")) : null;
    if (!panel || !rendered(panel)) return null;
    R.subEls = [...panel.querySelectorAll("button[aria-controls][aria-expanded]")].filter(rendered);
    return R.subEls.map((s) => labelOf(s) || s.getAttribute("aria-controls"));
  };
  R.openSub = (j) => opens(R.subEls?.[j]);
  // What of the header's menus is still open or still on the page (a panel or its dim scrim mid exit, a
  // button still expanded, a panel a button controls still mounted): none once every menu has shut.
  R.menusOpen = () => {
    const header = document.querySelector("body > header");
    const open = [];
    for (const e of document.querySelectorAll("[data-menu-panel], [data-menu-scrim]")) open.push(e.hasAttribute("data-menu-panel") ? "the menu panel" : "the menu scrim");
    for (const b of header ? header.querySelectorAll("button[aria-controls][aria-expanded]") : []) {
      const label = labelOf(b) || b.getAttribute("aria-controls");
      if (b.getAttribute("aria-expanded") === "true") open.push(`"${label}" expanded`);
      else if (document.getElementById(b.getAttribute("aria-controls"))) open.push(`"${label}"'s panel mounted`);
    }
    return open;
  };
  R.subOpen = (j) => {
    const b = R.subEls?.[j];
    const list = b && b.getAttribute("aria-expanded") === "true" ? document.getElementById(b.getAttribute("aria-controls")) : null;
    return !!list && rendered(list);
  };
}

// Counts WebGL draw calls, so the checks can tell whether the live window renders off screen.
function drawCounter() {
  window.__p7draws = 0;
  const wrap = (proto) => {
    if (!proto) return;
    for (const name of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced", "drawRangeElements"]) {
      const original = proto[name];
      if (typeof original !== "function") continue;
      proto[name] = function (...args) {
        window.__p7draws++;
        return original.apply(this, args);
      };
    }
  };
  wrap(window.WebGLRenderingContext?.prototype);
  wrap(window.WebGL2RenderingContext?.prototype);
}

// ---------------------------------------------------------------------------------------------------
// Node side.
// ---------------------------------------------------------------------------------------------------
const opts = parseArgs(process.argv.slice(2));
const chromium = loadChromium();
const content = loadContent();
const manifest = JSON.parse(readFileSync(path.join(ROOT, "scripts/media/manifest.json"), "utf8")).assets;
const manifestIds = new Set(manifest.map((a) => a.id));
const fontFiles = readdirSync(path.join(ROOT, "src/fonts")).filter((f) => f.endsWith(".woff2"));
const fontHashes = new Map(fontFiles.map((f) => [createHash("sha1").update(readFileSync(path.join(ROOT, "src/fonts", f))).digest("hex"), f]));

try {
  const res = await fetch(`${opts.base}/`, { redirect: "manual" });
  if (res.status >= 500) throw new Error(`status ${res.status}`);
} catch (err) {
  fail(`Cannot reach ${opts.base} (${err.message}). Serve a production build first (npm run build && npm run start) and pass its URL.`);
}

let browser;
try {
  browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
} catch (err) {
  fail(`Chromium could not start: ${String(err.message).split("\n")[0]}\nInstall it with: npm i -D playwright && npx playwright install chromium`);
}

const cfg = {
  retiredCaption: SPEC.retiredCaption,
  demoData: SPEC.demoData,
  windowNotes: SPEC.windowNotes,
  demoNotes: SPEC.demoNotes,
  windowCredit: SPEC.windowCredit,
  windowSteps: SPEC.windowSteps,
  scrollLinked: SPEC.scrollLinked,
  requestPanelLabel: SPEC.requestPanelLabel,
  appNote: content.appNote ?? null,
  tagline: content.tagline ?? null,
  radii: SPEC.radii,
  navH: SPEC.navH,
  minText: SPEC.minText,
  minHeading: SPEC.minHeading,
  maxUppercase: SPEC.maxUppercase,
  referenceText: SPEC.referenceText,
  referenceBrand: SPEC.referenceBrand,
  retiredHome: SPEC.retiredHome,
  towerWords: SPEC.towerWords,
  visitRoutes: SPEC.visitRoutes,
  ldClaims: SPEC.ldClaims,
};

const call = (page, fn, arg) => page.evaluate(fn, arg);
const R = (page, name, ...args) => page.evaluate(([n, a]) => window.__p7rules[n](...a), [name, args]);
const fmt = (n) => Math.round(n).toLocaleString("en-AU");
// After a menu is shut (Escape), wait until it has left the page: no panel or scrim mid exit, no button
// expanded (polled up to 3s, as a busy machine can hold an exit's frames). What is still open after that is
// returned, so the audit that follows never starts under a panel.
async function menusShut(page) {
  let open = [];
  for (let t = 0; t < 30; t++) {
    open = await R(page, "menusOpen");
    if (!open.length) return [];
    await page.waitForTimeout(100);
  }
  return open;
}
const SINGLE_QUOTES = new RegExp(`[${String.fromCharCode(0x2018, 0x2019)}]`, "g");
const DOUBLE_QUOTES = new RegExp(`[${String.fromCharCode(0x201c, 0x201d)}]`, "g");
const norm = (s) => (s || "").replace(SINGLE_QUOTES, "'").replace(DOUBLE_QUOTES, '"').replace(/\s+/g, " ").trim();

async function settlePage(page, vh) {
  await call(page, () => document.fonts.ready.then(() => true));
  const height = await call(page, () => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += Math.round(vh * 0.6)) {
    await call(page, (v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await call(page, () => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(200);
  await call(page, () => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
  await R(page, "idle", 3000);
}

// Every page the checks open: the page library, the draw counter, the intro already seen (a session
// in which it has played; check 45 opens its own without), then the --inject mutation, last, so a
// self-test can clear the key again. Its requests to a reference site are kept for check 44 (refs).
async function newPage(width, extra = {}, { introSeen = true } = {}) {
  const vp = VIEWPORTS[width] ?? { width, height: width < 800 ? 844 : 900, mobile: width < 800 };
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: vp.mobile, hasTouch: vp.mobile, ...extra });
  await context.addInitScript(pageLib);
  await context.addInitScript(drawCounter);
  if (introSeen)
    await context.addInitScript((key) => {
      try {
        sessionStorage.setItem(key, "1");
      } catch {
        // No storage: the head script then never starts the intro either.
      }
    }, SPEC.introKey);
  if (opts.inject) await context.addInitScript({ content: opts.inject.content });
  const refs = [];
  context.on("request", (req) => {
    let host = "";
    try {
      host = new URL(req.url()).hostname;
    } catch {
      return;
    }
    if (SPEC.referenceHost.test(host)) refs.push(`${req.resourceType()} ${req.url()}`);
  });
  const page = await context.newPage();
  return { context, page, vp, refs };
}
// Check 44: a pass's requests to a reference site, as failures.
const judgeRefs = (refs, add) => {
  for (const r of new Set(refs)) add(44, "page", "a request to a reference site (refresh.tech or legora.com)", r);
};

// The not-found route must answer 404 (its page is the site's own); every other route below 400.
async function load(page, route) {
  try {
    const res = await page.goto(opts.base + route, { waitUntil: "networkidle", timeout: 60000 });
    const status = res ? res.status() : null;
    if (route === NOT_FOUND ? status !== 404 : !status || status >= 400) return `HTTP ${status ?? "no response"}${route === NOT_FOUND ? ", not 404" : ""}`;
  } catch (err) {
    return String(err.message).split("\n")[0];
  }
  await R(page, "configure", cfg);
  await R(page, "discover");
  return null;
}

// Italics (check 9): the per-em rules, then at most one em per band, inside the heading that labels it.
function judgeItalics(italics, add) {
  for (const e of italics) {
    if (e.heading === "h3" && !e.cardTitle) add(9, e.where, "italic in an h3 (only a home bento card's title may end on one)", e.sample);
    else if (e.inSummary) add(9, e.where, "italic in a summary", e.sample);
    else if (e.inButton) add(9, e.where, "italic in a button", e.sample);
    else if (e.inLetter) add(9, e.where, "italic in the letter (.letter)", e.sample);
    else if (e.inEyebrow) add(9, e.where, "italic in an eyebrow", e.sample);
    else if (e.inP) add(9, e.where, "italic in a paragraph", e.sample);
    else if (!e.heading) add(9, e.where, "italic outside a heading", e.sample);
    else {
      if (!e.trailing) add(9, e.where, "italic is not the heading's trailing phrase", `${e.sample} ("${e.text}")`);
      if (!e.colourMatches) add(9, e.where, "italic not in its heading's colour", e.sample);
    }
  }
  const byBand = new Map();
  for (const e of italics) {
    if (!e.band || e.cardTitle) continue;
    if (!byBand.has(e.band)) byBand.set(e.band, []);
    byBand.get(e.band).push(e);
  }
  for (const [band, list] of byBand) {
    if (list.length > 1) add(9, list[1].where, `${list.length} italics in band #${band}: at most one per section`, list.map((e) => `"${e.text}"`).join(", "));
    for (const e of list) {
      if (!e.heading || e.heading === "h3") continue;
      if (!e.bandLabelled) add(9, e.where, `italic in band #${band}, which has no aria-labelledby heading`, `${e.sample} ("${e.text}")`);
      else if (!e.inLabellingHeading) add(9, e.where, `italic outside the heading that labels band #${band}`, `${e.sample} ("${e.text}")`);
    }
  }
}

// Claims and figures (check 11).
function judgeClaims(texts, numerals, add) {
  if (content.error) {
    add(11, "page", "claims not checked", content.error);
    return;
  }
  const allowed = content.allowed.map(([name, text]) => [name, norm(text)]);
  const approvals = content.approvals.map(norm);
  const inside = (text, index, length, phrases) => phrases.some((p) => {
    for (let from = text.indexOf(p); from >= 0; from = text.indexOf(p, from + 1)) if (index >= from && index + length <= from + p.length) return true;
    return false;
  });
  // The laid-out text (`joined`) adds only what no single block holds: a match a block holds was judged
  // there, with its own allowed sentences, calculator and demo; and a work-done match that any demo's own
  // text holds is that demo's data. Each such match is reported once, from the smallest box that reads it.
  const blockHay = texts.filter((t) => !t.joined && !t.ld).map((t) => t.text).join("\u0000");
  const demoHay = texts.filter((t) => t.demo && !t.attr && !t.ld).map((t) => t.text).join("\u0000");
  const joinedSeen = new Set();
  for (const t of texts) {
    // Structured data whose @type or key is itself a claim (SPEC.ldClaims).
    if (t.ld) {
      add(11, t.where, "structured data that claims a rating, a review, an award, backing, a membership or a credential", `${t.sample} (${t.ld}, SPEC.ldClaims)`);
      continue;
    }
    for (const [word, re] of SPEC.banned) {
      // "$" is the visitor's own figure inside the calculator (B24); "price" stays banned everywhere.
      if (word === "$" && t.calc) continue;
      // A coded demo's own operating data, in its text (SPEC.demoClaimKinds).
      const demoKind = SPEC.demoClaimKinds.includes(word);
      if (t.demo && !t.attr && demoKind) continue;
      for (const m of t.text.matchAll(re)) {
        if (inside(t.text, m.index, m[0].length, allowed.map(([, text]) => text))) continue;
        if (t.joined) {
          if (blockHay.includes(m[0]) || (demoKind && demoHay.includes(m[0])) || joinedSeen.has(`${word}|${m[0]}`)) continue;
          joinedSeen.add(`${word}|${m[0]}`);
        }
        const ctx = t.text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40);
        add(11, t.where, `claim word "${word}" outside the allowed sentences${t.joined ? " (in the text as laid out, across its blocks)" : ""}`, `${t.sample.split(" ")[0]} "…${ctx}…"`);
      }
    }
    if (t.joined) continue; // "approval" is one word: its blocks read it
    for (const m of t.text.matchAll(/\bapprovals?\b/gi)) {
      if (inside(t.text, m.index, m[0].length, approvals)) continue;
      add(11, t.where, '"approval" outside the two allowed places', `"…${t.text.slice(Math.max(0, m.index - 40), m.index + 50)}…"`);
    }
  }
  const design = content.designFacts;
  for (const n of numerals) {
    if (n.demo) continue;
    const stat = content.stats.find((s) => norm(s.value) === n.text);
    if (stat) {
      const link = n.links.find((l) => l.href === stat.sourceUrl);
      if (!link) add(11, n.where, `cited figure ${n.text} without its source link`, stat.sourceUrl);
      else if (link.target !== "_blank" || !/noreferrer/.test(link.rel) || !/noopener/.test(link.rel)) add(11, n.where, `cited figure ${n.text}'s source link must open a new tab with rel="noreferrer noopener"`, "");
      if (!n.block.includes(norm(SPEC.citedNote))) add(11, n.where, `cited figure ${n.text} without the cited note in its band`, "");
      continue;
    }
    const fact = design?.items?.find((f) => [f.value, `${f.value}${f.unit ?? ""}`, `${f.value} ${f.unit ?? ""}`.trim()].map(norm).includes(n.text) && n.item.includes(norm(f.term)));
    if (fact) {
      if (!n.block.includes(norm(design.note))) add(11, n.where, `design figure ${n.text} without "${design.note}" beside it`, "");
      continue;
    }
    add(11, n.where, design ? "figure that is not a cited stat, a design fact or demo data" : "figure that is not a cited stat or demo data (the content has no design facts)", `${n.sample} in "${n.item.slice(0, 70)}"`);
  }
}

function judgeLinks(links, add) {
  for (const l of links) {
    const want = SPEC.enquiryLabels[l.type];
    if (want === undefined) add(24, l.where, `link to an unknown enquiry type "${l.type}"`, l.sample);
    else if (l.label !== want) add(24, l.where, `enquiry link reads "${l.label}", not "${want}"`, l.sample);
  }
}

// Check 47: a figure-shaped token is any run holding a digit, between spaces and , ; : ( ), its
// closing full stop or comma dropped.
const figureTokens = (text) => (norm(text).match(/[^\s,;:()]*\d[^\s,;:()]*/g) ?? []).map((t) => t.replace(/[.,]+$/, ""));
// The figures a note's body may carry, token for token: each stat's value whole ("1 in 3", "30.6%",
// "€3–5bn"), and each digit-bearing token of a stat's label ("2018"), unit and sign included. A block
// whose whole text is a stat's detail or source, or one of the calculator's two output labels, sets that
// string out whole and is compared whole instead.
const noteFigures = content.noteFigures ?? null;
const notePhrases = noteFigures ? [...new Set([...noteFigures.values.map(norm), ...noteFigures.labels.flatMap(figureTokens)])].filter((t) => /\d/.test(t)).sort((a, b) => b.length - a.length) : [];
const noteVerbatim = new Set((noteFigures?.verbatim ?? []).map(norm));
const escapeRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const notePhraseRes = notePhrases.map((t) => new RegExp(`(^|[\\s,;:()])${escapeRe(t)}(?=$|[\\s,;:()]|[.,](?:\\s|$))`, "g"));
function noteScan() {
  // The note's opening (its title, standfirst, topic and dates) and its body.
  const bands = [...document.querySelectorAll("#note-head, #note")];
  if (bands.length !== 2) return null;
  // The allow-list: a date in a <time datetime>, a source index (the Sources links a[aria-label^="Source "]
  // and the figure tiles' sup[data-source-index]), each read apart and held to its own shape. The notes
  // have no ordinal list markers in their text (the Sources list numbers itself in CSS).
  const SKIP = 'time, a[aria-label^="Source "], sup[data-source-index]';
  // A link's .sr-only words (", opens in a new tab") are read apart from the words they follow, and a
  // <cite> (a figure tile's source) is read apart from the words around it, so a source set out whole is
  // still that source alone; each is judged as a block of its own.
  const BLOCK = ".sr-only, cite, p, li, td, th, h1, h2, h3, h4, h5, h6, dt, dd, figcaption, caption, summary, blockquote, button, label";
  // Each block's own text, its inline runs joined as they read; hidden states included, never a script.
  const parts = new Map();
  for (const band of bands) {
    const walker = document.createTreeWalker(band, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!el || el.closest("script, style, template, noscript") || el.closest(SKIP)) continue;
      const block = el.closest(BLOCK) ?? el;
      parts.set(block, `${parts.get(block) ?? ""}${n.data}`);
    }
  }
  const all = (sel) => bands.flatMap((b) => [...b.querySelectorAll(sel)]);
  const skipped = all(SKIP).map((e) => ({
    kind: e.matches("time") ? "time" : "index",
    text: e.textContent.replace(/\s+/g, " ").trim(),
    datetime: e.getAttribute("datetime") || "",
  }));
  const sources = document.querySelector('section[aria-labelledby="sources"]');
  // Each figure rendered from a stat, with its sentence (in a block of copy) or its cell (a table cell, a
  // figure tile), read without the source index: the cell, not the whole row, so another column's words
  // never stand in for the figure's own.
  const read = (node) => {
    let t = "";
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (!(n.parentElement && n.parentElement.closest(SKIP))) t += n.data;
    return t;
  };
  // A cell is a table cell, or a figure tile (an li whose figure is a block of its own: the numeral over
  // its label and source); a figure running in a block of copy (an In short item included) takes its own
  // sentence, so another figure's words in the same item never stand in for its own.
  const figures = all("[data-stat]").map((el) => {
    const id = el.getAttribute("data-stat");
    const row = el.closest("td, th") ?? (getComputedStyle(el).display === "inline" ? null : el.closest("li"));
    const block = row ?? el.closest("li, p, dd, blockquote, figcaption, h2, h3") ?? el.parentElement;
    const text = read(block);
    if (row) return { id, context: text.replace(/\s+/g, " ").trim() };
    const range = document.createRange();
    range.setStart(block, 0);
    range.setEndBefore(el);
    const holder = document.createElement("div");
    holder.append(range.cloneContents());
    const before = read(holder);
    const at = before.length + read(el).length;
    const stops = [...before.matchAll(/[.?!]\s/g)];
    const from = stops.length ? stops[stops.length - 1].index + 2 : 0;
    const end = text.slice(at).search(/[.?!](\s|$)/);
    return { id, context: text.slice(from, end < 0 ? text.length : at + end + 1).replace(/\s+/g, " ").trim() };
  });
  // Every block's words but its marked figures, where a figure written into the words (a question's
  // answer, or a sentence typed beside a marked one) is found by its value instead.
  const plain = [...parts.entries()]
    .filter(([b]) => !b.closest("[data-stat]"))
    .map(([b, t]) => {
      if (!b.querySelector("[data-stat]")) return t;
      let rest = "";
      const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const e = n.parentElement;
        if (!e || e.closest("script, style, template, noscript") || e.closest(SKIP) || e.closest("[data-stat]") || (e.closest(BLOCK) ?? e) !== b) continue;
        rest += n.data;
      }
      return rest;
    });
  return {
    figures,
    plain,
    texts: [...parts.values()],
    skipped,
    sources: sources ? sources.querySelectorAll('li[id^="source-"]').length : 0,
    onSite: sources ? sources.querySelectorAll('a[href^="/"]').length : 0,
  };
}
// The tokens of a block that are not a figure of stats.ts: none if the block sets out a string whole,
// else what holds a digit once every allowed figure is taken out where it stands as a token.
function strayNoteTokens(text) {
  const t = norm(text);
  if (noteVerbatim.has(t) || noteVerbatim.has(t.replace(/^["']|["']$/g, ""))) return [];
  let rest = t;
  for (const re of notePhraseRes) rest = rest.replace(re, "$1 ");
  return figureTokens(rest);
}
function judgeNoteFigures(scan, add) {
  if (content.error || !noteFigures) return add(47, "page", "notes figures not checked", content.error ?? "content path missing: stats or calculatorCopy.outputs");
  if (!scan) return add(47, "page", "a note page without its #note-head and #note bands", "");
  const bad = new Map();
  for (const text of scan.texts) for (const t of strayNoteTokens(text)) if (!bad.has(t)) bad.set(t, norm(text).slice(0, 90));
  for (const [t, where] of bad) add(47, "#note", `figure "${t}" is not a stats.ts value or a token of a stats.ts label, as it stands there`, `"${where}"`);
  for (const k of scan.skipped) {
    if (k.kind === "time" && !(/^\d{4}-\d{2}-\d{2}/.test(k.datetime) && /^\d{1,2} [A-Z][a-z]+ \d{4}$/.test(k.text))) add(47, "#note", "a <time> that is not a dated day (datetime and a day month year)", `"${k.text}" datetime="${k.datetime}"`);
    if (k.kind === "index" && !/^\d{1,2}$/.test(k.text)) add(47, "#note", "a source index that is not a bare index number", `"${k.text}"`);
  }
  // A figure is never softened: no "around", "about", "nearly", "roughly" or "approximately" right before one.
  for (const text of scan.texts) for (const m of norm(text).matchAll(/\b(around|about|nearly|roughly|approximately)\s+[^\s,;:()]*\d/gi)) add(47, "#note", `"${m[1]}" before a figure`, `"${m[0]}"`);
  if (!scan.sources && !scan.onSite) add(47, "#note", "a note whose Sources list no source and no page of the site", "");
  // A figure keeps its label, or its qualifiers, in its sentence or cell: the marked figures, and each
  // stat's value where it stands as a token in a sentence of a block with no marked figure (a block that
  // sets out a detail or source whole is the source's own wording and is left as it is).
  const quals = content.statQualifiers ?? {};
  const found = [...(scan.figures ?? [])];
  for (const text of scan.plain ?? []) {
    const t = norm(text);
    if (noteVerbatim.has(t) || noteVerbatim.has(t.replace(/^["']|["']$/g, ""))) continue;
    for (const sentence of t.split(/(?<=[.?!])\s+/)) {
      noteFigures.values.forEach((value, i) => {
        if (new RegExp(`(^|[\\s,;:()])${escapeRe(norm(value))}(?=$|[\\s,;:()]|[.,](?:\\s|$))`).test(sentence)) found.push({ id: content.statIds[i], context: sentence });
      });
    }
  }
  for (const f of found) {
    const i = (content.statIds ?? []).indexOf(f.id);
    if (i < 0) {
      add(47, "#note", `a figure marked data-stat="${f.id}", which is not a stat of stats.ts`, `"${f.context.slice(0, 90)}"`);
      continue;
    }
    const ctx = norm(f.context).toLowerCase();
    // A negating or widening word up to three words before a qualifier (or the label) turns it round:
    // "not just the global average", "well above the global average", "though not every roof is suitable".
    const negated = (phrase) => new RegExp(`\\b(?:${SPEC.statNegators.map(escapeRe).join("|")})\\b(?:\\s+[^\\s]+){0,3}?\\s+${escapeRe(phrase)}`, "u").test(ctx);
    const label = norm(noteFigures.labels[i]).toLowerCase();
    if (ctx.includes(label)) {
      if (negated(label.split(/\s+/).slice(0, 2).join(" "))) add(47, "#note", `figure of ${f.id} whose label is negated in its sentence or cell`, `"${f.context.slice(0, 120)}"`);
      continue;
    }
    const want = quals[f.id] ?? [];
    const lost = want.filter((q) => !new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(norm(q).toLowerCase())}`, "u").test(ctx));
    const turned = want.filter((q) => !lost.includes(q) && negated(norm(q).toLowerCase()));
    if (!want.length) add(47, "#note", `figure of ${f.id} without its label in its sentence or cell (no qualifiers are listed for it)`, `"${f.context.slice(0, 120)}"`);
    else if (lost.length) add(47, "#note", `figure of ${f.id} without its label or its qualifier${lost.length > 1 ? "s" : ""} ${lost.map((q) => `"${q}"`).join(", ")} in its sentence or cell`, `"${f.context.slice(0, 120)}"`);
    else if (turned.length) add(47, "#note", `figure of ${f.id} whose qualifier${turned.length > 1 ? "s" : ""} ${turned.map((q) => `"${q}"`).join(", ")} ${turned.length > 1 ? "are" : "is"} negated or widened in its sentence or cell`, `"${f.context.slice(0, 120)}"`);
  }
}

// The canonical link and the share card (check 22): one of each tag, with the page's own address and words.
function judgeHead(route, head, add) {
  const single = { canonical: "canonical links", description: "meta descriptions", "og:url": "og:url tags", "og:title": "og:title tags", "og:description": "og:description tags", "twitter:title": "twitter:title tags", "twitter:description": "twitter:description tags" };
  for (const [key, name] of Object.entries(single)) if (head[key].length !== 1) add(22, "page", `${head[key].length} ${name}, not 1`, head[key].join(" | "));
  if (!head["og:image"].length) add(22, "page", "the share card has no og:image", "");
  if (content.error) return;
  const address = route === "/" ? content.siteUrl : `${content.siteUrl}${route}`;
  for (const [key, name] of [["canonical", "the canonical link"], ["og:url", "og:url"]]) {
    const [value] = head[key];
    if (value !== undefined && value !== address) add(22, "page", `${name} is ${value}, not this page's address ${address}`, "");
  }
  const title = content.shareTitles[route];
  for (const key of ["og:title", "twitter:title"]) {
    const [value] = head[key];
    if (title && value !== undefined && value !== title) add(22, "page", `${key} is "${value}", not "${title}"`, "");
  }
  const [description] = head.description;
  for (const key of ["og:description", "twitter:description"]) {
    const [value] = head[key];
    if (description !== undefined && value !== undefined && value !== description) add(22, "page", `${key} is not the page's meta description`, `"${value.slice(0, 80)}"`);
  }
}

const report = { base: opts.base, when: new Date().toISOString(), runs: [], site: [] };
const siteFailures = [];
// Routes that hold a calculator or hover clips get their own passes (checks 33 and 41) after the rest.
const calcRoutes = new Set();
const clipRoutes = new Set();
let totalWarnings = 0;
const idsSeen = new Set();
const scripts = new Set();
// Check 44: the stylesheets the pages loaded (scanned for the reference names with the HTML and JS).
const styles = new Set();
const fontsLoaded = new Map();
const stepsByWidth = new Map();
const pending = [];
const titlesSeen = new Map();
const descriptionsSeen = new Map();
let totalFailures = 0;
const byCheck = {};
// Checks 11 and 13 proved on their fixtures (SPEC.readingFixtures) on a page of their own, without any
// --inject mutation, before any route loads: exit 2 if a reading misses a claim, flags an honest line, or
// judges a tag wrongly.
{
  const problems = [];
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  try {
    const page = await context.newPage();
    await page.setContent("<!doctype html><html><head></head><body></body></html>");
    if (!(await call(page, () => !!window.__p7rules))) await page.evaluate(pageLib);
    await R(page, "configure", cfg);
    const show = (fx) => call(page, ({ head, body }) => {
      document.head.innerHTML = head || "";
      document.body.innerHTML = `<main>${body || ""}</main>`;
      return true;
    }, fx).then(() => R(page, "discover"));
    if (!content.error)
      for (const fx of SPEC.readingFixtures[11]) {
        await show(fx);
        const found = [];
        judgeClaims(await R(page, "claimTexts"), [], (c, w, kind, sample) => found.push(`${kind}: ${sample}`));
        if (fx.claim && !found.length) problems.push(`check 11 misses the claim in its ${fx.name} fixture`);
        if (!fx.claim && found.length) problems.push(`check 11 flags its honest ${fx.name} fixture (${found[0]})`);
      }
    for (const fx of SPEC.readingFixtures[13]) {
      await show(fx);
      await page.waitForTimeout(200);
      const found = await R(page, "demoFixture");
      if (fx.fails && !found.length) problems.push(`check 13 passes its "${fx.name}" fixture`);
      if (!fx.fails && found.length) problems.push(`check 13 fails its "${fx.name}" fixture (${found[0]})`);
    }
  } catch (err) {
    problems.push(`the fixtures could not run (${String(err.message).split("\n")[0]})`);
  } finally {
    await context.close();
  }
  if (problems.length) {
    await browser.close();
    fail(`Checks 11 and 13 fail their reading fixtures: ${problems.join("; ")}.`);
  }
}

console.log(`check:rules  ${opts.base}`);
console.log(`Checks 5-14, 21-24, 26, 29, 33, 41, 44-47 and 49 at ${opts.widths.join(" and ")}${opts.sweep ? ", sweeping tabs, stage parts, story beats and filters" : ""}${opts.motion ? ", with the motion passes" : ""}`);
if (content.error) console.log(`  note: ${content.error}; the checks that compare against content report it.`);
if (opts.inject) console.log(`  note: injecting ${path.relative(process.cwd(), opts.inject.file) || opts.inject.file} on every page`);
for (const e of content.loadErrors ?? []) console.log(`  note: could not load ${e}`);

for (const route of opts.routes) {
  for (const width of opts.widths) {
    const failures = [];
    const add = (check, where, kind, sample) => failures.push({ check, where: String(where), kind, sample: sample ?? "" });
    const warnings = [];
    const warn = (check, where, kind, sample) => warnings.push({ check, where: String(where), kind, sample: sample ?? "" });
    const notes = [];
    // P7_TIMING=1 prints how long each phase took.
    let lap = Date.now();
    const timings = [];
    const mark = (label) => {
      timings.push(`${label} ${((Date.now() - lap) / 1000).toFixed(1)}s`);
      lap = Date.now();
    };
    const { context, page, vp, refs } = await newPage(width);
    page.on("response", (res) => {
      const url = res.url();
      const type = res.request().resourceType();
      if (type === "script" && url.startsWith(opts.base)) scripts.add(url);
      if (type === "stylesheet" && url.startsWith(opts.base)) styles.add(url);
      if (type === "font" || /\.(woff2?|ttf|otf)(\?|$)/.test(url)) {
        pending.push(
          res
            .body()
            .then((body) => fontsLoaded.set(url, createHash("sha1").update(body).digest("hex")))
            .catch(() => fontsLoaded.set(url, null)),
        );
      }
    });
    const error = await load(page, route);
    console.log("");
    if (error) {
      console.log(`${route} @${width}  FAIL could not load (${error})`);
      totalFailures++;
      await context.close();
      continue;
    }

    // Check 21, count-ups: read each figure the moment it first comes into view, then again later.
    if (opts.motion) {
      const count = (await R(page, "numeralTexts")).length;
      const first = [];
      for (let i = 0; i < count; i++) {
        first.push(await R(page, "scrollToNumeral", i));
        await page.waitForTimeout(80);
      }
      if (count) {
        await page.waitForTimeout(1500);
        const later = await R(page, "numeralTexts");
        later.forEach((t, i) => t !== first[i] && add(21, "page", "figure counts up", `"${first[i]}" became "${t}"`));
      }
    }

    mark("load and count-ups");
    await settlePage(page, vp.height);
    mark("settle");
    await R(page, "discover");
    const pageRes = await R(page, "pageAudit");
    failures.push(...pageRes.violations.map((v) => ({ ...v, where: String(v.where) })));
    failures.push(...(await R(page, "elementAudit", "document")).map((v) => ({ ...v, where: String(v.where) })));
    if (!stepsByWidth.has(width)) stepsByWidth.set(width, await R(page, "steps"));
    const counts = await R(page, "captionCounts");
    notes.push(`captions: ${counts.frames} media frame${counts.frames === 1 ? "" : "s"}, ${counts.captions} Concept render caption${counts.captions === 1 ? "" : "s"}`);
    const found = await R(page, "demosFound");
    const want = SPEC.demos[route];
    if (want) {
      for (const [k, all] of Object.entries(want)) {
        if (k === "phone") continue;
        const n = k === "screens" && width < 768 ? (want.phone ?? all) : all;
        const name = { windows: "software window", apps: "request panel", screens: "coded screen ([data-demo])" }[k];
        if (k === "screens") {
          if ((found[k] ?? 0) < n) add(13, "page", `${found[k] ?? 0} coded screens ([data-demo]) shown on this route, where SPEC.demos counts ${n}`, "");
        } else if ((found[k] ?? 0) < n) add(13, "page", `no ${name} on this route, where section C puts one`, "");
      }
    }
    judgeItalics(pageRes.italics, add);
    judgeClaims(pageRes.texts, pageRes.numerals, add);
    judgeLinks(pageRes.links, add);
    if (/^\/notes\/[^/]+$/.test(route)) judgeNoteFigures(await call(page, noteScan), add);
    // Check 22 is about the site's own routes: the 404 page has no entry in pageTitles and no address.
    if (route === NOT_FOUND) notes.push(`HTTP 404: check 22 (titles and links) does not apply to the not-found page`);
    else {
      if (content.error) add(22, "page", "titles not checked", content.error);
      else if (!content.titles) add(22, "page", "titles not checked", "content path missing: site.pageTitle");
      else if (!content.titles[route]) add(22, "page", "no tab title for this route in pageTitles (src/lib/site.ts)", "");
      else if (pageRes.title !== content.titles[route]) add(22, "page", `<title> is "${pageRes.title}", not "${content.titles[route]}"`, "");
      judgeHead(route, pageRes.head, add);
      titlesSeen.set(route, pageRes.title);
      descriptionsSeen.set(route, pageRes.head.description[0]);
    }

    // Checks 8 (centred runs) and 26 (orphans): failures at 1440 and 390, warnings at the widths between.
    const lineGate = width === 1440 || width === 390 ? add : warn;
    const maxCentred = width < 768 ? SPEC.maxCentredLines.phone : SPEC.maxCentredLines.wide;
    const centredKind = (o) => `a centred ${o.tag} of ${o.lines} lines (at most ${maxCentred})`;
    for (const o of await R(page, "centredRuns", maxCentred)) lineGate(8, o.where, centredKind(o), o.sample);
    for (const o of await R(page, "orphans")) lineGate(26, o.where, `the last of ${o.lines} lines holds one word ("${o.word}")`, o.sample);
    // Checks 33 and 41 run in their own passes on the routes that have a calculator or hover clips.
    if (await call(page, () => !!document.querySelector("[data-calculator]"))) calcRoutes.add(route);
    if (await call(page, () => !!document.querySelector("[data-hover-clip]"))) clipRoutes.add(route);

    // Check 14 per state: no id in two frames.
    // A repeat is reported once: in the default state, or in the first state that shows it.
    const reported = new Set();
    const dupes = (frames, state) => {
      const seen = new Map();
      for (const f of frames) for (const id of f.ids) seen.set(id, [...(seen.get(id) ?? []), f]);
      for (const [id, list] of seen) {
        const blocks = list.map((f) => f.where).join(", ");
        if (list.length < 2 || reported.has(`${id}|${blocks}`)) continue;
        reported.add(`${id}|${blocks}`);
        add(14, list[1].where, `${id} shows in ${list.length} frames${state ? ` with ${state}` : ""}`, `(blocks ${blocks})`);
      }
    };
    dupes(await R(page, "mediaFrames"), "");
    for (const id of await R(page, "mediaInDom")) idsSeen.add(id);

    // Sweeps: audit each block again in every tab, disclosure and filter state.
    const blockList = await R(page, "blockList");
    const swept = [];
    // What the default state already reported: a state or the open menu only adds what is new.
    const baseline = new Set([...failures, ...warnings].map((f) => `${f.check}|${f.where}|${f.kind}|${f.sample}`));
    if (opts.sweep) {
      const groups = await R(page, "controls");
      for (const g of groups) {
        swept.push(`${g.labels.length} ${g.kind}s in block ${g.block + 1}`);
        for (let i = 0; i < g.labels.length; i++) {
          if (i === g.initial) continue;
          await R(page, "activate", g.block, g.group, i);
          await page.waitForTimeout(260);
          await R(page, "idle", 1500, g.block);
          const state = `${g.kind} "${g.labels[i]}"`;
          for (const v of await R(page, "elementAudit", g.block)) {
            const key = `${v.check}|${v.where}|${v.kind}|${v.sample}`;
            if (baseline.has(key)) continue;
            baseline.add(key);
            failures.push({ ...v, where: String(v.where), sample: `with ${state}: ${v.sample}` });
          }
          // Lines in the newly shown panel (checks 8 and 26).
          const lineViolations = [
            ...(await R(page, "centredRuns", maxCentred, g.block)).map((o) => ({ check: 8, where: String(o.where), kind: centredKind(o), sample: o.sample })),
            ...(await R(page, "orphans", g.block)).map((o) => ({ check: 26, where: String(o.where), kind: `the last of ${o.lines} lines holds one word ("${o.word}")`, sample: o.sample })),
          ];
          for (const v of lineViolations) {
            const key = `${v.check}|${v.where}|${v.kind}|${v.sample}`;
            if (baseline.has(key)) continue;
            baseline.add(key);
            lineGate(v.check, v.where, v.kind, `with ${state}: ${v.sample}`);
          }
          dupes(await R(page, "mediaFrames"), state);
          for (const id of await R(page, "mediaInDom")) idsSeen.add(id);
        }
        await R(page, "activate", g.block, g.group, g.initial);
        await page.waitForTimeout(260);
        await R(page, "idle", 1500, g.block);
      }
    }

    // The menus: every panel the header opens (the three desktop panels, the phone menu and each of its
    // sections in turn) is audited open: every element rule, its enquiry links (check 24) and its words
    // (check 44). A state only adds what the default state did not already report.
    const menuAudit = async (state) => {
      for (const v of [...(await R(page, "elementAudit", "body > header")), ...(await R(page, "references", "body > header"))]) {
        const key = `${v.check}|header|${v.kind}|${v.sample}`;
        if (baseline.has(key)) continue;
        baseline.add(key);
        failures.push({ ...v, where: "header", sample: `with ${state}: ${v.sample}` });
      }
      judgeLinks(await R(page, "enquiryLinks", "body > header"), (c, w, k, s) => {
        const key = `${c}|${w}|${k}|${s}`;
        if (baseline.has(key)) return;
        baseline.add(key);
        add(c, w, k, `with ${state}: ${s}`);
      });
    };
    const menus = await R(page, "menuButtons");
    const audited = [];
    for (let i = 0; i < menus.length; i++) {
      await R(page, "openMenu", i);
      await page.waitForTimeout(500);
      const sections = await R(page, "menuPanel", i);
      if (!sections) {
        notes.push(`menu "${menus[i]}": its panel did not render when opened, so it was not audited`);
        continue;
      }
      const state = `the "${menus[i]}" panel open`;
      await menuAudit(state);
      for (let j = 0; j < sections.length; j++) {
        await R(page, "openSub", j);
        await page.waitForTimeout(350);
        if (await R(page, "subOpen", j)) await menuAudit(`${state} and "${sections[j]}" expanded`);
        else notes.push(`menu "${menus[i]}": its section "${sections[j]}" did not render when expanded, so it was not audited`);
      }
      audited.push(`"${menus[i]}"${sections.length ? ` (${sections.length} sections)` : ""}`);
      await page.keyboard.press("Escape");
      const left = await menusShut(page);
      if (left.length) add(13, "header", `the "${menus[i]}" menu is still open 3s after Escape, so the next state would be audited under it`, left.join(", "));
    }
    if (audited.length) notes.push(`menus audited open: ${audited.join(", ")}`);

    mark("sweeps and menu");

    // Check 23: an empty box must still be empty once it has been on screen.
    const empties = await R(page, "emptyBoxCount");
    for (let i = 0; i < Math.min(empties, 12); i++) {
      const res = await R(page, "recheckEmptyBox", i);
      if (res) add(23, res.where, "empty box with nothing rendered in it (a photo or media placeholder?)", res.sample);
    }
    mark("readouts and empty boxes");
    // Check 13 through the solution hero's story: its card held at moments across the loop, every screen there
    // judged. Any header menu the sweeps left open (its panel drops over the hero) is shut first, the pointer moved off.
    if (await call(page, () => !!document.querySelector("[data-hero-deck]"))) {
      await page.mouse.move(0, vp.height - 1);
      await page.keyboard.press("Escape");
      const left = await menusShut(page);
      if (left.length) add(13, "header", "a header menu is still open 3s after Escape, so the hero's story was not audited (it would read the hero under the panel)", left.join(", "));
      else for (const v of await R(page, "heroAudit", SPEC.heroMoments)) failures.push({ ...v, where: String(v.where) });
    }

    if (opts.motion) {
      // Pinning: nothing but fixed and sticky elements may move against the page as it scrolls.
      const height = await call(page, () => document.documentElement.scrollHeight);
      const y1 = Math.min(1200, Math.max(0, height / 3));
      // Reveals that the scroll brings in are let finish first: they move once, not with the scroll.
      await call(page, (y) => window.scrollTo(0, y), y1);
      await page.waitForTimeout(400);
      await R(page, "idle", 2000);
      await R(page, "positions");
      const seeFrom = async (y) => {
        await call(page, (v) => window.scrollTo(0, v), y);
        await page.waitForTimeout(500);
        await R(page, "idle", 2000);
        await R(page, "seePlaces");
      };
      await seeFrom(y1 + 700);
      if (await R(page, "drawingsMoved")) for (const y of [y1, y1 + 700]) await seeFrom(y);
      for (const m of await R(page, "positionChanges")) add(21, m.where, "element moves with the scroll (pinned or scroll-linked)", m.sample);

      // Two films never play at once: every start of a video is counted while the page scrolls from
      // the top through the last film band.
      if ((await R(page, "watchVideos")) >= 2) {
        await call(page, () => window.scrollTo(0, 0));
        await page.waitForTimeout(400);
        const end = (await R(page, "filmBottom")) || height;
        for (let y = 0; y <= end; y += 300) {
          await call(page, (v) => window.scrollTo(0, v), y);
          await page.waitForTimeout(160);
        }
        await page.waitForTimeout(400);
        const peak = await R(page, "videoPeakNow");
        if (peak.count > 1) add(21, "page", "two videos play at once", peak.ids.join(", "));
        notes.push(`videos: at most ${peak.count} playing at once while scrolling to y ${fmt(end)}`);
      }

      // The live window, and the scan story, stop drawing once they leave the screen. Each scene mounts
      // near the viewport, so it is brought on screen first.
      const stopsOffScreen = async (name, w) => {
        const a = await R(page, "draws");
        await page.waitForTimeout(800);
        const b = await R(page, "draws");
        // Scroll it fully off screen: two screens past it when the page is long enough, otherwise
        // two screens before it (a window near the end of the page would stay partly visible at the
        // clamped bottom). On a short page with the window near its top (/download) neither fits, so
        // scroll to the page's end, which still clears the window.
        const docH = await call(page, () => document.documentElement.scrollHeight);
        const maxScroll = docH - vp.height;
        const below = w.bottom + vp.height * 2;
        const above = w.top - vp.height * 2;
        const target = below <= maxScroll ? below : above >= 0 ? above : maxScroll >= w.bottom ? maxScroll : null;
        if (target === null) {
          notes.push(`${name} in block ${w.where}: the page is too short to scroll it off screen, so off-screen drawing was not checked`);
          return;
        }
        // Off screen, drawing must stop. The observer that stops it can fire late while a software
        // renderer keeps the main thread busy, so nothing is judged in the first 2.5s. After that the
        // draw count is sampled every 300ms: it passes once the count has not changed for 1.5s
        // of wall time (a read the busy page delays still counts as quiet if nothing was drawn), and
        // fails if that has not happened within 5.5s of sampling (8s after it left, unless the page
        // held up the reads).
        await call(page, (y) => window.scrollTo(0, y), target);
        const left = Date.now();
        await page.waitForTimeout(2500);
        const samples = [{ t: Date.now(), n: await R(page, "draws") }];
        let stoppedAfter = null;
        for (;;) {
          await page.waitForTimeout(300);
          const now = { t: Date.now(), n: await R(page, "draws") };
          samples.push(now);
          let k = samples.length - 1;
          while (k > 0 && samples[k - 1].n === now.n) k--;
          if (now.t - samples[k].t >= 1500) {
            stoppedAfter = Math.max(2.5, (samples[k].t - left) / 1000);
            break;
          }
          if (now.t - samples[0].t >= 5500) break;
        }
        const drawsSince = samples[samples.length - 1].n - samples[0].n;
        if (stoppedAfter === null) add(21, w.where, `the live ${name} keeps drawing off screen`, `still drawing 8s after it left the screen (${drawsSince} draw calls after the first 2.5s)`);
        notes.push(`${name} in block ${w.where}: ${b - a} draw calls in 0.8s on screen; ${stoppedAfter === null ? "never stopped off screen" : `quiet off screen by ${stoppedAfter.toFixed(1)}s after leaving`}`);
      };
      const windows = await R(page, "windows");
      for (let i = 0; i < windows.length; i++) {
        await call(page, (y) => window.scrollTo(0, Math.max(0, y - 80)), windows[i].top);
        await page.waitForTimeout(2000);
        const w = (await R(page, "windows"))[i];
        if (w && !w.still.includes(`/${SPEC.windowScenes[route]}-`)) add(13, w.where, "the software window shows another property, or stands on a page that has none", w.still);
        if (w?.canvas) {
          await stopsOffScreen("window", w);
          // A step pressed while its picture is off the screen brings the picture back, and leaves nothing drawing when it is gone again.
          await R(page, "windowStep", i, "Clean");
          await page.waitForTimeout(1500);
          const back = (await R(page, "windows"))[i];
          const top = await call(page, () => window.scrollY);
          if (back && (back.top > top + vp.height * 0.7 || back.top < top - 40)) add(21, w.where, "a step pressed off screen does not bring the window's picture back", `its top is ${Math.round(back.top - top)}px from the window's`);
          await stopsOffScreen("window, after a step was pressed off screen,", w);
        } else notes.push(`window in block ${windows[i].where}: not live here (no WebGL canvas), so off-screen drawing was not checked`);
      }
      const story = await R(page, "story");
      if (story) {
        // Part way through the scan, moving while it is watched, so there is drawing to stop.
        const at = story.top + (story.bottom - story.top) * 0.2;
        await call(page, (y) => window.scrollTo(0, y), at);
        let s = null;
        for (let t = 0; t < 40 && !(s = await R(page, "story"))?.canvas; t++) await page.waitForTimeout(250);
        await call(page, (y) => window.scrollTo(0, y), at + 120);
        await page.waitForTimeout(100);
        if (s?.canvas) await stopsOffScreen("scan story", s);
        else notes.push(`scan story in block ${story.where}: not live here (no WebGL canvas), so off-screen drawing was not checked`);
      }
      mark("pinning, videos and window");
    }
    await Promise.all(pending);
    await context.close();
    judgeRefs(refs, add);

    // Reduced motion: no video plays, nothing reveals, crossfades or snaps smoothly, the window shows stills.
    if (opts.motion) {
      const reduced = await newPage(width, { reducedMotion: "reduce" });
      const p = reduced.page;
      const err = await load(p, route);
      if (err) add(21, "page", "could not load with reduced motion", err);
      else {
        await call(p, () => document.fonts.ready.then(() => true));
        const height = await call(p, () => document.documentElement.scrollHeight);
        for (let y = 0; y < height; y += Math.round(reduced.vp.height * 0.8)) {
          await call(p, (v) => window.scrollTo(0, v), y);
          await call(p, () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
          await R(p, "recordFirstSeen");
        }
        await p.waitForTimeout(1000);
        for (const m of await R(p, "firstSeenChanges")) add(21, m.where, "a reveal animates under reduced motion (seen on arrival, changed after)", m.sample);
        for (const v of (await R(p, "videos")).filter((x) => x.playing || x.autoplay)) add(21, v.where, "a video plays under reduced motion", v.id);
        for (const m of await R(p, "scrollMoves")) add(21, m.where, "the scroll moves something under reduced motion", m.sample);
        const windows = await R(p, "windows");
        for (let i = 0; i < windows.length; i++) {
          await call(p, (y) => window.scrollTo(0, Math.max(0, y - 80)), windows[i].top);
          await p.waitForTimeout(800);
          const w = (await R(p, "windows"))[i];
          if (!w) continue;
          if (w.canvas) add(21, w.where, "the window draws its 3D under reduced motion", "");
          for (const step of SPEC.windowSteps) {
            await R(p, "windowStep", i, step);
            let now = "";
            const due = `/${SPEC.windowScenes[route]}-${step.toLowerCase()}-`;
            for (let t = 0; t < 20 && !now.includes(due); t++) {
              await p.waitForTimeout(100);
              now = (await R(p, "windows"))[i]?.still ?? "";
            }
            if (!now.includes(due)) add(21, w.where, `pressing ${step} does not show its still under reduced motion`, now);
          }
        }
        await R(p, "discover");
        const fades = await R(p, "tabCrossfade");
        for (let i = 0; i < fades; i++) {
          const res = await R(p, "clickFade", i);
          if (res.opacity < 0.99) add(21, res.where, "a tab crossfades under reduced motion", `${res.sample} (panel at opacity ${res.opacity} after two frames)`);
        }
        const tracks = await R(p, "tracks");
        for (let i = 0; i < tracks; i++) {
          const res = await R(p, "snapTrack", i);
          if (Math.abs(res.late - res.early) > 2) add(21, res.where, "a track scrolls smoothly under reduced motion", `${res.sample} (${Math.round(res.early)}px after two frames, ${Math.round(res.late)}px later)`);
        }
        // Hover each pill and each control with an icon: nothing inside it moves. A header menu a hover
        // opened (and its dim scrim) is shut before the next control is hovered.
        const hoverable = await R(p, "hoverTargets");
        for (let i = 0; i < hoverable; i++) {
          await p.mouse.move(0, reduced.vp.height - 1);
          await p.keyboard.press("Escape");
          await p.waitForTimeout(60);
          const at = await R(p, "hoverBefore", i);
          if (!at) continue;
          await p.mouse.move(at.x, at.y);
          const res = await R(p, "hoverAfter", i);
          if (res) add(21, res.where, "a hover moves a label or an arrow under reduced motion", res.sample);
        }
        await p.mouse.move(0, reduced.vp.height - 1);
      }
      await reduced.context.close();
      judgeRefs(reduced.refs, add);
      mark("reduced motion");
    }

    // Output, per block: failures, then warnings.
    const fold = (list) => {
      const groups = new Map();
      for (const f of list) {
        const key = `${f.where}|${f.check}|${f.kind}`;
        if (!groups.has(key)) groups.set(key, { ...f, samples: [] });
        const g = groups.get(key);
        if (f.sample && !g.samples.includes(f.sample)) g.samples.push(f.sample);
        g.count = (g.count ?? 0) + 1;
      }
      return [...groups.values()];
    };
    const grouped = fold(failures);
    const warned = fold(warnings);
    totalFailures += grouped.length;
    totalWarnings += warned.length;
    for (const g of grouped) byCheck[g.check] = (byCheck[g.check] ?? 0) + 1;
    console.log(`${route} @${width}  ${grouped.length ? `${grouped.length} failure${grouped.length === 1 ? "" : "s"}` : "all pass"}${warned.length ? `, ${warned.length} warning${warned.length === 1 ? "" : "s"}` : ""}`);
    const order = (w) => (w === "page" ? -2 : w === "header" ? -1 : w === "footer" ? 1e6 : Number(w));
    const byNumber = (a, b2) => parseInt(a.check, 10) - parseInt(b2.check, 10);
    const all = [...grouped.map((g) => ({ ...g, level: "FAIL" })), ...warned.map((g) => ({ ...g, level: "warn" }))];
    const wheres = [...new Set(all.map((g) => g.where))].sort((a, b) => order(a) - order(b));
    if (swept.length) notes.unshift(`swept ${swept.join(", ")}`);
    for (const w of wheres) {
      const b = blockList.find((x) => String(x.i) === w);
      const title = w === "page" ? "page" : w === "header" ? "header" : w === "footer" ? "footer" : `${String(w).padStart(2)} ${b?.id ? `#${b.id}` : `<${b?.tag ?? "?"}>`}${b?.heading ? ` "${b.heading}"` : ""}`;
      console.log(`  ${title}`);
      for (const level of ["FAIL", "warn"]) {
        for (const g of all.filter((x) => x.where === w && x.level === level).sort(byNumber)) {
          const n = g.samples.length;
          const shown = g.samples.slice(0, 3).join("; ");
          console.log(`       ${level} [${g.check}] ${g.kind}${n > 1 ? ` (${n}x)` : ""}${shown ? `: ${shown}` : ""}${n > 3 ? `; ${n - 3} more` : ""}`);
        }
      }
    }
    if (process.env.P7_TIMING) notes.push(`timing: ${timings.join(", ")}`);
    for (const n of notes) console.log(`  note  ${n}`);
    report.runs.push({ route, width, failures: grouped, warnings: warned, notes });
  }
}

// A pass of its own (checks 33 and 41): its failures and notes, printed like a route's.
function printPass(title, failures, notes) {
  const groups = new Map();
  for (const f of failures) {
    const key = `${f.check}|${f.kind}`;
    if (!groups.has(key)) groups.set(key, { ...f, samples: [] });
    if (f.sample && !groups.get(key).samples.includes(f.sample)) groups.get(key).samples.push(f.sample);
  }
  const grouped = [...groups.values()];
  totalFailures += grouped.length;
  for (const g of grouped) byCheck[g.check] = (byCheck[g.check] ?? 0) + 1;
  console.log("");
  console.log(`${title}  ${grouped.length ? `${grouped.length} failure${grouped.length === 1 ? "" : "s"}` : "all pass"}`);
  for (const g of grouped) {
    const n = g.samples.length;
    console.log(`       FAIL [${g.check}] ${g.kind}${n > 1 ? ` (${n}x)` : ""}${n ? `: ${g.samples.slice(0, 3).join("; ")}` : ""}${n > 3 ? `; ${n - 3} more` : ""}`);
  }
  for (const n of notes) console.log(`  note  ${n}`);
  report.runs.push({ pass: title, failures: grouped, notes });
}

// Check 33: the calculator's arithmetic (src/lib/calculator.ts, spec B24), repeated here so the check
// never trusts the site's own numbers.
const AUD = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", minimumFractionDigits: 0, maximumFractionDigits: 0 });
const formatAud = (n) => AUD.format(Math.round(n));
const totalOver = (years, spend, risePct) => {
  const r = risePct / 100;
  return r === 0 ? spend * years : (spend * ((1 + r) ** years - 1)) / r;
};
const perArea = (spend, area) => (spend / area < 0.5 ? "Under $1" : formatAud(spend / area));
const CALC_IDS = { type: "cost-type", area: "cost-area", spend: "cost-spend", rise: "cost-rise", five: "cost-five", ten: "cost-ten", rate: "cost-area-rate" };
const CALC_OUT = [CALC_IDS.five, CALC_IDS.ten, CALC_IDS.rate];
const expectFor = (area, spend, rise) => ({ [CALC_IDS.five]: formatAud(totalOver(5, spend, rise)), [CALC_IDS.ten]: formatAud(totalOver(10, spend, rise)), [CALC_IDS.rate]: perArea(spend, area) });

async function calcPass(route, width) {
  const failures = [];
  const notes = [];
  const add = (kind, sample = "") => failures.push({ check: 33, kind, sample });
  const { context, page, refs } = await newPage(width);
  try {
    const err = await load(page, route);
    if (err) return add("could not load the route for the calculator pass", err);
    const info = await R(page, "calc");
    if (!info) return add("no [data-calculator] at this width");
    for (const u of info.unlabelled) add("a calculator field without a label", u);
    if (info.live.length !== 1) add(`${info.live.length} live regions in the calculator, not exactly one`, info.live.map((l) => l.sample).join(", "));
    else if (!(info.live[0].tag === "p" && info.live[0].srOnly)) add("the calculator's live region is not its sr-only p", info.live[0].sample);
    const claim = info.bandText.match(SPEC.calcClaims);
    if (claim) add(`the calculator's band says "${claim[0]}"`, `"…${info.bandText.slice(Math.max(0, claim.index - 40), claim.index + claim[0].length + 40)}…"`);
    const missingIds = [];
    for (const id of Object.values(CALC_IDS)) if (!(await page.$(`#${id}`))) missingIds.push(`#${id}`);
    if (missingIds.length) return add("the calculator is missing the fields or outputs B24 names, so it was not exercised", missingIds.join(", "));

    // Bring it on screen and let lazy media settle before the network is watched.
    await page.locator("[data-calculator]").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    try {
      // The default layout is a select; the /calculator listing sets the types as a fieldset of radio chips.
      const isSelect = await page.$eval(`#${CALC_IDS.type}`, (el) => el.tagName === "SELECT");
      if (isSelect) await page.selectOption(`#${CALC_IDS.type}`, { label: "Commercial building" });
      else await page.locator(`#${CALC_IDS.type}`).getByLabel("Commercial building", { exact: true }).check({ force: true });
    } catch {
      add('the building type has no "Commercial building" option');
    }
    await page.waitForTimeout(800);
    const requests = [];
    const onRequest = (req) => {
      const type = req.resourceType();
      if (["media", "image", "font", "stylesheet", "script"].includes(type) || /^(data|blob):/.test(req.url())) return;
      requests.push(`${req.method()} ${type} ${req.url().replace(opts.base, "")}`);
    };
    page.on("request", onRequest);
    const storedBefore = await R(page, "storageCount");
    const frames = () => call(page, () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
    const judgeValues = async (label, want, values) => {
      for (const id of CALC_OUT) {
        const v = values[id];
        if (!v) continue;
        if (v.text !== want[id]) add(`#${id} reads "${v.text}", not "${want[id]}"`, label);
        if (/\.\d/.test(v.text)) add(`#${id} shows decimals ("${v.text}")`, label);
        if (v.overflow) add(`#${id} overflows its box (scrollWidth ${v.scrollWidth} > clientWidth ${v.clientWidth})`, label);
      }
    };
    // A changed figure counts to its new value over about 450ms (CostCalculator.tsx), so the two later
    // cases read the outputs once they have settled on the expected text, or after 1.2s whatever they
    // show: the judgement below is on that reading, so a count that never lands still fails.
    const settled = async (want) => {
      const t0 = Date.now();
      let values = await R(page, "calcRead", CALC_OUT);
      while (Date.now() - t0 <= 1200 && CALC_OUT.some((id) => values[id] && values[id].text !== want[id])) {
        await page.waitForTimeout(60);
        values = await R(page, "calcRead", CALC_OUT);
      }
      return values;
    };
    const statusWithin = async (want, ms) => {
      const t0 = Date.now();
      let status = "";
      while (Date.now() - t0 <= ms) {
        status = (await R(page, "calcRead", [])).status ?? "";
        if (status.includes(want[CALC_IDS.five]) && status.includes(want[CALC_IDS.ten])) return { ok: true, after: Date.now() - t0, status };
        await page.waitForTimeout(80);
      }
      return { ok: false, status };
    };

    // 2,000 m2 and 0% first, then the spend in one input event, watched frame by frame: the totals must
    // go from empty to their value with nothing in between, and show it two frames later.
    await page.fill(`#${CALC_IDS.area}`, "2000");
    await page.fill(`#${CALC_IDS.rise}`, "0");
    await R(page, "calcWatch", CALC_OUT);
    await page.fill(`#${CALC_IDS.spend}`, "30000");
    await frames();
    const first = expectFor(2000, 30000, 0);
    await judgeValues("2,000 m2, $30,000, 0%", first, await R(page, "calcRead", CALC_OUT));
    const s1 = await statusWithin(first, 1000);
    if (!s1.ok) add("the status region does not read the 5- and 10-year totals within 1s", `"${s1.status}"`);
    else notes.push(`status read the totals ${s1.after}ms after the last input`);
    await page.waitForTimeout(300);
    const seen = await R(page, "calcWatchStop");
    for (const id of CALC_OUT.slice(0, 2)) if ((seen[id] ?? []).length > 2) add(`#${id} passes through in-between values (a tween)`, (seen[id] ?? []).join(" > "));
    // 3% a year.
    await page.fill(`#${CALC_IDS.rise}`, "3");
    await frames();
    await judgeValues("2,000 m2, $30,000, 3%", expectFor(2000, 30000, 3), await settled(expectFor(2000, 30000, 3)));
    // The maximum.
    await page.fill(`#${CALC_IDS.area}`, "1000000");
    await page.fill(`#${CALC_IDS.spend}`, "10000000");
    await page.fill(`#${CALC_IDS.rise}`, "20");
    await frames();
    await judgeValues("the maximum: 1,000,000 m2, $10,000,000, 20%", expectFor(1000000, 10000000, 20), await settled(expectFor(1000000, 10000000, 20)));
    // Blur the last field, so the reformatting on blur is measured too.
    await call(page, () => document.activeElement?.blur?.());
    await page.waitForTimeout(700);
    const ov = await R(page, "overflowX");
    if (ov.root > ov.viewport || ov.body > ov.viewport + 1) add(`the page overflows sideways at the maximum (document ${ov.root}px, body ${ov.body}px, viewport ${ov.viewport}px)`, ov.past.join(", "));
    else if (ov.past.length) add("calculator content runs past the viewport at the maximum", ov.past.join(", "));
    page.off("request", onRequest);
    for (const r of requests) add("a network request fired while typing", r);
    const storedAfter = await R(page, "storageCount");
    if (storedAfter !== storedBefore) add(`browser storage changed while typing (${storedBefore} to ${storedAfter} keys)`);
    notes.push(`checked the worked figures, the 3% case and the maximum; ${requests.length} request${requests.length === 1 ? "" : "s"} while typing`);
  } finally {
    await context.close();
    judgeRefs(refs, (check, where, kind, sample) => failures.push({ check, kind, sample }));
    printPass(`${route} calculator @${width}`, failures, notes);
  }
}

// Check 41: hover clips, on a fine pointer at 1440, then at 390 with touch and under reduced motion.
const filmOf = (url) => (url.match(/\/media\/([a-z0-9]+(?:-[a-z0-9]+)*?)(?:--[a-z0-9]+)?\.(?:mp4|webm)/) || [])[1] || null;
async function clipPass(route) {
  const failures = [];
  const notes = [];
  const add = (kind, sample = "") => failures.push({ check: 41, kind, sample });
  const films = new Set();
  // Each page's requests to a reference site (check 44).
  const refs = [];
  try {
    // Desktop, fine pointer.
    {
      const { context, page, vp, refs: seen } = await newPage(1440);
      refs.push(seen);
      const loadFilms = [];
      let phase = "load";
      page.on("request", (req) => {
        const id = filmOf(req.url());
        if (id && phase === "load") loadFilms.push(id);
      });
      const err = await load(page, route);
      if (err) {
        add("could not load the route for the hover-clip pass", err);
        await context.close();
        return;
      }
      await page.waitForTimeout(1500);
      phase = "hover";
      const clips = await R(page, "hoverClips");
      const sel = (i) => `[data-p7-clip="${i}"]`;
      const poll = async (i, test, ms) => {
        const t0 = Date.now();
        let st = null;
        while (Date.now() - t0 <= ms) {
          st = await R(page, "clipState", i);
          if (test(st)) return { ok: true, after: Date.now() - t0, st };
          await page.waitForTimeout(60);
        }
        return { ok: false, st };
      };
      for (const c of clips) {
        const name = c.sample;
        if (!c.video) {
          add("no clip video on a fine pointer without reduced motion", name);
          continue;
        }
        await page.mouse.move(2, vp.height - 2);
        await page.locator(sel(c.i)).scrollIntoViewIfNeeded();
        await page.waitForTimeout(700);
        const rest = await R(page, "clipState", c.i);
        if (rest.own && !rest.own.paused) add("the clip plays before it is hovered", name);
        // Hover: exactly one video plays within 1.2s, the card's own.
        await page.hover(sel(c.i));
        const on = await poll(c.i, (st) => st?.ownPlaying && st.others.length === 0, 1200);
        if (!on.ok) add(on.st?.ownPlaying ? `another video plays with the hovered clip (${on.st.others.join(", ")})` : "hovering the card does not play its clip within 1.2s", name);
        else notes.push(`clip ${c.i + 1} played ${on.after}ms after the hover`);
        const hovered = await R(page, "clipState", c.i);
        if (hovered?.own?.src) films.add(filmOf(hovered.own.src));
        if (Math.abs((hovered?.height ?? rest.height) - rest.height) > 0.5) add(`the card's height changes on hover (${rest.height} to ${hovered.height}px)`, name);
        // Leave: paused within 400ms.
        await page.mouse.move(2, vp.height - 2);
        const off = await poll(c.i, (st) => !st?.ownPlaying, 400);
        if (!off.ok) add("the clip is still playing 400ms after the pointer left", name);
        // Focus the card's link: it plays, and pauses by 5.2s (WCAG 2.2.2).
        if (!c.link) add("the card has no link to focus", name);
        else {
          await page.waitForTimeout(400);
          const t0 = Date.now();
          await page.focus(`[data-p7-clip-link="${c.i}"]`);
          const f = await poll(c.i, (st) => st?.ownPlaying, 1200);
          if (!f.ok) add("focusing the card's link does not play its clip", name);
          else {
            const stop = await poll(c.i, (st) => !st?.ownPlaying, Math.max(0, 5200 - (Date.now() - t0)));
            if (!stop.ok) add("a focus-started clip is still playing 5.2s after focus", name);
            else notes.push(`clip ${c.i + 1} played on focus and stopped ${((Date.now() - t0) / 1000).toFixed(1)}s after it`);
          }
          const focused = await R(page, "clipState", c.i);
          if (Math.abs(focused.height - rest.height) > 0.5) add(`the card's height changes on focus (${rest.height} to ${focused.height}px)`, name);
          await call(page, () => document.activeElement?.blur?.());
        }
      }
      films.delete(null);
      for (const id of new Set(loadFilms)) if (films.has(id)) add("a hover clip's film was requested at load", id);
      notes.push(`${clips.length} hover clip${clips.length === 1 ? "" : "s"}; films ${[...films].join(", ") || "none seen"}; films requested at load: ${[...new Set(loadFilms)].join(", ") || "none"}`);
      await context.close();
    }
    // Touch at 390, and reduced motion at 1440: no clip video, no clip request, the still shown.
    for (const [label, width, extra] of [["at 390 with touch", 390, {}], ["under reduced motion", 1440, { reducedMotion: "reduce" }]]) {
      const { context, page, refs: seen } = await newPage(width, extra);
      refs.push(seen);
      const asked = [];
      page.on("request", (req) => {
        const id = filmOf(req.url());
        if (id && films.has(id)) asked.push(id);
      });
      const err = await load(page, route);
      if (err) {
        add(`could not load the route ${label}`, err);
        await context.close();
        continue;
      }
      const clips = await R(page, "hoverClips");
      for (const c of clips) {
        await page.locator(`[data-p7-clip="${c.i}"]`).scrollIntoViewIfNeeded();
        await page.waitForTimeout(800);
        if (width > 800) await page.hover(`[data-p7-clip="${c.i}"]`).catch(() => {});
        await page.waitForTimeout(400);
      }
      const after = await R(page, "hoverClips");
      for (const c of after) {
        if (c.video) add(`a clip video renders ${label}`, c.sample);
        if (!c.still?.shown) add(`the still is not shown ${label}`, c.sample);
      }
      for (const id of new Set(asked)) add(`a hover clip's film was requested ${label}`, id);
      await context.close();
    }
  } finally {
    judgeRefs(refs.flat(), (check, where, kind, sample) => failures.push({ check, kind, sample }));
    printPass(`${route} hover clips`, failures, notes);
  }
}

// Check 45: the first-visit intro, in fresh sessions (no key seeded) that open / at one width.
const introState = (page) =>
  page.evaluate((sel) => {
    const o = document.querySelector(sel);
    const cs = o ? getComputedStyle(o) : null;
    return { on: document.documentElement.getAttribute("data-intro"), display: cs ? cs.display : "absent", visibility: cs ? cs.visibility : "" };
  }, SPEC.introOverlay);

async function introPass(width) {
  const failures = [];
  const notes = [];
  const add = (kind, sample = "") => failures.push({ check: 45, kind, sample });
  const refs = [];
  const errors = [];
  // A fresh session at this width; `go` opens a route and returns once the head script has run.
  const open = async (extra = {}) => {
    const { context, page, refs: seen } = await newPage(width, extra, { introSeen: false });
    refs.push(seen);
    page.on("pageerror", (e) => errors.push(String(e.message).split("\n")[0]));
    const go = async (route) => {
      const t0 = Date.now();
      await page.goto(opts.base + route, { waitUntil: "domcontentloaded", timeout: 60000 });
      return t0;
    };
    return { context, page, go };
  };
  const label = `at ${width}`;
  try {
    // Plays by itself, and is judged while it plays.
    {
      const { context, page, go } = await open();
      const t0 = await go("/");
      let st = await introState(page);
      if (st.on !== "play" || st.display === "none") add(`a fresh session opening / shows no intro ${label}`, JSON.stringify(st));
      else {
        await page.waitForTimeout(900);
        const probe = await page.evaluate((sel) => {
          const o = document.querySelector(sel);
          const focusable = o.querySelectorAll('a[href], button, input, select, textarea, summary, iframe, [tabindex]:not([tabindex="-1"]), [contenteditable]').length;
          const header = document.querySelector("body > header, header");
          const h1 = document.querySelector("main h1");
          const r = h1?.getBoundingClientRect();
          let hidden = false;
          for (let e = h1; e; e = e.parentElement) {
            const c = getComputedStyle(e);
            if (c.display === "none" || c.visibility === "hidden" || parseFloat(c.opacity) === 0) hidden = true;
          }
          const veiled = [document.querySelector("main"), header].filter((e) => e && (e.inert || e.hidden || e.getAttribute("aria-hidden") === "true")).map((e) => e.tagName.toLowerCase());
          const fixed = [];
          for (const e of document.body.querySelectorAll("*")) {
            if (getComputedStyle(e).position !== "fixed" || o.contains(e) || (header && header.contains(e)) || e.matches('a[href="#main"]')) continue;
            const b = e.getBoundingClientRect();
            if (b.width && b.height && getComputedStyle(e).visibility === "visible") fixed.push(`${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : ""}`);
          }
          return {
            ariaHidden: o.getAttribute("aria-hidden"),
            text: o.textContent.trim().slice(0, 40),
            focusable,
            h1: !!h1 && !!r && r.width > 0 && r.height > 0 && !hidden,
            veiled,
            fixed,
            overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
          };
        }, SPEC.introOverlay);
        if (probe.ariaHidden !== "true") add(`the intro overlay is not aria-hidden ${label}`);
        if (probe.text) add(`the intro overlay holds text ${label}`, probe.text);
        if (probe.focusable) add(`the intro overlay holds something focusable ${label}`, `${probe.focusable}`);
        if (!probe.h1) add(`the hero's h1 does not render under the intro ${label}`);
        if (probe.veiled.length) add(`inert, hidden or aria-hidden under the intro ${label}`, probe.veiled.join(", "));
        for (const f of probe.fixed) add(`a fixed element other than the header, the skip link and the intro ${label}`, f);
        if (probe.overflow > 0) add(`the page runs ${probe.overflow}px past the screen's edge during the intro ${label}`);
        const left = SPEC.introMaxMs - (Date.now() - t0);
        const ended = await page
          .waitForFunction(() => !document.documentElement.hasAttribute("data-intro"), null, { timeout: Math.max(1, left), polling: 50 })
          .then(() => Date.now() - t0)
          .catch(() => null);
        if (ended === null) add(`the intro is still playing ${SPEC.introMaxMs}ms after the navigation ${label}`);
        else notes.push(`45: the intro ended by itself ${ended}ms after the navigation ${label}`);
        st = await introState(page);
        if (ended !== null && st.display !== "none") add(`the intro overlay is not display:none once it ends ${label}`, JSON.stringify(st));
        await go("/");
        st = await introState(page);
        if (st.on || st.display !== "none") add(`a reload of / in the same session shows the intro again ${label}`, JSON.stringify(st));
      }
      await context.close();
    }
    // Any input ends it at once: a key (Tab, landing on the skip link), a tap, a wheel. The tap is a
    // touch tap at every width (a mouse press's click goes to the common ancestor anyway), aimed at a
    // header control under the paper whose click must not land: a link from 800 (not a menu button,
    // which opens on hover), the burger on a phone. Once the intro is over, the same tap must work (the
    // control), so the test cannot pass for want of a working target.
    const target = (page) =>
      page.evaluate((phone) => {
        const el = [...document.querySelectorAll(phone ? "body > header button[aria-expanded]" : 'body > header a[href]:not([href="/"])')].find((e) => e.getBoundingClientRect().width > 0);
        const r = el?.getBoundingClientRect();
        return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2, href: el.href ?? null } : null;
      }, width < 800);
    const landed = (page) => page.evaluate(([home, phone]) => ({ moved: location.href !== home, open: phone && !!document.querySelector('body > header [aria-expanded="true"]') }), [opts.base + "/", width < 800]);
    const inputs = [
      ["Tab", {}, (page) => page.keyboard.press("Tab")],
      ["a tap", { hasTouch: true }, async (page, at) => page.touchscreen.tap(at.x, at.y)],
      ...(width < 800 ? [] : [["a wheel", {}, async (page) => { await page.mouse.move(width / 2, 300); await page.mouse.wheel(0, 200); }]]),
    ];
    for (const [name, extra, act] of inputs) {
      const { context, page, go } = await open(extra);
      const t0 = await go("/");
      const loaded = Date.now() - t0;
      const was = (await introState(page)).on;
      await page.waitForTimeout(700);
      const at = await target(page);
      if (name === "a tap" && !at) add(`no header control to tap ${label}`);
      else if (was === "play" && (await introState(page)).on === "play") {
        await act(page, at);
        // At once: a key or tap within a frame or two; a wheel reaches the page a few frames after it
        // is sent (about 100ms headless), so it has 500ms.
        await page.waitForFunction(() => !document.documentElement.hasAttribute("data-intro"), null, { timeout: name === "a wheel" ? 500 : 200, polling: "raf" }).catch(() => {});
        const st = await introState(page);
        if (st.on || st.display !== "none") add(`${name} does not end the intro at once ${label}`, JSON.stringify(st));
        if (name === "a tap") {
          await page.waitForTimeout(700);
          const l = await landed(page);
          if (l.moved || l.open) add(`a tap that ends the intro also clicks what was under it ${label}`, JSON.stringify(l));
          else {
            await page.touchscreen.tap(at.x, at.y);
            await page.waitForTimeout(700);
            const c = await landed(page);
            if (!c.moved && !c.open) add(`the control tap after the intro does nothing, so the click test proves nothing ${label}`, JSON.stringify(c));
          }
        }
        if (name === "Tab") {
          const f = await page.evaluate(() => {
            const a = document.activeElement;
            const r = a.getBoundingClientRect();
            const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
            return { skip: a.matches('a[href="#main"]'), seen: !!top && (a === top || a.contains(top)) };
          });
          if (!f.skip || !f.seen) add(`Tab during the intro does not land visibly on the skip link ${label}`, JSON.stringify(f));
        }
      } else add(`no intro to end with ${name} ${label}`, `${was} (domcontentloaded at ${loaded}ms, seen key ${await page.evaluate((k) => sessionStorage.getItem(k), SPEC.introKey)})`);
      await context.close();
    }
    // Never: a session that starts elsewhere, a deep link, reduced motion.
    {
      const { context, page, go } = await open();
      await go("/platform");
      if ((await introState(page)).on) add(`a session that opens /platform starts the intro ${label}`);
      await page.waitForLoadState("load");
      await page.locator('body > header a[href="/"], header a[href="/"]').first().click();
      await page.waitForURL(opts.base + "/");
      await page.waitForTimeout(300);
      const st = await introState(page);
      if (st.on || st.display !== "none") add(`going home by the header's link shows the intro ${label}`, JSON.stringify(st));
      await context.close();
    }
    {
      const { context, page } = await open();
      await page.goto(opts.base + "/", { waitUntil: "domcontentloaded", timeout: 60000, referer: opts.base + "/platform" });
      const st = await introState(page);
      if (st.on || st.display !== "none") add(`a new tab opened on / from another page of the site shows the intro ${label}`, JSON.stringify(st));
      await context.close();
    }
    for (const [name, extra, route] of [["/#faq", {}, "/#faq"], ["reduced motion", { reducedMotion: "reduce" }, "/"]]) {
      const { context, page, go } = await open(extra);
      await go(route);
      const st = await introState(page);
      if (st.on || st.display !== "none") add(`the intro plays with ${name} ${label}`, JSON.stringify(st));
      await context.close();
    }
  } catch (err) {
    add(`the intro pass could not finish ${label}`, String(err.message).split("\n")[0]);
  } finally {
    for (const e of new Set(errors)) add(`page error in an intro session ${label}`, e);
    judgeRefs(refs.flat(), (check, where, kind, sample) => failures.push({ check, kind, sample }));
    printPass(`/ first-visit intro at ${width}`, failures, notes);
  }
}

// Check 46 (CLAUDE.md "Page entrances"): a move to another page of the site brings the new <main> in
// with one short entrance while the header holds still, and a page reached at an anchor only fades and
// lands where a hard load does; the first page of a visit never has one, nor does any page under
// reduced motion. From a route other than home to home by the header's own link, then on to an anchor.
async function pagePass(width) {
  const failures = [];
  const notes = [];
  const add = (kind, sample = "") => failures.push({ check: 46, kind, sample });
  const from = opts.routes.find((r) => r !== "/" && r !== NOT_FOUND) ?? "/platform";
  const label = `from ${from} at ${width}`;
  const refs = [];
  try {
    for (const reduce of [false, true]) {
      const { context, page, refs: seen } = await newPage(width, reduce ? { reducedMotion: "reduce" } : {});
      refs.push(seen);
      await page.goto(opts.base + from, { waitUntil: "load", timeout: 60000 });
      await page.waitForTimeout(400);
      const first = await page.evaluate(() => {
        const main = document.getElementById("main");
        return { marked: !!main?.hasAttribute("data-page-enter"), running: document.getAnimations().filter((a) => a.effect?.target === main).length };
      });
      if (first.marked || first.running) add(`the first page of a visit has an entrance ${label}`, JSON.stringify(first));
      // Every animation that starts on the new <main>, and the header's box each frame, from the click on.
      await page.evaluate(() => {
        const header = document.querySelector("body > header") ?? document.querySelector("header");
        const box = () => {
          const r = header.getBoundingClientRect();
          return [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(",");
        };
        const log = { starts: [], boxes: new Set([box()]) };
        window.__entrance = log;
        document.addEventListener(
          "animationstart",
          (e) => {
            if (e.target.id !== "main") return;
            const anim = e.target.getAnimations().find((a) => a.animationName === e.animationName);
            log.starts.push({ name: e.animationName, ms: anim ? Number(anim.effect.getComputedTiming().duration) + Number(anim.effect.getComputedTiming().delay) : null });
          },
          true,
        );
        let n = 0;
        const tick = () => {
          log.boxes.add(box());
          if (n++ < 45) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      await page.locator('body > header a[href="/"], header a[href="/"]').first().click();
      await page.waitForURL(opts.base + "/", { timeout: 15000 });
      // Under load the new page can hold the main thread a while: wait for the entrance, not a fixed time.
      if (!reduce) await page.waitForFunction(() => window.__entrance.starts.length > 0, null, { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(700);
      const seenLog = await page.evaluate(() => ({ starts: window.__entrance.starts, boxes: [...window.__entrance.boxes], marked: !!document.getElementById("main")?.hasAttribute("data-page-enter") }));
      if (reduce) {
        if (seenLog.starts.length) add(`a page entrance plays under reduced motion ${label}`, JSON.stringify(seenLog.starts));
      } else {
        if (!seenLog.marked || seenLog.starts.length !== 1) add(`a move inside the site does not bring the new page in with one entrance ${label}`, JSON.stringify(seenLog));
        for (const st of seenLog.starts) if (st.ms === null || st.ms > SPEC.pageEnterMaxMs) add(`the page entrance runs past ${SPEC.pageEnterMaxMs}ms ${label}`, JSON.stringify(st));
        notes.push(`entrance ${label}: ${seenLog.starts.map((st) => `${st.name} ${st.ms}ms`).join(", ") || "none"}`);
      }
      if (seenLog.boxes.length > 1) add(`the header moves or resizes during a page change ${label}`, seenLog.boxes.join(" | "));
      // A page reached at an anchor (now from /, by the footer's link to a /platform part) only fades, so
      // it lands where a hard load of the same address puts it.
      const anchor = SPEC.pageEnterAnchor;
      await page.evaluate(() => {
        const log = { starts: [] };
        window.__anchor = log;
        document.addEventListener(
          "animationstart",
          (e) => {
            if (e.target.id !== "main") return;
            const anim = e.target.getAnimations().find((x) => x.animationName === e.animationName);
            log.starts.push({ name: e.animationName, moves: !!anim?.effect.getKeyframes().some((k) => k.transform && k.transform !== "none") });
          },
          true,
        );
      });
      // The scroll position once it has held still for 400ms (the page's own anchor sync included).
      const settled = (pg) =>
        pg.evaluate(
          () =>
            new Promise((done) => {
              let y = window.scrollY;
              let still = performance.now();
              const t0 = still;
              const tick = () => {
                if (window.scrollY !== y) [y, still] = [window.scrollY, performance.now()];
                if (performance.now() - still > 400 || performance.now() - t0 > 6000) done(Math.round(y));
                else requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
            }),
        );
      await page.locator(`footer a[href="${anchor}"]`).first().click();
      await page.waitForURL(opts.base + anchor, { timeout: 15000 });
      if (!reduce) await page.waitForFunction(() => window.__anchor.starts.length > 0, null, { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(500);
      const soft = { starts: await page.evaluate(() => window.__anchor.starts), y: await settled(page) };
      if (reduce) {
        if (soft.starts.length) add(`a page entrance plays under reduced motion at an anchor ${label}`, JSON.stringify(soft.starts));
      } else if (soft.starts.length !== 1 || soft.starts[0].moves) add(`a page reached at an anchor does not only fade in ${label}`, JSON.stringify(soft.starts));
      const hard = await context.newPage();
      await hard.goto(opts.base + anchor, { waitUntil: "load", timeout: 60000 });
      // On a busy machine the page's script, which makes that sync, can run well after the load: wait for it.
      await hard.waitForFunction((id) => Object.keys(document.getElementById(id) ?? {}).some((k) => k.startsWith("__reactFiber")), anchor.split("#")[1], { timeout: 15000 }).catch(() => {});
      await hard.waitForTimeout(500);
      const hardY = await settled(hard);
      if (Math.abs(hardY - soft.y) > 2) add(`a page reached at an anchor lands away from where a hard load puts it ${label}`, `${anchor}: scrollY ${soft.y} against ${hardY}`);
      await context.close();
    }
  } catch (err) {
    add(`the page entrance pass could not finish ${label}`, String(err.message).split("\n")[0]);
  } finally {
    judgeRefs(refs.flat(), (check, where, kind, sample) => failures.push({ check, kind, sample }));
    printPass(`page entrances at ${width}`, failures, notes);
  }
}

if (calcRoutes.size) for (const route of calcRoutes) for (const width of [390, 768, 1440]) await calcPass(route, width);
if (opts.motion) for (const route of clipRoutes) await clipPass(route);
if (opts.motion && opts.routes.includes("/")) for (const width of opts.widths) await introPass(width);
if (opts.motion) for (const width of opts.widths) await pagePass(width);

// Site-wide checks: served HTML and JS, the manifest, fonts, public folders and source.
console.log("");
console.log("site");
const siteAdd = (check, kind, sample = "") => siteFailures.push({ check, kind, sample });

// Check 14: /media/ paths in the HTML of every route and every script the pages loaded.
// A file's asset id: variants (--name-w) and renditions (--r) belong to their asset.
const idOfFile = (file) => {
  if (file === "index.json") return { skip: true };
  const m = file.match(/^(.+?)(?:--[a-z0-9]+)?(?:-(?:\d+|poster))?\.(?:avif|webp|jpe?g|png|mp4|webm)$/);
  return m ? { id: m[1] } : { id: null };
};
const texts = new Map();
// The framework cuts a page's data into pieces at any letter, in the middle of a path too: they are read joined.
const joined = (html) => html.replaceAll('"])</script><script>self.__next_f.push([1,"', "");
for (const route of opts.routes) {
  try {
    const html = await (await fetch(opts.base + route)).text();
    texts.set(route, joined(html));
    if (route === "/register-interest" && !/<form[^>]+id="enquiry-form"[\s\S]*?<input[^>]+type="email"[\s\S]*?<\/form>/.test(html)) siteAdd(24, "the served page holds no enquiry form with an email field", route);
    for (const m of html.matchAll(/<script[^>]+src="([^"]+)"/g)) scripts.add(new URL(m[1], opts.base).href);
  } catch (err) {
    siteAdd(14, "could not fetch the HTML", `${route}: ${err.message}`);
  }
}
for (const url of scripts) {
  try {
    texts.set(url.replace(opts.base, ""), await (await fetch(url)).text());
  } catch {
    // A chunk that cannot be fetched again has no media paths to report.
  }
}
const pathsSeen = new Map();
// A site path /media/...: at the start of a URL (after a quote, a space, a bracket or a host), never
// Next's own /_next/static/media/ files.
const MEDIA_PATH = /(?:^|[^A-Za-z0-9_./-]|https?:\/\/[A-Za-z0-9.:-]+)\/media\/([A-Za-z0-9._-]+)/g;
for (const [where, text] of texts) {
  for (const m of text.matchAll(MEDIA_PATH)) {
    const file = m[1];
    const { id, skip } = idOfFile(file);
    if (skip) continue;
    if (!id) siteAdd(14, "a /media/ path that no manifest asset produces", `/media/${file} in ${where}`);
    else if (!manifestIds.has(id)) siteAdd(14, "a /media/ id that is not in the manifest", `/media/${file} in ${where}`);
    else idsSeen.add(id);
    pathsSeen.set(file, where);
  }
}
// The home hero swaps cuts at 768 (h1 from 768, h3 below), so every id shows only in a run on both sides.
const bothSides = opts.widths.some((w) => w < 768) && opts.widths.some((w) => w >= 768);
if (bothSides && ROUTES.every((r) => r === NOT_FOUND || opts.routes.includes(r))) {
  const missing = [...manifestIds].filter((id) => !idsSeen.has(id));
  for (const id of missing) {
    if (SPEC.unplaced[id]) console.log(`  note  14: ${id} is kept but not shown (${SPEC.unplaced[id]})`);
    else siteAdd(14, "a manifest id that appears nowhere on the site", id);
  }
  for (const id of Object.keys(SPEC.unplaced)) {
    if (!manifestIds.has(id)) siteAdd(14, "SPEC.unplaced names an id that is not in the manifest", id);
    else if (idsSeen.has(id)) siteAdd(14, "an id SPEC.unplaced calls unplaced shows on the site: remove it from the list", id);
  }
} else console.log(`  note  all ${manifestIds.size} manifest ids are checked only when every route runs, at a width below 768 and one of 768 or more`);

// Check 14: public/media holds only what media:fetch writes; nothing added to public/video or media-src.
const mediaDir = path.join(ROOT, "public/media");
if (existsSync(mediaDir)) {
  for (const f of readdirSync(mediaDir)) {
    const { id, skip } = idOfFile(f);
    if (skip) continue;
    if (!id || !manifestIds.has(id)) siteAdd(14, "a file in public/media that is not a manifest asset", `public/media/${f}`);
  }
}
try {
  const git = (args) => execSync(`git ${args}`, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  for (const line of git("status --porcelain --untracked-files=all -- public/video media-src").split("\n").filter(Boolean)) siteAdd(14, "an uncommitted file in public/video or media-src", line.trim());
  let base = "";
  try {
    base = git("merge-base HEAD origin/main");
  } catch {
    base = git("merge-base HEAD main");
  }
  for (const f of git(`diff --name-only --diff-filter=A ${base} HEAD -- public/media public/video media-src`).split("\n").filter(Boolean)) {
    siteAdd(14, "a media file added on this branch", f);
  }
} catch {
  console.log("  note  git is unavailable: the public/video and media-src history was not checked");
}
// Check 14: the three aerial photos and their stills, all there, nothing beside them, and none with metadata (which
// could say where the example property is).
{
  const own = new Set([...SPEC.windowPhotos, ...SPEC.windowStills]);
  const dir = path.join(ROOT, "public/software");
  const there = existsSync(dir) ? readdirSync(dir) : [];
  for (const f of there) {
    if (!own.has(f)) siteAdd(14, "a file in public/software that is not one of the window's photos or its stills", f);
    const bytes = readFileSync(path.join(dir, f)).toString("latin1");
    if (bytes.includes("EXIF") || bytes.includes("XMP ")) siteAdd(14, "a picture of an example property carries metadata", f);
  }
  for (const f of own) if (!there.includes(f)) siteAdd(14, "a picture of the software window is missing", f);
}
// Check 14: scripts/media/masters holds the renders of our own 3D model and nothing else: each file there is a
// manifest repo: source, committed as it stands (the host's build copies it from the checkout, so a
// staged, changed or new file there would leave the host encoding other bytes), and each repo: source
// is there.
{
  const mastersDir = path.join(ROOT, "scripts/media/masters");
  const repoSources = new Set(manifest.filter((a) => a.url.startsWith("repo:")).map((a) => a.url.slice("repo:".length)));
  const masters = existsSync(mastersDir) ? readdirSync(mastersDir).map((f) => `scripts/media/masters/${f}`) : [];
  for (const f of masters) if (!repoSources.has(f)) siteAdd(14, "a file in scripts/media/masters that no manifest repo: source names", f);
  let gitOk = true;
  try {
    const out = execSync("git status --porcelain --untracked-files=all -- scripts/media/masters", { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    for (const line of out.split("\n").filter(Boolean)) siteAdd(14, "an uncommitted change in scripts/media/masters", line.trim());
  } catch {
    gitOk = false;
    console.log("  note  git is unavailable: scripts/media/masters was not checked against the commit");
  }
  for (const f of repoSources) {
    if (!masters.includes(f)) siteAdd(14, "a manifest repo: source with no file in scripts/media/masters", f);
    else if (gitOk) {
      try {
        execSync(`git cat-file -e ${JSON.stringify(`HEAD:${f}`)}`, { cwd: ROOT, stdio: "ignore" });
      } catch {
        siteAdd(14, "a manifest repo: source that is not committed", f);
      }
    }
  }
}

// Check 22: no two routes share a tab title or a description.
for (const [seen, what] of [[titlesSeen, "a tab title"], [descriptionsSeen, "a description"]]) {
  const byText = new Map();
  for (const [route, text] of seen) if (text !== undefined) byText.set(text, [...(byText.get(text) ?? []), route]);
  for (const [text, routes] of byText) if (routes.length > 1) siteAdd(22, `two routes share ${what}`, `"${text}" on ${routes.join(", ")}`);
}

// Check 6: every font file loaded is one of src/fonts, byte for byte, from the site's own origin.
if (!fontsLoaded.size) siteAdd(6, "no font files were loaded", "");
for (const [url, hash] of fontsLoaded) {
  if (!url.startsWith(opts.base)) siteAdd(6, "a font loaded from another origin", url);
  else if (!hash || !fontHashes.has(hash)) siteAdd(6, "a font file that is not one of src/fonts", url);
}
const usedFonts = new Set([...fontsLoaded.values()].map((h) => fontHashes.get(h)).filter(Boolean));

// Check 5 in source: every rounded-* utility in src is one of CLAUDE.md's (its variants and important
// flag aside). A rounded="..." prop is not a utility.
const baseUtilityNode = (token) => {
  let depth = 0;
  let cut = -1;
  for (let i = 0; i < token.length; i++) {
    if (token[i] === "[" || token[i] === "(") depth++;
    else if (token[i] === "]" || token[i] === ")") depth--;
    else if (token[i] === ":" && depth === 0) cut = i;
  }
  return token.slice(cut + 1).replace(/^!/, "").replace(/!$/, "");
};
// Check 44 in source: the reference sites' names in any text file, any case, and the ReFresh spelling.
const referenceName = new RegExp(SPEC.referenceText, "i");
const referenceBrand = new RegExp(SPEC.referenceBrand);
const namesReference = (text) => text.match(referenceName) || text.match(referenceBrand);
// Check 49 in source: code and comments alike.
const retiredHome = new RegExp(SPEC.retiredHome, "i");
const towerWords = new RegExp(SPEC.towerWords, "i");
// public/media is generated by media:fetch (gitignored): not the repository's own files.
const generated = path.join(ROOT, "public/media");
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const file = path.join(dir, f);
  if (file === generated) return [];
  return statSync(file).isDirectory() ? walk(file) : [file];
});
let roundedTokens = 0;
let scanned = 0;
const sourceFiles = [...walk(path.join(ROOT, "src")), ...(existsSync(path.join(ROOT, "public")) ? walk(path.join(ROOT, "public")) : [])];
for (const file of sourceFiles) {
  const buf = readFileSync(file);
  if (buf.includes(0)) continue;
  scanned++;
  const relFile = path.relative(ROOT, file).split(path.sep).join("/");
  const inSrc = relFile.startsWith("src/");
  buf
    .toString("utf8")
    .split("\n")
    .forEach((line, i) => {
      const rel = `${relFile}:${i + 1}`;
      if (namesReference(line)) siteAdd(44, "a file names a reference site (refresh.tech, Legora or ReFresh)", `${rel} ${line.trim().slice(0, 100)}`);
      if (!inSrc) return;
      if (retiredHome.test(line)) siteAdd(49, "a source file gives a house a dock, a tap or an app of its own", `${rel} ${line.trim().slice(0, 100)}`);
      else if (SPEC.visitFiles.test(relFile) && towerWords.test(line)) siteAdd(49, "a file of the homes or solar page uses a tower's word", `${rel} ${line.trim().slice(0, 100)}`);
      for (const token of line.split(/[\s"'`{},;]+/)) {
        const base = baseUtilityNode(token);
        if (!base.startsWith("rounded-")) continue;
        roundedTokens++;
        if (!SPEC.rounded.test(base)) siteAdd(5, "a rounded-* utility outside rounded-(none|hard|card|panel|pill|full) and the image radii", `${rel} ${token}`);
      }
    });
}
console.log(`  note  5: ${roundedTokens} rounded-* utilities in src; 44: ${scanned} text files in src and public (but public/media) scanned`);

// Check 44: the served HTML, JS and CSS name no reference site.
const served = new Map(texts);
for (const url of styles) {
  try {
    served.set(url.replace(opts.base, ""), await (await fetch(url)).text());
  } catch {
    // A stylesheet that cannot be fetched again has no text to scan.
  }
}
for (const [where, text] of served) {
  const named = namesReference(text);
  if (named) siteAdd(44, "served HTML, JS or CSS names a reference site (refresh.tech, Legora or ReFresh)", `${where}: "…${text.slice(Math.max(0, named.index - 40), named.index + 50).replace(/\s+/g, " ")}…"`);
}

// Check 47 in source: notes.ts's strings hold no digit but ISO dates, picture positions, picture ids and
// stat ids (a note's figures render from stats.ts, never typed into the note).
{
  const file = path.join(ROOT, "src/content/notes.ts");
  if (existsSync(file)) {
    const code = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const pictureIds = new Set([...code.matchAll(/picture:\s*\{\s*id:\s*"([^"]+)"/g)].map((m) => m[1]));
    const statIds = new Set(content.statIds ?? []);
    for (const m of code.matchAll(/"((?:[^"\\\n]|\\.)*)"|`([^`]*)`|'((?:[^'\\\n]|\\.)*)'/g)) {
      const text = m[1] ?? m[2] ?? m[3];
      if (!/\d/.test(text)) continue;
      if (/^\d{4}-\d{2}-\d{2}$/.test(text) || /^\d+(?:\.\d+)?% \d+(?:\.\d+)?%$/.test(text) || pictureIds.has(text) || statIds.has(text)) continue;
      siteAdd(47, "a digit in a string in src/content/notes.ts (a figure renders from stats.ts)", `"${text.slice(0, 90)}"`);
    }
  }
}

// Check 47 in source: no figure is typed into a note's components. JSX text in src/components/notes/*.tsx,
// and a string literal or template that stands as a JSX child ({"30%"}, {`3`}), holds no digit; class
// names, labels and the like are attributes, not text.
{
  const dir = path.join(ROOT, "src/components/notes");
  let ts = null;
  try {
    ts = createRequire(path.join(ROOT, "package.json"))("typescript");
  } catch {
    siteAdd(47, "notes components not read", "typescript is not installed in this project");
  }
  if (ts && existsSync(dir)) {
    for (const name of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
      const file = path.join(dir, name);
      const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
      const flag = (node, text) => {
        const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
        siteAdd(47, "a digit typed into a note component's JSX text (a figure renders from stats.ts)", `src/components/notes/${name}:${line + 1}: "${text.replace(/\s+/g, " ").trim().slice(0, 80)}"`);
      };
      const literal = (e) => (e && (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) ? e.text : e && ts.isTemplateExpression(e) ? [e.head.text, ...e.templateSpans.map((x) => x.literal.text)].join(" ") : null);
      const visit = (node) => {
        if (ts.isJsxText(node) && /\d/.test(node.text)) flag(node, node.text);
        if (ts.isJsxExpression(node) && node.parent && (ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent))) {
          const text = literal(node.expression);
          if (text && /\d/.test(text)) flag(node, text);
        }
        ts.forEachChild(node, visit);
      };
      visit(sf);
    }
  }
}

// Content paths the checks needed and could not find: each fails only the checks that need it.
for (const name of content.missing ?? []) {
  const checks = NEEDS.filter(([re]) => re.test(name)).map(([, check]) => check);
  for (const check of checks) siteAdd(check, "content path missing", name);
  if (!checks.length) console.log(`  note  content path missing (no check needs it to pass): ${name}`);
}

// Check 7: the size tokens compute to CLAUDE.md's sizes at 1440 and 390.
for (const [width, steps] of stepsByWidth) {
  const want = SPEC.steps[width];
  if (!want) continue;
  for (const [step, px] of Object.entries(want)) {
    if (Math.abs((steps[step] ?? 0) - px) > 0.1) siteAdd(7, `--text-${step} computes to ${steps[step]}px at ${width}, not CLAUDE.md's ${px}px`);
  }
}

const siteGroups = new Map();
for (const f of siteFailures) {
  const key = `${f.check}|${f.kind}`;
  if (!siteGroups.has(key)) siteGroups.set(key, { ...f, samples: [] });
  siteGroups.get(key).samples.push(f.sample);
}
for (const g of [...siteGroups.values()].sort((a, b) => parseInt(a.check, 10) - parseInt(b.check, 10))) {
  const n = g.samples.filter(Boolean).length;
  // The source scans list more of their findings: each one is a line to change.
  const show = g.check === 5 || g.check === 44 ? 8 : 4;
  console.log(`       FAIL [${g.check}] ${g.kind}${n > 1 ? ` (${n}x)` : ""}${n ? `: ${g.samples.slice(0, show).join("; ")}` : ""}${n > show ? `; ${n - show} more${opts.json ? " (all in the JSON report)" : " (pass --json for all)"}` : ""}`);
  byCheck[g.check] = (byCheck[g.check] ?? 0) + 1;
  totalFailures++;
}
console.log(`  note  fonts loaded: ${usedFonts.size ? [...usedFonts].join(", ") : "none"}; /media/ paths in HTML and JS: ${pathsSeen.size}; manifest ids seen: ${idsSeen.size} of ${manifestIds.size}`);
report.site = [...siteGroups.values()];

await browser.close();
console.log("");
console.log(`Summary: ${totalFailures ? `${totalFailures} failure${totalFailures === 1 ? "" : "s"}` : "every check passes"}${totalWarnings ? `, ${totalWarnings} warning${totalWarnings === 1 ? "" : "s"}` : ""} across ${opts.routes.length} route${opts.routes.length === 1 ? "" : "s"} at ${opts.widths.join(" and ")}.`);
for (const [check, name] of Object.entries(CHECKS).sort(([a], [b]) => parseInt(a, 10) - parseInt(b, 10))) {
  if (!opts.motion && MOTION_CHECKS.has(check)) {
    // Check 21's sticky and fixed rules are part of the page audit, so they run without the passes.
    const partial = check === "21" ? `${byCheck[check] ? `${byCheck[check]} failing` : "pass"} on sticky and fixed elements; the motion passes ` : "";
    console.log(`  [${check}] ${name}: ${partial}skipped (--no-motion)`);
    continue;
  }
  const ran = check === "33" ? (calcRoutes.size ? "" : " (no route has a calculator)") : check === "41" ? (clipRoutes.size ? "" : " (no route has hover clips)") : "";
  if (check === "45" && !opts.routes.includes("/")) {
    console.log(`  [${check}] ${name}: not run (/ is not among the routes)`);
    continue;
  }
  console.log(`  [${check}] ${name}: ${byCheck[check] ? `${byCheck[check]} failing` : `pass${ran}`}`);
}
if (opts.json) {
  writeFileSync(opts.json, JSON.stringify(report, null, 1));
  console.log(`Report written to ${opts.json}`);
}
process.exit(totalFailures ? 1 : 0);
