import "server-only";
import { isIP } from "node:net";
import { booking } from "@/content/home";
import { BOOKING_ZONE, dayIn, isOpenDay, longDay, slotInstant, sydneyToday } from "@/lib/booking";
import { enquirySchema } from "@/lib/enquiry-schema";
import { siteUrl } from "@/lib/site";

// What the enquiry's two ways in share: the route (/api/enquiry, for a page with script) and the server action
// (sendEnquiry, for a plain post). Each asks whether one of our own pages sent it (fromOurSite) and whether this
// visitor has sent many (tooMany), then hands over what arrived (takeEnquiry), which checks it, writes it as plain
// text and passes it to ENQUIRY_WEBHOOK_URL. Nothing a visitor typed is ever logged.

type Sent = Pick<Headers, "get">;

/** The most an enquiry may weigh, in bytes. next.config.ts holds the plain post to the same. */
export const MOST_BYTES = 20 * 1024;

const OUR_HOSTS = new Set([new URL(siteUrl).host, "www.lienrydrones.com", "lienrydrones.com"]);
const THIS_COMPUTER = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

/**
 * Whether one of our own pages sent this: the page is on the very host it was sent to, and that host is ours.
 * Vercel hands a project only the addresses that are its own, so a vercel.app host here is one of our previews.
 */
export function fromOurSite(sent: Sent): boolean {
  const host = sent.get("host") ?? "";
  const page = sent.get("origin");
  if (process.env.NODE_ENV === "development" || THIS_COMPUTER.test(host)) return page === `http://${host}` || page === `https://${host}`;
  return page === `https://${host}` && (OUR_HOSTS.has(host) || host.endsWith(".vercel.app"));
}

const WINDOW = 10 * 60_000;
const MOST_SENT = 8;
const MOST_KEPT = 5_000;

type Hit = { count: number; until: number };
// One list for both ways in, which the build may keep in separate files.
const shared = globalThis as typeof globalThis & { enquiryHits?: Map<string, Hit> };

/** Who is asking: an address, or the first half of an IPv6 one, since one connection has all of the other half. */
function visitor(sent: Sent): string {
  const address = (sent.get("x-forwarded-for") ?? "").split(",")[0].split("%")[0].trim().replace(/^::ffff:(?=\d+\.)/i, "");
  if (isIP(address) !== 6) return isIP(address) ? address : "unknown";
  const [start, end] = address.split("::").map((part) => part.split(":").filter(Boolean));
  const groups = end ? [...start, ...Array<string>(8 - start.length - end.length).fill("0"), ...end] : start;
  return groups.slice(0, 4).join(":").toLowerCase();
}

/** Whether this visitor has sent more than eight in ten minutes. */
export function tooMany(sent: Sent): boolean {
  const hits = (shared.enquiryHits ??= new Map());
  const now = Date.now();
  // They stand in the order they began, so those that are over come first. The list never grows past its room.
  for (const [who, hit] of hits) {
    if (hit.until > now && hits.size < MOST_KEPT) break;
    hits.delete(who);
  }
  const who = visitor(sent);
  const hit = hits.get(who) ?? { count: 0, until: now + WINDOW };
  hits.set(who, hit);
  return ++hit.count > MOST_SENT;
}

const LINE_BREAK = /\r\n|[\n\r\v\f\u0085\u2028\u2029]/g;
// Control characters, the hidden marks that reorder or pad text, and halves of a character. The two joiners that
// emoji and some scripts are written with stay.
const UNSEEN = /(?![\n\u200c\u200d])[\p{Cc}\p{Cf}\p{Cs}]/gu;

/** What was typed, without its control characters. Only the message keeps its lines. */
const tidy = (typed: string, lines: boolean) => typed.replace(LINE_BREAK, lines ? "\n" : " ").replace(/\t/g, " ").replace(UNSEEN, "");

const TWINS: Record<string, string> = { "<": "‹", ">": "›", '"': "”", "'": "’" };

/**
 * A visitor's words as plain text, wherever they are put next (an email, a page, a spreadsheet): the marks that code
 * is written with become the typographer's marks that look like them, an & that starts a character's code (with its
 * semicolon or without) gets a space after it, and a mark that starts a formula gets an apostrophe before it, at the
 * start and after a line break, comma or semicolon, where a new cell can start.
 */
function plain(words: string): string {
  return words
    .replace(/[<>"']/g, (mark) => TWINS[mark])
    .replace(/&(?=#|\w+;|lt|gt|quot|amp|LT|GT|QUOT|AMP|nbsp|shy)/g, "& ")
    .replace(/(?:^|[\n,;])[\s\u200c\u200d]*(?=[=+\-@＝＋－＠])/g, "$&’");
}

type Issue = { path: PropertyKey[]; message: string };
/** `sent` is true only once the webhook has taken it. */
export type Answer = { status: number; sent: boolean; error?: string; issues?: Issue[] };

const refused = (issues: Issue[]): Answer => ({ status: 422, sent: false, error: "Validation failed", issues });

/** Checks an enquiry, whichever way it came in, and passes it on. */
export async function takeEnquiry(input: object): Promise<Answer> {
  const typed = Object.fromEntries(Object.entries(input).map(([field, value]) => [field, typeof value === "string" ? tidy(value, field === "message") : value]));
  // Honeypot filled: nothing is passed on.
  if (typed.company) return { status: 200, sent: false };
  const parsed = enquirySchema.strict().safeParse(typed);
  if (!parsed.success) return refused(parsed.error.issues.map(({ path, message }) => ({ path, message })));

  // A requested call: the day must be open (a weekday from tomorrow to the card's last day, in Sydney)
  // and the time one the card offers. The reply then has the readable time and the instant to confirm.
  const { preferredDate: day, preferredSlot: slot, source: from } = parsed.data;
  let call: { preferredTime: string; preferredStart: string; bookingZone: string } | null = null;
  if (day && slot) {
    const start = (booking.times as readonly string[]).includes(slot) ? slotInstant(day, slot) : null;
    if (!start || dayIn(start, BOOKING_ZONE) !== day || !isOpenDay(day, sydneyToday(), booking.daysAhead)) return refused([{ path: ["preferredDate"], message: booking.closed }]);
    call = { preferredTime: `${longDay(day)}, ${slot} Sydney time`, preferredStart: start.toISOString(), bookingZone: BOOKING_ZONE };
  }

  // The email address keeps its own characters: the schema lets through only those an address is made of.
  const given = Object.entries({ ...parsed.data, company: undefined }).map(([field, value]) => [field, typeof value === "string" && field !== "email" ? plain(value) : value]);
  const source = from === "fit-check" ? `${siteUrl}/#fit-check` : from === "booking" ? `${siteUrl}/#faq` : `${siteUrl}/register-interest`;
  return deliver({ ...Object.fromEntries(given), ...call, receivedAt: new Date().toISOString(), source });
}

/** Where enquiries go, if it is an https address. */
function webhook(): URL | null {
  const address = process.env.ENQUIRY_WEBHOOK_URL;
  if (!address) return null;
  const url = URL.canParse(address) ? new URL(address) : null;
  if (url?.protocol === "https:") return url;
  console.error("Enquiry webhook: ENQUIRY_WEBHOOK_URL has to be an https address.");
  return null;
}

/** Where a Google Apps Script points its caller once it has run. Nothing is sent there or read from there. */
const SCRIPT_RAN = "https://script.googleusercontent.com/";

/** Passes an enquiry on, or says it could not, so nobody is told an enquiry was delivered when it was not. */
async function deliver(enquiry: object): Promise<Answer> {
  const to = webhook();
  if (!to) return { status: 503, sent: false, error: "Registration is temporarily unavailable. Please try again later." };
  let why = "could not be reached";
  try {
    // It goes to that address and no other, so any other answer that points elsewhere is a failure.
    const res = await fetch(to, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(enquiry),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
    res.body?.cancel().catch(() => {});
    if (res.ok || (res.status === 302 && res.headers.get("location")?.startsWith(SCRIPT_RAN))) return { status: 200, sent: true };
    why = `answered ${res.status}`;
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") why = "did not answer within 10 seconds";
  }
  // The reason only: an error's own text can hold the address, and the enquiry is the visitor's.
  console.error(`Enquiry webhook ${why}.`);
  return { status: 502, sent: false, error: "Delivery failed" };
}
