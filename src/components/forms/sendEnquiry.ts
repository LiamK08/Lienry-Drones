"use server";

import { headers } from "next/headers";
import { POST } from "@/app/api/enquiry/route";
import { enquirySchema } from "@/lib/enquiry-schema";
import { siteUrl } from "@/lib/site";

export type Posted = { status: "idle" | "sent" | "failed"; errors: Partial<Record<string, string>>; values: Record<string, string> };

const FIELDS = ["type", "name", "email", "phone", "organisation", "propertyType", "propertyCount", "location", "message", "updates", "company"] as const;

/**
 * The enquiry form's plain post, for a visitor whose browser runs no script (or has not run it yet): the same
 * checks as the form's own, then the enquiry route itself, so there is one way out whatever sent it. What was
 * typed comes back with the page when something needs another look.
 */
export async function sendEnquiry(_before: Posted | null, form: FormData): Promise<Posted> {
  const values: Record<string, string> = {};
  for (const f of FIELDS) {
    const v = form.get(f);
    if (typeof v === "string") values[f] = v;
  }
  const parsed = enquirySchema.safeParse({ ...values, updates: values.updates === "on" });
  if (!parsed.success) {
    const errors: Posted["errors"] = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    // A choice that is not one of the four, or a filled honeypot, is nothing a visitor can put right.
    return { status: errors.type || errors.company ? "failed" : "idle", errors, values };
  }
  const from = (await headers()).get("x-forwarded-for");
  const res = await POST(
    new Request(`${siteUrl}/api/enquiry`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(from ? { "x-forwarded-for": from } : null) },
      body: JSON.stringify(parsed.data),
    }),
  );
  return { status: res.ok ? "sent" : "failed", errors: {}, values };
}
