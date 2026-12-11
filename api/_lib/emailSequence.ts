import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Follow-up emails for people who downloaded a free PDF (handbook_leads).
 * Sent once each by the daily cron (api/email-sequence.ts) on these days after sign-up.
 */

const SITE = "https://busystrong90.com";
const CALL_URL = "https://calendly.com/ptmilosilic/quick-consultation-";
const PRICING_URL = `${SITE}/pricing`;
const APPLY_URL = `${SITE}/coaching-apply?plan=coached-strong-90#apply`;
const NEW_YEAR_APPLY_URL = `${SITE}/coaching-apply?plan=coached-strong-90&offer=newyear#apply`;
/** Must match src/lib/promo.ts */
export const NEW_YEAR_ENDS_AT = "2027-01-07T23:59:59+04:00";

export function isNewYearActive(now: Date): boolean {
  return now.getTime() <= new Date(NEW_YEAR_ENDS_AT).getTime();
}

export type SequenceEmail = { day: number; subject: string; paragraphs: string[]; button?: { label: string; url: string } };

export function sequenceEmails(now: Date): SequenceEmail[] {
  const newYear = isNewYearActive(now);
  return [
    {
      day: 1,
      subject: "Your first workout this week (22 minutes)",
      paragraphs: [
        "Hi {{name}},",
        "Milos here. You recently downloaded one of my free guides. Thank you.",
        "Most people read a guide, nod, and never start. So here is the only thing I want from you this week: pick 3 days, put 22 minutes in your calendar for each, and treat them like meetings you can't move.",
        "Start lighter than your ego wants. The first week is about showing up, not about how hard it feels. Squat, hinge, push, pull and carry. That's the whole body.",
        "Reply to this email and tell me which 3 days you picked. I read every reply.",
        "Milos",
      ],
    },
    {
      day: 3,
      subject: "The only food rule I give busy parents",
      paragraphs: [
        "Hi {{name}},",
        "My clients don't count calories. They follow one rule: protein in every meal.",
        "Build the plate around a protein (eggs, Greek yogurt, chicken, fish, lentils), add vegetables, then add carbs to taste. It keeps you full, supports the muscle you're training for, and makes the rest of the day easier.",
        "Breakfast is where most people miss it. Here are 10 options that take 5 minutes or less:",
        "Milos",
      ],
      button: { label: "10 high protein breakfasts", url: `${SITE}/blog/high-protein-breakfast-ideas` },
    },
    {
      day: 5,
      subject: "110 kg to 78 kg, at almost 50",
      paragraphs: [
        "Hi {{name}},",
        "One of my clients came to me at 110 kg, close to 50 years old, with a full-time job and a family.",
        "A year later he was 78 kg. He didn't train like an athlete. He did three short workouts a week, put protein in every meal, and checked in with me every week. Even in the weeks when work was crazy.",
        "That's the whole secret: a plan small enough to survive a busy week, and someone who notices when you start to slip.",
        "Milos",
      ],
    },
    {
      day: 7,
      subject: "Why most people quit in week 3",
      paragraphs: [
        "Hi {{name}},",
        "Week 1 is motivation. Week 2 is still fine. Week 3 is when a work trip, a sick kid or a bad night of sleep happens, and the plan quietly disappears.",
        "It's not a willpower problem. It's that nobody is checking in. That's exactly what my coaching fixes: a plan built around your real week, and a weekly check-in with me so you don't drift.",
        "If you're not sure whether coaching is right for you, let's just talk. 15 minutes, free, no pressure.",
        "Milos",
      ],
      button: { label: "Book a free 15-min call", url: CALL_URL },
    },
    newYear
      ? {
          day: 10,
          subject: "New Year offer: 20% off your first month (10 spots)",
          paragraphs: [
            "Hi {{name}},",
            "Most people wait for January 1st and then start too big. I'd rather you start with a plan.",
            "For the January start I'm taking only 10 new coaching clients, and they get 20% off their first month of Coached Strong 90: 3 short workouts a week, protein in every meal, no calorie counting, and a weekly check-in with me, in Dubai or online.",
            "The offer ends on 7 January 2027. Apply below and I'll confirm your spot personally. Prefer to talk first? Book a free call: " + CALL_URL,
            "Milos",
          ],
          button: { label: "Claim my New Year spot", url: NEW_YEAR_APPLY_URL },
        }
      : {
          day: 10,
          subject: "Ready to do this properly?",
          paragraphs: [
            "Hi {{name}},",
            "If the free guide helped, here are the two ways to go further with me.",
            "Busy Strong 90: the full 90-day program in the app, 3 workouts a week of about 22 minutes. Or Coached Strong 90: the same system with a weekly check-in with me, in Dubai or online.",
            "Not sure which one fits? Book a free 15-minute call: " + CALL_URL,
            "Milos",
          ],
          button: { label: "See the options", url: PRICING_URL },
        },
  ];
}

export { APPLY_URL };

function secret(): string {
  return (process.env.EMAIL_UNSUBSCRIBE_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
}

export function unsubscribeToken(email: string): string {
  return createHmac("sha256", secret()).update(email.trim().toLowerCase()).digest("hex").slice(0, 32);
}

export function verifyUnsubscribeToken(email: string, token: string): boolean {
  if (!secret() || !token) return false;
  const a = Buffer.from(unsubscribeToken(email));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function unsubscribeUrl(email: string): string {
  const e = email.trim().toLowerCase();
  return `${SITE}/api/unsubscribe?e=${encodeURIComponent(e)}&t=${unsubscribeToken(e)}`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderSequenceEmail(mail: SequenceEmail, name: string, email: string): { html: string; text: string } {
  const first = (name.trim().split(/\s+/)[0] || "there").slice(0, 60);
  const paras = mail.paragraphs.map((p) => p.replace("{{name}}", first));
  const unsub = unsubscribeUrl(email);
  const button = mail.button
    ? `<p style="margin:24px 0;"><a href="${mail.button.url}" style="background:#3cbfae;color:#0b0b0b;padding:12px 20px;border-radius:8px;font-weight:700;text-decoration:none;display:inline-block;">${escapeHtml(mail.button.label)}</a></p>`
    : "";
  const html = `<!DOCTYPE html><html><body style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#111;max-width:560px;margin:0 auto;padding:16px;">
${paras
  .map((p, i) => {
    const htmlP = `<p>${escapeHtml(p).replace(/(https:\/\/[^\s]+)/g, '<a href="$1">$1</a>')}</p>`;
    return i === paras.length - 2 && button ? htmlP + button : htmlP;
  })
  .join("\n")}
<hr style="border:none;border-top:1px solid #e5e5e5;margin:28px 0 12px;"/>
<p style="font-size:12px;color:#777;">Coach Milos Ilic · Busy Strong 90 · Dubai, UAE<br/>You're getting this because you downloaded a free guide on busystrong90.com. <a href="${unsub}" style="color:#777;">Unsubscribe</a></p>
</body></html>`;
  const text =
    paras.join("\n\n") +
    (mail.button ? `\n\n${mail.button.label}: ${mail.button.url}` : "") +
    `\n\n--\nCoach Milos Ilic · Busy Strong 90 · Dubai, UAE\nUnsubscribe: ${unsub}`;
  return { html, text };
}
