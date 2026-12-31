import { NextResponse } from "next/server";
import { MOST_BYTES, fromOurSite, takeEnquiry, tooMany } from "@/lib/enquiry-server";

// The enquiry's way in for a page with script: JSON, from our own pages. src/lib/enquiry-server.ts checks what
// arrived and passes it on, here and for the plain post (sendEnquiry).

/** Seconds. An enquiry takes a few: our script saves it, writes to the calendar and sends the emails first. */
export const maxDuration = 30;

const refuse = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

/** The body, taken in piece by piece and given up on (null) as soon as it is over the most an enquiry may weigh. */
async function read(req: Request): Promise<Uint8Array | null> {
  if (Number(req.headers.get("content-length")) > MOST_BYTES) return null;
  const pieces: Uint8Array[] = [];
  const reader = req.body?.getReader();
  let size = 0;
  for (;;) {
    const piece = await reader?.read();
    if (!piece || piece.done) return Buffer.concat(pieces);
    size += piece.value.byteLength;
    if (size > MOST_BYTES) {
      reader?.cancel().catch(() => {});
      return null;
    }
    pieces.push(piece.value);
  }
}

export async function POST(req: Request) {
  if (!/^application\/json\s*(;|$)/i.test(req.headers.get("content-type") ?? "")) return refuse(415, "Send JSON");
  if (!fromOurSite(req.headers)) return refuse(403, "Not allowed");
  if (tooMany(req.headers)) return refuse(429, "Too many requests");
  const bytes = await read(req);
  if (!bytes) return refuse(413, "Too large");
  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return refuse(400, "Invalid JSON");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return refuse(400, "Invalid JSON");
  const { status, booked, error, issues } = await takeEnquiry(body);
  return NextResponse.json({ ok: status === 200, booked, error, issues }, { status });
}
