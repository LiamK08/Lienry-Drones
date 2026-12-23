// The cost calculator's words (src/components/sections/CostCalculator.tsx; the arithmetic is in
// src/lib/calculator.ts). It adds up the visitor's own figures only: no Lienry price, saving, ROI or
// comparison, and "price" never appears. Final in the design-pass foundation.

export const calculatorCopy = {
  fields: {
    type: { label: "Building type" },
    area: { label: "Facade area (m²)", labelSolar: "Panel area (m²)", error: "Enter the area as a whole number of square metres, from 1 to 1,000,000." },
    spend: { label: "Outsourced cleaning per year (AUD)", prefix: "$", error: "Enter what you pay each year in whole dollars, from 1 to 10,000,000." },
    rise: { label: "Yearly increase (%)", slider: "Yearly increase, on a slider", help: "Your own estimate. Drag it and watch the later years.", defaultValue: "0", error: "Enter a percentage from 0 to 20." },
  },
  outputs: { five: "Over 5 years", ten: "Over 10 years", perArea: "Per m² each year", underOne: "Under $1" },
  /** What a result still needs, shown in its place until it can be worked out (the empty state). */
  needs: { spend: "Needs your yearly spend", rise: "Needs a yearly increase from 0 to 20%", area: "Needs your facade area", areaSolar: "Needs your panel area", both: "Needs your spend and area" },
  /** The chart: the line under its heading, the figure over the year being read, and its name for a screen reader. */
  chart: {
    ask: "Enter your yearly spend to fill the years.",
    level: "The same spend, year after year.",
    rising: "Each year {rise}% more than the year before.",
    year: "Year {year}",
    label: "Read one year",
    noScript: "The sum needs JavaScript to run. Your figures would never leave this page.",
  },
  status: { five: "Over 5 years, {five}.", ten: "Over 10 years, {ten}.", perArea: "{perArea} per square metre each year." },
  note: "Uses only the figures you enter, rounded to whole dollars. Not a Lienry quote or estimate.",
  /** The follow-on link under the results, by building type ("" before one is chosen). */
  routes: {
    "": { label: "Register interest", href: "/register-interest" },
    House: { label: "Register interest", href: "/register-interest?type=homeowner" },
    Apartment: { label: "Register interest", href: "/register-interest?type=homeowner" },
    "Rental property": { label: "I own rentals", href: "/register-interest?type=landlord" },
    "Apartment building": { label: "Book a pilot conversation", href: "/register-interest?type=commercial" },
    "Commercial building": { label: "Book a pilot conversation", href: "/register-interest?type=commercial" },
    "Solar farm": { label: "Register interest", href: "/register-interest" },
    Other: { label: "Register interest", href: "/register-interest" },
  },
  /** How each result is worked out (also quoted by the ten-year note), and one line beside the follow-on pill. */
  listing: {
    results: {
      five: "Five years of what you pay now, rising by your yearly increase.",
      ten: "The same sum, carried on to ten years.",
      perArea: "One year of your spend, spread over your facade area.",
      perAreaSolar: "One year of your spend, spread over your panel area.",
    },
    route: "Lienry is pre-launch. Tell us about your property and we reply ourselves.",
  },
} as const;
