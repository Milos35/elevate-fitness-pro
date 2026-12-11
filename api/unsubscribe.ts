import type { VercelRequest, VercelResponse } from "@vercel/node";
import { verifyUnsubscribeToken } from "./_lib/emailSequence.js";

/** One-click unsubscribe from the follow-up emails (link in every sequence email). */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const email = String(req.query.e ?? "").trim().toLowerCase();
  const token = String(req.query.t ?? "");
  const page = (msg: string) =>
    `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Busy Strong 90</title></head><body style="font-family:system-ui,sans-serif;max-width:480px;margin:80px auto;padding:0 16px;text-align:center;color:#111;"><h1 style="font-size:22px;">${msg}</h1><p><a href="https://busystrong90.com">busystrong90.com</a></p></body></html>`;

  if (!email || !verifyUnsubscribeToken(email, token)) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(400).send(page("This unsubscribe link is not valid."));
  }

  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (url && key) {
    const r = await fetch(`${url}/rest/v1/handbook_leads?email=eq.${encodeURIComponent(email)}`, {
      method: "PATCH",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ source: "unsubscribed" }),
    });
    if (!r.ok) console.error("[unsubscribe] update failed", r.status);
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  return res.status(200).send(page("You're unsubscribed. You won't get these emails again."));
}
