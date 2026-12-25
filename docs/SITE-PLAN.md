# Lienry Drones: site plan

Version 2, 24 December 2026. It replaces the plan of September 2026, which was written for an earlier model of the service (it is in the repository's history). `CLAUDE.md` is the rule book for layout, type, colour, motion and the checks; `docs/MEDIA.md` is the picture log. This file says what each page is for and what it says.

## 1. Two ways to clean

One drone and one scan. How it gets to the building depends on the building.

**A tower.** The drone lives in a dock on the roof. The tether comes down from the dock with water and power. The drone maps the building, re-scans it every two days and cleans where debris has built up. The desktop software runs it and keeps the record. We design for buildings under 70 metres.

**A house or a solar array.** We come to the customer.

- We bring the drone, the hose, the pump and spare batteries on a trailer.
- We fly the drone ourselves and stay on site for the whole clean.
- We pack up, take everything with us, and send photos and a video.
- The hose carries water only. The drone runs on batteries.
- Nothing lives at the property. There is no app, and nobody starts a clean from a phone. A clean is booked, once or on regular visits.
- The water and power we need there are still being finalised, and every page that touches on it says so.

We are pre-launch and getting ready for our first cleans in Sydney.

Tagline, used on the home page, in the share image and in the metadata: **Clean exteriors. Nobody up a ladder.**

## 2. What the site has to do

| Audience | What they need to see in the first minute | Where |
| --- | --- | --- |
| Homeowners and landlords | We come to the house with everything, nothing is installed, each surface has its own pressure, and photos and a video follow | Home, /homes-and-rentals |
| Building managers | It lives on the roof, re-scans every two days, shows its work on a 3D model, and nobody works at height | /commercial, /fit-check |
| Solar owners | What dust costs, from cited studies, that a panel is washed as a panel, and that we bring everything | /solar |
| Investors | What we do, where we are, and that we are raising a pre-seed round | /company |

## 3. Pages

| Route | Page | What it says |
| --- | --- | --- |
| `/` | Home | Both ways in one scroll. The scan story is a tower's: from the dock to the report and back. The reasons, the setting cards and the questions show a house beside it. Closes on "Clean glass. Feet on the ground." |
| `/platform` | Platform | Six parts: Dock, Tether, Drone, Scan, Software, Automation. Then the scan, the surfaces, when it cleans, the two ways side by side (`#systems`), what the building provides, and safety |
| `/commercial` | Commercial buildings | The roof dock, the height tool, the re-scan, safety. As it was before 24 December, but for the software window: the example house is a home's story and stands on /homes-and-rentals |
| `/homes-and-rentals` | Homes and rentals | "Your property, cleaned by drone. We bring everything." Our software over the example house, the trailer, the pressures, and a landlord overseas who asks us to clean their Sydney rental |
| `/solar` | Solar | The solar pressure, the cited figures on a hundred panels, rows planned and tracked, once or on regular visits, with the trailer at the head of the rows |
| `/company` | Company | From Sydney, pre-launch, the founder's statement, how we work, the pre-seed round, the pilot |
| `/download` | The software | The software our own team runs, over an example building, and the same software on a tower |
| `/fit-check` | Fit check | Seven statements about the building, scored out of 100 (weights 20, 20, 20, 10, 10, 10 and 10; a Partly counts half), with the building drawn from the answers |
| `/calculator` | Cost calculator | The visitor's own spend on outsourced cleaning, over five and ten years |
| `/notes` | Notes | Four short explainers, every figure from `stats.ts` |
| `/register-interest` | Register interest | One form, or a call. Four kinds of enquirer |
| `/privacy` | Privacy | The policy |

Links to a part of the platform use `#dock`, `#tether`, `#drone`, `#scan`, `#software` and `#automation`. The two ways are `/platform#systems`. The landlord story is `/homes-and-rentals#request`.

## 4. The drawings

`src/components/drawings/kit.tsx` draws the drone, the dock and the trailer with its pump and hose reel. At a tower the drone leaves the dock and comes home to it. At a house or an array it lifts off beside the trailer and lands beside it, and the hose runs up from the reel. Of the 3D scenes, the towers keep the dock and the solar array has the trailer (`src/components/three/trailer.ts`).

## 5. How it is written

- Short, simple sentences. Australian English. No em dashes.
- At a house or an array "we" do the work: we park, fly, pack up and send. At a tower the drone does.
- Say what the customer gets: the clean, the photos, the video, the record.
- Pre-launch words on every page: designed for, planned, pilot, register interest.
- No page gives a house a dock, a garden tap or an app, and the homes and solar pages use none of the tower's words. Check 49 reads every page and all of `src`.

The questions cover what we bring, whether anyone needs to be home (no, if we can reach the areas and have their okay), bad weather (we pick another day), what comes after a clean, what we need on site, how it is kept safe, permissions and cost.

## 6. Honesty

- No customers, logos, testimonials, results, finished jobs, prices, licences, insurance, certifications or CASA approval.
- Every statistic is in `src/content/stats.ts` with its primary source, and is cited where it shows: soiling losses (IEA PVPS, September 2025; Prasad, Nishant and Kay, 2022; Ilse et al., 2019), rooftop solar (Clean Energy Regulator, December 2024) and rented dwellings (Census 2021).
- Every coded screen carries a Demo data tag and a note that it is illustrative.
- This repository is public. It names no supplier, no drone model and no plan beyond the pilot.

## 7. Open with the owner

1. The water and power we need at a house or an array. The site says both are still being finalised.
2. The drawings show a plain two-wheel trailer. A picture of the real one would let them match it.
3. Whether `ENQUIRY_WEBHOOK_URL` is set in production. Without it the forms say they could not send.
