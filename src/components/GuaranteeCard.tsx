import { Link } from "react-router-dom";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppLocale } from "@/hooks/useAppLocale";
import { GUARANTEE } from "@/lib/guarantee";

/** The coaching results guarantee plus the monthly spot limit. Used on /pricing, the homepage, /coaching-apply and /start. */
export function GuaranteeCard({ className = "", showCta = true }: { className?: string; showCta?: boolean }) {
  const { to } = useAppLocale();
  return (
    <section id="guarantee" className={`scroll-mt-24 px-4 ${className}`}>
      <div className="container mx-auto max-w-4xl rounded-2xl border-2 border-primary/60 bg-gradient-to-br from-primary/[0.14] to-primary/[0.03] p-6 sm:p-8">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
          <ShieldCheck className="h-4 w-4" aria-hidden />
          The Busy Strong guarantee
        </p>
        <h2 className="font-display mt-2 text-balance text-2xl text-foreground sm:text-3xl">{GUARANTEE.title}</h2>
        <p className="mt-3 text-pretty text-sm text-muted-foreground sm:text-base">{GUARANTEE.body}</p>
        <ul className="mt-5 space-y-2.5">
          {GUARANTEE.conditions.map((c) => (
            <li key={c} className="flex gap-3 text-sm text-foreground">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              {c}
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs font-semibold text-foreground">
          I take {GUARANTEE.newClientsPerMonth} new coaching clients a month, so every client gets my full attention.
        </p>
        {showCta ? (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="h-12 rounded-lg bg-primary px-6 text-base font-bold text-primary-foreground">
              <Link to={to("/coaching-apply?plan=coached-strong-90#apply")}>
                Apply for a coaching spot
                <ArrowRight className="icon-directional ms-1 h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-12 rounded-lg px-6 text-base font-semibold">
              <Link to={to("/quiz")}>Find your 22-minute plan (free)</Link>
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
