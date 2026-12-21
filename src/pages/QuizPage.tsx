import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, PhoneCall, ShieldCheck } from "lucide-react";
import { PageMeta } from "@/components/seo/PageMeta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAppLocale } from "@/hooks/useAppLocale";
import { trackLead } from "@/lib/metaPixel";
import { CALENDLY_FREE_CALL_URL } from "@/lib/pricing";
import { GUARANTEE } from "@/lib/guarantee";

type Option = { id: string; label: string };
type Question = { id: "place" | "history" | "goal" | "age" | "obstacle"; title: string; options: Option[] };

const QUESTIONS: Question[] = [
  {
    id: "place",
    title: "Where can you train?",
    options: [
      { id: "home", label: "At home, little or no equipment" },
      { id: "dumbbells", label: "At home, I have dumbbells" },
      { id: "gym", label: "In a gym" },
    ],
  },
  {
    id: "history",
    title: "When did you last train regularly?",
    options: [
      { id: "now", label: "I train now" },
      { id: "recent", label: "Less than a year ago" },
      { id: "long", label: "More than a year ago" },
    ],
  },
  {
    id: "goal",
    title: "What do you want most?",
    options: [
      { id: "fat", label: "Lose fat" },
      { id: "muscle", label: "Build muscle and strength" },
      { id: "energy", label: "More energy for work and family" },
    ],
  },
  {
    id: "age",
    title: "How old are you?",
    options: [
      { id: "u35", label: "Under 35" },
      { id: "35-49", label: "35 to 49" },
      { id: "50", label: "50 or more" },
    ],
  },
  {
    id: "obstacle",
    title: "What usually stops you?",
    options: [
      { id: "time", label: "No time" },
      { id: "consistency", label: "I start, then I stop" },
      { id: "plan", label: "I don't know what to do" },
      { id: "food", label: "Food and evening snacking" },
    ],
  },
];

type Answers = Partial<Record<Question["id"], string>>;

const PLACE_NAME: Record<string, string> = { home: "Home", dumbbells: "Dumbbell", gym: "Gym" };

const GOAL_TIP: Record<string, string> = {
  fat: "Start every meal with protein: one or two palms on the plate, then vegetables, then the carbs you enjoy. No calorie counting.",
  muscle: "Do the same main lifts each week and make them a little harder: one more rep or a slightly heavier weight. Write your numbers down.",
  energy: "Protect a regular bedtime and walk 20 minutes after dinner. It helps your recovery and your energy without taking from your strength training.",
};

const OBSTACLE_TIP: Record<string, string> = {
  time: "Book your 3 sessions in your calendar like meetings. 22 minutes is short enough to fit before work or after the kids are in bed.",
  consistency: "Aim for 3 sessions, not perfect weeks. A missed day is one missed day. Back on plan the next morning.",
  plan: "Follow the plan exactly as written for the first 2 weeks. No guessing, no changing exercises.",
  food: "Eat a protein-first dinner and keep the snacks you overeat out of sight. One plate, not three.",
};

function buildResult(a: Answers) {
  const level = a.history === "long" ? "Restart" : a.history === "recent" ? "Rebuild" : "Build";
  const place = PLACE_NAME[a.place ?? "home"] ?? "Home";
  const name = `${place} ${level} 22`;
  const weeks =
    level === "Restart"
      ? "Weeks 1-2 are easy on purpose: learn the 4 big movements and finish every session feeling you could do more."
      : level === "Rebuild"
        ? "Weeks 1-2 bring your strength back with the 4 big movements, then you add a little every week."
        : "You go straight into the 4 big movements and add a little every week.";
  const age =
    a.age === "50"
      ? "At 50+ we keep 1-2 reps in reserve on every set and warm up a bit longer. Strength still builds, steadily."
      : a.age === "35-49"
        ? "After 35 recovery matters more, so every set ends with 1-2 clean reps still in the tank."
        : "";
  const coachingFirst = a.obstacle === "consistency" || a.obstacle === "plan";
  return {
    name,
    lines: [
      "3 sessions a week, about 22 minutes each.",
      weeks,
      age,
      GOAL_TIP[a.goal ?? "energy"],
      OBSTACLE_TIP[a.obstacle ?? "time"],
    ].filter(Boolean),
    coachingFirst,
  };
}

/** Free 5-question quiz: a personal 22-minute plan, then the 7-Day Starter by email (same /api/handbook-lead flow as the blog). */
export default function QuizPage() {
  const { to } = useAppLocale();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const done = step >= QUESTIONS.length;
  const result = useMemo(() => (done ? buildResult(answers) : null), [done, answers]);
  const q = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];

  function pick(optionId: string) {
    setAnswers((prev) => ({ ...prev, [q.id]: optionId }));
    setStep((s) => s + 1);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: "Please add your first name", variant: "destructive" });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast({ title: "Please check your email address", variant: "destructive" });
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
      const data = ct.includes("application/json") ? ((await r.json()) as { ok?: boolean; error?: string }) : { ok: false };
      if (!r.ok || !data.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      trackLead(`Quiz 7-Day Starter (${result?.name ?? "quiz"})`);
      setSent(true);
    } catch (err) {
      toast({
        title: "Could not send it",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#070707] font-sans text-white">
      <PageMeta
        title="Find your 22-minute workout plan (free quiz) | Busy Strong 90"
        description="5 quick questions and Coach Milos tells you which 22-minute plan fits your week, your age and your goal. Free, takes one minute."
        path="/quiz"
        locales={["en"]}
      />
      <div className="mx-auto flex min-h-screen max-w-xl flex-col px-5 pb-16 pt-24">
        {!done ? (
          <>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Free plan finder · Question {step + 1} of {QUESTIONS.length}
            </p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-primary transition-all" style={{ width: `${(step / QUESTIONS.length) * 100}%` }} />
            </div>
            {step === 0 ? (
              <p className="mt-6 text-pretty text-white/70">
                Answer 5 quick questions and get the 22-minute plan that fits your week. By Coach Milos, 3rd at Mr. Universe
                and 15 years of coaching.
              </p>
            ) : null}
            <h1 className="font-display mt-6 text-balance text-3xl sm:text-4xl">{q.title}</h1>
            <div className="mt-6 flex flex-col gap-3">
              {q.options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => pick(o.id)}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-start text-base font-semibold transition-colors hover:border-primary/70 hover:bg-primary/10"
                >
                  {o.label}
                  <ArrowRight className="icon-directional h-4 w-4 shrink-0 text-white/50" aria-hidden />
                </button>
              ))}
            </div>
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="mt-6 inline-flex items-center gap-1.5 self-start text-sm text-white/60 hover:text-primary"
              >
                <ArrowLeft className="icon-directional h-4 w-4" aria-hidden />
                Back
              </button>
            ) : null}
          </>
        ) : result ? (
          <>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Your plan</p>
            <h1 className="font-display mt-2 text-balance text-4xl sm:text-5xl">{result.name}</h1>
            <ul className="mt-6 space-y-3">
              {result.lines.map((l) => (
                <li key={l} className="flex gap-3 text-pretty text-white/90">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                  {l}
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-2xl border-2 border-primary/40 bg-primary/10 p-5">
              {sent ? (
                <div className="text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden />
                  <p className="mt-3 font-bold">Check your inbox</p>
                  <p className="mt-1 text-sm text-white/70">Your free 7-Day Starter is on its way. Start with day 1 today.</p>
                </div>
              ) : (
                <>
                  <p className="font-bold">Get your first week free</p>
                  <p className="mt-1 text-sm text-white/70">
                    I'll email you the Busy Strong 7-Day Starter so you can begin this week.
                  </p>
                  <form onSubmit={onSubmit} className="mt-4 grid gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="quiz-name">First name</Label>
                      <Input
                        id="quiz-name"
                        autoComplete="given-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={submitting}
                        className="bg-black/40"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="quiz-email">Email</Label>
                      <Input
                        id="quiz-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        disabled={submitting}
                        className="bg-black/40"
                      />
                    </div>
                    <Button type="submit" disabled={submitting} className="h-12 rounded-xl bg-primary font-bold text-primary-foreground">
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : "Send me the 7-Day Starter"}
                    </Button>
                  </form>
                  <p className="mt-2 text-xs text-white/50">No spam. Unsubscribe any time.</p>
                </>
              )}
            </div>

            <div className={`mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5 ${result.coachingFirst ? "border-primary/50" : ""}`}>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
                <ShieldCheck className="h-4 w-4" aria-hidden />
                {result.coachingFirst ? "Best fit for you: coaching" : "Want me to coach you?"}
              </p>
              <p className="mt-2 font-bold">{GUARANTEE.title}</p>
              <p className="mt-1 text-sm text-white/70">{GUARANTEE.body}</p>
              <p className="mt-2 text-xs text-white/60">
                {GUARANTEE.newClientsPerMonth} new coaching clients a month.
              </p>
              <div className="mt-4 flex flex-col gap-3">
                <Button asChild className="h-12 rounded-xl bg-white font-bold text-[#0a0a0a] hover:bg-white/90">
                  <Link to={to("/coaching-apply?plan=coached-strong-90#apply")}>
                    Apply for a coaching spot
                    <ArrowRight className="icon-directional ms-1 h-4 w-4" aria-hidden />
                  </Link>
                </Button>
                <a
                  href={CALENDLY_FREE_CALL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  <PhoneCall className="h-4 w-4" aria-hidden />
                  Or book a free 15-min call
                </a>
                <Link to={to("/app")} className="text-center text-sm text-white/60 underline underline-offset-4 hover:text-primary">
                  Prefer to train on your own? See the app
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setStep(0);
                setSent(false);
              }}
              className="mt-8 self-center text-sm text-white/50 hover:text-primary"
            >
              Start the quiz again
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
