import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { CheckCircle2, Loader2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { trackLead } from "@/lib/metaPixel";
import { CALENDLY_FREE_CALL_URL } from "@/lib/pricing";

/**
 * Free first step on every blog article: the reader leaves an email and gets the
 * Busy Strong 7-Day Starter PDF (same /api/handbook-lead flow as the homepage),
 * so visitors who are not ready to buy stay reachable.
 */
export function BlogLeadMagnet({ source }: { source: string }) {
  const { t } = useTranslation("blog");
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: t("leadMagnet.nameRequired"), variant: "destructive" });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast({ title: t("leadMagnet.invalidEmail"), variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const r = await fetch("/api/handbook-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), handbooks: ["busy-strong-7day"] }),
      });
      const ct = r.headers.get("content-type") ?? "";
      const data = ct.includes("application/json")
        ? ((await r.json()) as { ok?: boolean; error?: string })
        : { ok: false };
      if (!r.ok || !data.ok) throw new Error(data.error || t("leadMagnet.errorFallback"));
      trackLead(`Blog 7-Day Starter (${source})`);
      setSent(true);
    } catch (err) {
      toast({
        title: t("leadMagnet.errorTitle"),
        description: err instanceof Error ? err.message : t("leadMagnet.errorFallback"),
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="free-starter" className="scroll-mt-24 px-6 pb-12">
      <div className="container mx-auto max-w-3xl rounded-2xl border-2 border-primary/40 bg-primary/5 p-6 sm:p-8">
        {sent ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" aria-hidden />
            <h2 className="font-display mt-4 text-2xl text-foreground">{t("leadMagnet.successTitle")}</h2>
            <p className="mt-3 text-sm text-muted-foreground">{t("leadMagnet.successBody")}</p>
            <p className="mt-6 text-sm font-semibold text-foreground">{t("leadMagnet.successCallPrompt")}</p>
            <Button asChild variant="outline" className="mt-3 h-11 rounded-lg px-6 font-semibold">
              <a href={CALENDLY_FREE_CALL_URL} target="_blank" rel="noopener noreferrer">
                {t("leadMagnet.successCallCta")}
              </a>
            </Button>
          </div>
        ) : (
          <>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
              <Zap className="h-4 w-4" aria-hidden />
              {t("leadMagnet.eyebrow")}
            </p>
            <h2 className="font-display mt-2 text-2xl text-foreground sm:text-3xl">{t("leadMagnet.title")}</h2>
            <p className="mt-3 text-sm text-muted-foreground">{t("leadMagnet.body")}</p>
            <form onSubmit={onSubmit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <div className="space-y-2">
                <Label htmlFor="blog-lead-name">{t("leadMagnet.name")}</Label>
                <Input
                  id="blog-lead-name"
                  autoComplete="given-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("leadMagnet.namePlaceholder")}
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="blog-lead-email">{t("leadMagnet.email")}</Label>
                <Input
                  id="blog-lead-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  disabled={submitting}
                />
              </div>
              <Button
                type="submit"
                disabled={submitting}
                className="h-10 rounded-lg bg-primary px-6 font-bold text-primary-foreground"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : t("leadMagnet.submit")}
              </Button>
            </form>
            <p className="mt-3 text-xs text-muted-foreground">{t("leadMagnet.privacy")}</p>
          </>
        )}
      </div>
    </section>
  );
}
