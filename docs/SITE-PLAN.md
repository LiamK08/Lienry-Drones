# Lienry Drones: site plan

Version 3, 31 December 2026. It replaces version 2, which gave towers a dock on the roof (it is in the repository's history). `CLAUDE.md` is the rule book for layout, type, colour, motion and the checks; `docs/MEDIA.md` is the picture log. This file says what each page is for and what it says.

## 1. Door to door

One drone, one scan and one trailer, for homes and apartment blocks first, and for solar arrays.

- We bring the drone, the hose, the pump and spare batteries on a trailer.
- We scan the building, then fly the clean ourselves and stay on site for the whole of it.
- We pack up, take everything with us, and send photos and a video.
- The hose carries water only and runs up from the ground. The drone runs on batteries.
- Nothing lives at the property and nothing is installed. There is no app. A clean is booked, once or on regular visits.
- We design for buildings under 30 metres, about nine floors.
- The water and power we need on site are still being finalised, and every page that touches on it says so.

We are pre-launch and getting ready for our first cleans in Sydney.

Tagline, used on the home page, in the share image and in the metadata: **Clean exteriors. Nobody up a ladder.**

## 2. What the site has to do

| Audience | What they need to see in the first minute | Where |
| --- | --- | --- |
| Homeowners and landlords | We come to the house with everything, nothing is installed, each surface has its own pressure, and photos and a video follow | Home, /homes-and-rentals |
| Building managers and strata committees | We come to the block with everything, nothing goes on the roof, one side is washed at a time, the work shows on a 3D model, and nobody works at height | /commercial, /fit-check |
| Solar owners | What dust costs, from cited studies, that a panel is washed as a panel, and that we bring everything | /solar |
| Anyone ready to talk | A time in our calendar in under a minute, from any page | /demo |
| Investors | What we do, where we are, and that we are raising a pre-seed round | /company |

## 3. Pages

| Route | Page | What it says |
| --- | --- | --- |
| `/` | Home | The whole service in one scroll: the scan story on an apartment block, from the trailer to the report and back, the reasons, homes and apartment blocks as the first two setting cards, and the questions. Closes on "Clean glass. Feet on the ground." and the booking card |
| `/platform` | Platform | Six parts: Trailer, Hose, Drone, Scan, Software, Visits. Then the scan, the surfaces, when it cleans, a home and an apartment block side by side (`#systems`), what the property provides, and safety |
| `/commercial` | Apartment blocks | "Your apartment block, washed by drone. Nobody on a rope." The height tool, the trailer beside the block, the scan, our software over the example apartment block, safety |
| `/homes-and-rentals` | Homes and rentals | "Your property, cleaned by drone. We bring everything." Our software over the example house, the trailer, the pressures, and a landlord overseas who asks us to clean their Sydney rental |
| `/solar` | Solar | Our software over the example solar farm, the solar pressure, the cited figures on a hundred panels, rows planned and tracked, once or on regular visits, with the trailer at the head of the rows |
| `/company` | Company | From Sydney, pre-launch, the founder's statement, how we work, the pre-seed round, the pilot |
| `/download` | The software | The software our own team runs, over an example house or apartment block |
| `/demo` | Book a demo | A drawn street, the calendar with its times, what happens in 20 minutes, and questions. The header's one button leads here from every page |
| `/fit-check` | Fit check | Seven statements about the building, scored out of 100 (weights 20, 20, 20, 10, 10, 10 and 10; a Partly counts half), with the building drawn from the answers |
| `/calculator` | Cost calculator | The visitor's own spend on outsourced cleaning, over five and ten years |
| `/notes` | Notes | Four short explainers, every figure from `stats.ts` |
| `/register-interest` | Register interest | One form, or a demo. Four kinds of enquirer |
| `/privacy` | Privacy | The policy |

Links to a part of the platform use `#trailer`, `#hose`, `#drone`, `#scan`, `#software` and `#visits`. A home and a block side by side are `/platform#systems`. The landlord story is `/homes-and-rentals#request`.

## 4. The drawings

`src/components/drawings/kit.tsx` draws the drone and the trailer with its pump and hose reel. In every scene the drone lifts off beside the trailer and lands beside it, and the hose runs up from the reel. The 3D scenes share one trailer (`src/components/three/survey/trailer.ts`).

## 5. How it is written

- Short, simple sentences. Australian English. No em dashes.
- "We" do the work: we park, fly, pack up and send.
- Say what the customer gets: the clean, the photos, the video, the record.
- Pre-launch words on every page: designed for, planned, pilot, register interest.
- No page gives a property a dock, a tether, a garden tap or an app. Check 49 reads every page and all of `src`.

The questions cover homes and blocks, what we bring, whether anyone needs to be home (no, if we can reach the areas and have their okay), bad weather (we pick another day), what comes after a clean, what we need on site, how it is kept safe, permissions and cost.

## 6. Honesty

- No customers, logos, testimonials, results, finished jobs, prices, licences, insurance, certifications or CASA approval.
- Every statistic is in `src/content/stats.ts` with its primary source, and is cited where it shows: soiling losses (IEA PVPS, September 2025; Prasad, Nishant and Kay, 2022; Ilse et al., 2019), rooftop solar (Clean Energy Regulator, December 2024) and rented dwellings (Census 2021).
- Every coded screen carries a Demo data tag and a note that it is illustrative.
- This repository is public. It names no supplier, no drone model and no plan beyond the pilot.

## 7. Open with the owner

1. The water and power we need on site. The site says both are still being finalised.
2. The drawings show a plain two-wheel trailer. A picture of the real one would let them match it.
3. The Google script is to be set up and `ENQUIRY_WEBHOOK_URL` set in production (`integrations/google/README.md`). Without it the forms and the demo calendar say they could not send.
4. Some renders look up at the drone with its hose rising past the top of the picture. New ones could show it coming up from the ground.
