// /demo copy: the page behind the header's one button. Conventions shared with every content module.

export const demoPage = {
  headline: "See how we would clean your property",
  emphasis: "clean your property",
  lead: "A free 20 minute call for home owners, landlords and apartment blocks. We look at your property, show you the clean on screen and tell you what it would take.",
  ticks: ["You talk to one of our founders", "Video or phone, whichever you like", "No preparation, and no obligation"],
  scene: "A drawing of a street: our trailer is parked between a house and an apartment block, and the drone washes the block’s windows on a hose that runs up from the trailer.",
  caption: "We bring the drone, the hose and the pump on one trailer. Nothing is installed at your property.",
  pick: { title: "Pick a time", note: "Free, 20 minutes. You choose video or phone." },
  // What each part of the call covers, on one line that fills as the cards arrive (DemoMinutes).
  minutes: {
    headline: "What happens in 20 minutes",
    emphasis: "in 20 minutes",
    marks: ["0 min", "5 min", "15 min", "20 min"],
    property: { title: "Your property", line: "Tell us what you own, how many floors it has and what needs a clean. A photo helps, but you do not need one." },
    clean: { title: "The clean, on screen", line: "We show you our software over an example property: the scan, the plan and the drone’s route." },
    next: {
      title: "Your next step",
      steps: ["What we could clean, and what we could not yet.", "What we would need from you on the day.", "When we could come to you."],
    },
  },
  faq: { headline: "Questions before you book", emphasis: "before you book" },
  close: {
    headline: "Twenty minutes, and you will know what a clean takes",
    action: { label: "Pick a time", href: "#pick" },
    secondary: { label: "Send a message", href: "/register-interest" },
  },
};
