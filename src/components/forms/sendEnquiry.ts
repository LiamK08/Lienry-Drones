"use server";

import { headers } from "next/headers";
import { fromOurSite, takeEnquiry, tooMany } from "@/lib/enquiry-server";

export type Posted = { status: "idle" | "sent" | "failed"; errors: Partial<Record<string, string>>; values: Record<string, string> };

const FIELDS = ["type", "name", "email", "phone", "organisation", "propertyType", "propertyCount", "location", "message", "updates", "company"] as const;

/**
 * The enquiry form's plain post, for a visitor whose browser runs no script (or has not run it yet): the same
 * checks as the form's own and the same way out as the enquiry route (src/lib/enquiry-server.ts), whatever sent it.
 * What was typed comes back with the page when something needs another look.
 */
export async function sendEnquiry(_before: Posted | null, form: FormData): Promise<Posted> {
  const values: Record<string, string> = {};
  const failed: Posted = { status: "failed", errors: {}, values };
  if (!(form instanceof FormData)) return failed;
  for (const f of FIELDS) {
    const v = form.get(f);
    if (typeof v === "string") values[f] = v;
  }
  const sent = await headers();
  if (!fromOurSite(sent) || tooMany(sent)) return failed;

  // The framework's own hidden fields travel with the form's. The form never sends a field twice.
  const fields = [...form].filter(([field]) => !field.startsWith("$ACTION_"));
  const given = Object.fromEntries(fields);
  if (Object.keys(given).length !== fields.length) return failed;
  const answer = await takeEnquiry({ ...given, updates: given.updates === "on" });
  if (answer.sent) return { status: "sent", errors: {}, values };
  if (!answer.issues) return failed;

  const errors: Posted["errors"] = {};
  for (const { path, message } of answer.issues) {
    // A choice that is not one of the four, or a field that is not the form's, is nothing a visitor can put right.
    if (!path.length || path[0] === "type") return failed;
    errors[String(path[0])] ??= message;
  }
  return { status: "idle", errors, values };
}
