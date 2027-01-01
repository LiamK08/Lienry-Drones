// /privacy copy. Moved verbatim from pages.ts (privacyPage) by the design-pass foundation;
// the /privacy page package owns this module. Conventions: `emphasis` is the trailing phrase of its
// `headline`, images are ImageRef-compatible `{ id, alt, position }` with manifest still ids, and links
// are Action-compatible `{ label, href }`.

export type PrivacySection = {
  title: string;
  /** The opening paragraph; the lead-in line when a list follows. */
  body: string;
  /** Optional items under the lead-in, rendered as a lettered list: a, b, c. */
  list?: readonly string[];
  /** Optional paragraph after the list. */
  close?: string;
  /** Optional link: where `label` appears in the section's text (its first place in that line), it links to `href`. */
  link?: { label: string; href: string };
};

export const privacyPage: {
  headline: string;
  updated: string;
  /** "In short" beside the policy: four plain lines, each restating a section below and nothing more. */
  summary: readonly string[];
  sections: readonly PrivacySection[];
} = {
  headline: "Privacy policy",
  updated: "December 2026",
  summary: [
    "We collect the details you give us when you send a message, book a demo or send us your fit check.",
    "We use them to reply to you and to keep you informed about our service.",
    "We do not sell your details or share them with advertisers, and the site sets no advertising cookies.",
    "You can ask us what we hold about you, and ask us to correct or delete it.",
  ],
  sections: [
    {
      title: "Who we are",
      body: "Lienry Drones is a pre-launch company based in Sydney. This policy explains what we collect through this website and how we use it.",
    },
    {
      title: "What we collect",
      body: "When you send a message, book a demo or send us your fit check result, we collect the details you give us:",
      list: [
        "your name;",
        "your email address;",
        "your phone number, if you provide it;",
        "your organisation, if you provide it;",
        "the type of property you are asking about, its location and how many there are;",
        "your message;",
        "for a demo, the time you pick, your time zone and whether it is by video or phone;",
        "for the fit check, your answers and your score; and",
        "which kind of enquiry you selected.",
      ],
    },
    {
      title: "How we use it",
      body: "We use your details to reply to your enquiry, to keep you informed about our service, and to understand which kinds of properties people are asking about. We do not sell your details and we do not share them with advertisers.",
    },
    {
      title: "Where it is stored",
      body: "Messages and bookings are kept in our own Google account: a private list, our email and our calendar. If you book a demo, we send a calendar invitation to your email address. We keep your details only as long as we need them to reply to you and to do the work.",
    },
    {
      title: "Cookies and analytics",
      body: "This site does not set advertising cookies. If we add privacy-respecting analytics we will update this policy.",
    },
    {
      title: "Your rights",
      body: "In line with the Australian Privacy Principles, you can ask us:",
      list: ["what we hold about you;", "to correct it; or", "to delete it."],
      close: "Contact us through the form on our contact page.",
      // Check 24: a link to /register-interest reads exactly "Send a message".
      link: { label: "Send a message", href: "/register-interest" },
    },
  ],
};
