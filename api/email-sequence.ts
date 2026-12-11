import type { VercelRequest, VercelResponse } from "@vercel/node";
import { renderSequenceEmail, sequenceEmails, unsubscribeUrl } from "./_lib/emailSequence.js";

/**
 * Daily cron (vercel.json): sends the follow-up email due today to each person who
 * downloaded a free PDF. Day N = whole days since their first sign-up in the window.
 * People who unsubscribed (source = 'unsubscribed') are skipped.
 */

const DEFAULT_FROM = "Coach Milos <info@ptmilosilic.com>";
const DAY_MS = 86_400_000;
const WINDOW_DAYS = 12;

type LeadRow = { email: string; name: string; created_at: string; source: string };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (cronSecret && req.headers.authorization !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!url || !key || !resendKey) {
    return res.status(503).json({ error: "Supabase or Resend not configured" });
  }
  const from = process.env.COACHING_FROM_EMAIL?.trim() || DEFAULT_FROM;
  const now = new Date();
  const since = new Date(now.getTime() - WINDOW_DAYS * DAY_MS).toISOString();

  const r = await fetch(
    `${url}/rest/v1/handbook_leads?select=email,name,created_at,source&created_at=gte.${encodeURIComponent(since)}&order=created_at.asc`,
    { headers: { apikey: key, Authorization: `Bearer ${key}` } },
  );
  if (!r.ok) {
    return res.status(502).json({ error: `Supabase ${r.status}` });
  }
  const rows = (await r.json()) as LeadRow[];

  // First sign-up per email; skip anyone who unsubscribed.
  const byEmail = new Map<string, { name: string; first: number; unsubscribed: boolean }>();
  for (const row of rows) {
    const email = row.email.trim().toLowerCase();
    const t = new Date(row.created_at).getTime();
    const cur = byEmail.get(email);
    if (!cur) byEmail.set(email, { name: row.name, first: t, unsubscribed: row.source === "unsubscribed" });
    else {
      if (t < cur.first) cur.first = t;
      if (row.source === "unsubscribed") cur.unsubscribed = true;
    }
  }

  const mails = sequenceEmails(now);
  let sent = 0;
  const errors: string[] = [];
  for (const [email, lead] of byEmail) {
    if (lead.unsubscribed) continue;
    const day = Math.floor((now.getTime() - lead.first) / DAY_MS);
    const mail = mails.find((m) => m.day === day);
    if (!mail) continue;
    const { html, text } = renderSequenceEmail(mail, lead.name, email);
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [email],
        reply_to: "info@ptmilosilic.com",
        subject: mail.subject,
        html,
        text,
        headers: { "List-Unsubscribe": `<${unsubscribeUrl(email)}>` },
      }),
    });
    if (resp.ok) sent++;
    else errors.push(`${resp.status}`);
    await new Promise((ok) => setTimeout(ok, 600)); // stay under Resend's rate limit
  }

  console.log(`[email-sequence] leads=${byEmail.size} sent=${sent} errors=${errors.length}`);
  return res.status(200).json({ ok: true, leads: byEmail.size, sent, errors: errors.length });
}
