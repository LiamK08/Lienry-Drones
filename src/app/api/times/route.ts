import { NextResponse } from "next/server";
import { takenTimes } from "@/lib/enquiry-server";

// Which of the booking card's times are taken, read from our own calendar (integrations/google). It says only that a
// time is taken, never what with. `live` is false where no calendar answers: a time is then asked for, not booked.

export const dynamic = "force-dynamic";
export const maxDuration = 20;

export async function GET() {
  const taken = await takenTimes();
  // The host's own network holds the answer for a minute, so many visitors make one question of the calendar.
  return NextResponse.json({ live: !!taken, taken: taken ?? [] }, { headers: { "cache-control": taken ? "public, max-age=0, s-maxage=60, stale-while-revalidate=120" : "public, max-age=0, s-maxage=20" } });
}
