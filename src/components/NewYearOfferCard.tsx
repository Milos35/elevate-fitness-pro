import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, PhoneCall, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppLocale } from "@/hooks/useAppLocale";
import { CALENDLY_FREE_CALL_URL } from "@/lib/pricing";
import { NEW_YEAR_PROMO, isNewYearPromoActive } from "@/lib/promo";

/** New Year offer card; renders nothing after the offer ends. */
export function NewYearOfferCard({ className = "" }: { className?: string }) {
  const { t } = useTranslation("common");
  const { to } = useAppLocale();
  if (!isNewYearPromoActive()) return null;

  return (
    <section id="new-year-offer" className={`scroll-mt-24 px-4 ${className}`}>
      <div className="container mx-auto max-w-4xl rounded-2xl border-2 border-primary/50 bg-primary/10 p-6 sm:p-8">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
          <Sparkles className="h-4 w-4" aria-hidden />
          {t("newYearOffer.eyebrow")}
        </p>
        <h2 className="font-display mt-2 text-2xl text-foreground sm:text-3xl">
          {t("newYearOffer.title", { percent: NEW_YEAR_PROMO.discountPercent })}
        </h2>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          {t("newYearOffer.body", { spots: NEW_YEAR_PROMO.spots })}
        </p>
        <p className="mt-2 text-xs font-semibold text-foreground">{t("newYearOffer.deadline")}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild className="h-12 rounded-lg bg-primary px-6 text-base font-bold text-primary-foreground">
            <Link to={to(NEW_YEAR_PROMO.applyPath)}>
              {t("newYearOffer.cta")}
              <ArrowRight className="icon-directional ms-1 h-4 w-4" aria-hidden />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-12 rounded-lg px-6 text-base font-semibold">
            <a href={CALENDLY_FREE_CALL_URL} target="_blank" rel="noopener noreferrer">
              <PhoneCall className="me-2 h-4 w-4" aria-hidden />
              {t("newYearOffer.call")}
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
