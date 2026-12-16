"use client";

import { useEffect, useState } from "react";
import {
  type Answers,
  type City,
  type Result,
  LAST_CHECKED,
  findBenefits,
  incomeBands,
} from "@/lib/benefits";

const STORAGE_KEY = "ea.benefit-finder.answers";

const defaults: Answers = {
  city: "calgary",
  age: 35,
  income: 50000,
  partner: false,
  childrenUnder6: 0,
  children6to17: 0,
  renter: false,
  disability: false,
  student: false,
  privateDental: false,
  working: true,
};

type Step = { id: string; title: string; hint?: string };

const steps: Step[] = [
  { id: "where", title: "Where do you live?", hint: "Some programs are run by your city." },
  { id: "you", title: "Tell us about you" },
  { id: "household", title: "Who lives with you?", hint: "Count your spouse or partner and children you support." },
  { id: "income", title: "What's your household income?", hint: "Use total income before tax from last year's return (line 15000), for you and your partner combined." },
  { id: "situation", title: "Anything else that applies?", hint: "Tick all that fit." },
];

const fmtDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric" });

export function BenefitFinder() {
  const [answers, setAnswers] = useState<Answers>(defaults);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore saved answers once on mount
      if (saved) setAnswers({ ...defaults, ...JSON.parse(saved) });
    } catch {}
  }, []);

  const update = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    setAnswers((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const reset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setAnswers(defaults);
    setStep(0);
    setDone(false);
  };

  if (done) return <Results answers={answers} onEdit={() => setDone(false)} onReset={reset} />;

  const current = steps[step];
  const last = step === steps.length - 1;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (last) {
          setDone(true);
          window.scrollTo({ top: 0 });
        } else setStep(step + 1);
      }}
      className="rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-10"
    >
      <div className="flex items-center justify-between text-sm text-ink-soft">
        <span>
          Question {step + 1} of {steps.length}
        </span>
        <span className="hidden sm:inline">About 1 minute</span>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-sky-50"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={step + 1}
        aria-label="Progress"
      >
        <div className="h-full rounded-full bg-sky-600 transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
      </div>

      <fieldset className="mt-8">
        <legend className="font-display text-2xl font-bold text-ink">{current.title}</legend>
        {current.hint && <p className="mt-2 text-ink-soft">{current.hint}</p>}

        <div className="mt-6 space-y-4">
          {current.id === "where" && (
            <div className="grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["calgary", "Calgary"],
                  ["edmonton", "Edmonton"],
                  ["other", "Somewhere else in Alberta"],
                ] as [City, string][]
              ).map(([value, label]) => (
                <Choice key={value} name="city" checked={answers.city === value} onChange={() => update("city", value)}>
                  {label}
                </Choice>
              ))}
            </div>
          )}

          {current.id === "you" && (
            <>
              <label className="block">
                <span className="font-medium">Your age</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={120}
                  required
                  value={answers.age}
                  onChange={(e) => update("age", Number(e.target.value))}
                  className="mt-2 block w-32 rounded-xl border border-line px-4 py-3 text-lg focus:border-sky-500 focus:outline-none"
                />
              </label>
              <Toggle checked={answers.working} onChange={(v) => update("working", v)}>
                I have income from a job or self-employment
              </Toggle>
            </>
          )}

          {current.id === "household" && (
            <>
              <Toggle checked={answers.partner} onChange={(v) => update("partner", v)}>
                I have a spouse or common-law partner
              </Toggle>
              <div className="grid gap-4 sm:grid-cols-2">
                <Counter label="Children under 6" value={answers.childrenUnder6} onChange={(v) => update("childrenUnder6", v)} />
                <Counter label="Children 6 to 17" value={answers.children6to17} onChange={(v) => update("children6to17", v)} />
              </div>
            </>
          )}

          {current.id === "income" && (
            <div className="grid gap-2 sm:grid-cols-2">
              {incomeBands.map((b) => (
                <Choice key={b.value} name="income" checked={answers.income === b.value} onChange={() => update("income", b.value)}>
                  {b.label}
                </Choice>
              ))}
            </div>
          )}

          {current.id === "situation" && (
            <div className="space-y-3">
              <Toggle checked={answers.renter} onChange={(v) => update("renter", v)}>I rent my home</Toggle>
              <Toggle checked={answers.disability} onChange={(v) => update("disability", v)}>
                I or someone in my household has a disability or long-term health condition
              </Toggle>
              <Toggle checked={answers.student} onChange={(v) => update("student", v)}>
                I&apos;m a post-secondary student, or will be soon
              </Toggle>
              <Toggle checked={answers.privateDental} onChange={(v) => update("privateDental", v)}>
                I have dental insurance through work, a pension or a private plan
              </Toggle>
            </div>
          )}
        </div>
      </fieldset>

      <div className="mt-10 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setStep(step - 1)}
          disabled={step === 0}
          className="rounded-full px-5 py-3 font-semibold text-sky-700 transition hover:bg-sky-50 disabled:invisible"
        >
          ← Back
        </button>
        <button
          type="submit"
          className="rounded-full bg-sky-700 px-7 py-3 font-semibold text-white shadow-sm transition hover:bg-sky-800"
        >
          {last ? "Show my benefits" : "Next"}
        </button>
      </div>

      <p className="mt-6 text-xs text-ink-soft">
        🔒 Your answers are saved only in this browser. Nothing is sent to us.
      </p>
    </form>
  );
}

function Choice({
  name,
  checked,
  onChange,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-rose-500 ${
        checked ? "border-sky-600 bg-sky-50 font-semibold text-sky-800" : "border-line hover:border-sky-200"
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="h-4 w-4 accent-sky-700" />
      {children}
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition ${
        checked ? "border-sky-600 bg-sky-50" : "border-line hover:border-sky-200"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 accent-sky-700"
      />
      <span>{children}</span>
    </label>
  );
}

function Counter({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="rounded-xl border border-line px-4 py-3">
      <span className="font-medium" id={`${label}-label`}>{label}</span>
      <div className="mt-2 flex items-center gap-3" role="group" aria-labelledby={`${label}-label`}>
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 1))}
          className="grid h-10 w-10 place-items-center rounded-full border border-line text-xl hover:bg-sky-50"
          aria-label={`Fewer ${label.toLowerCase()}`}
        >
          −
        </button>
        <output className="w-8 text-center text-xl font-semibold" aria-live="polite">{value}</output>
        <button
          type="button"
          onClick={() => onChange(Math.min(10, value + 1))}
          className="grid h-10 w-10 place-items-center rounded-full border border-line text-xl hover:bg-sky-50"
          aria-label={`More ${label.toLowerCase()}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

const levelStyle = {
  Federal: "bg-rose-50 text-rose-700",
  Provincial: "bg-sky-50 text-sky-700",
  Municipal: "bg-wheat-50 text-wheat-700",
} as const;

function TimingBadge({ timing }: { timing: Result["program"]["timing"] }) {
  switch (timing.kind) {
    case "automatic":
      return <span className="rounded-full bg-pine-50 px-2.5 py-1 text-xs font-semibold text-pine-700">Automatic</span>;
    case "ongoing":
      return <span className="rounded-full bg-snow px-2.5 py-1 text-xs font-semibold text-ink-soft ring-1 ring-line">Apply any time</span>;
    case "deadline":
      return <span className="rounded-full bg-wheat-100 px-2.5 py-1 text-xs font-semibold text-wheat-700">⏰ {timing.label}</span>;
    case "closed":
      return <span className="rounded-full bg-snow px-2.5 py-1 text-xs font-semibold text-ink-soft ring-1 ring-line">{timing.label}</span>;
  }
}

function ProgramCard({ result, muted }: { result: Result; muted?: boolean }) {
  const p = result.program;
  return (
    <li className={`rounded-2xl border border-line bg-white p-6 ${muted ? "opacity-75" : ""}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${levelStyle[p.level]}`}>{p.level}</span>
        <TimingBadge timing={p.timing} />
        {result.fit === "check" && !muted && (
          <span className="rounded-full bg-snow px-2.5 py-1 text-xs font-medium text-ink-soft ring-1 ring-line">Worth checking</span>
        )}
      </div>
      <h3 className="mt-4 text-lg font-semibold text-ink">{p.name}</h3>
      <p className="mt-2 leading-relaxed text-ink-soft">{p.summary}</p>
      {p.amount && (
        <p className="mt-3 rounded-xl bg-snow px-4 py-3 text-sm">
          <span className="font-semibold text-ink">Amount: </span>
          {p.amount}
        </p>
      )}
      <p className="mt-3 text-sm text-ink-soft">
        <span className="font-semibold text-ink">How to get it: </span>
        {p.howToApply}
      </p>
      <a
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-sky-700 hover:text-sky-800"
      >
        Official details<span className="sr-only"> for {p.name} (opens in a new tab)</span> <span aria-hidden="true">↗</span>
      </a>
    </li>
  );
}

function Results({ answers, onEdit, onReset }: { answers: Answers; onEdit: () => void; onReset: () => void }) {
  const { open, closed } = findBenefits(answers);
  const likely = open.filter((r) => r.fit === "likely");
  const check = open.filter((r) => r.fit === "check");

  return (
    <div>
      <div className="rounded-3xl bg-gradient-to-br from-sky-700 to-sky-600 p-8 text-white sm:p-10">
        <p className="text-sm font-medium text-sky-100">Your results</p>
        <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
          {likely.length} programs you likely qualify for
        </h2>
        {check.length > 0 && (
          <p className="mt-2 text-sky-50">Plus {check.length} more worth checking.</p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={onEdit} className="rounded-full bg-white px-5 py-2.5 font-semibold text-sky-800 hover:bg-wheat-50">
            Change my answers
          </button>
          <button onClick={onReset} className="rounded-full px-5 py-2.5 font-semibold text-white ring-1 ring-white/50 hover:bg-white/10">
            Start over
          </button>
        </div>
      </div>

      <Section title="You likely qualify" items={likely} />
      <Section
        title="Worth checking"
        blurb="Your answers fit some of the rules. The official page has the full details."
        items={check}
      />
      {closed.length > 0 && (
        <Section title="Recently closed" blurb="You may have qualified, but the application window has passed." items={closed} muted />
      )}

      <p className="mt-10 rounded-2xl bg-wheat-50 p-5 text-sm leading-relaxed text-wheat-700 ring-1 ring-wheat-100">
        These results are a guide, not a decision. Each program sets its own rules and makes the final call. Information
        last checked {fmtDate(LAST_CHECKED)}.
      </p>
    </div>
  );
}

function Section({ title, blurb, items, muted }: { title: string; blurb?: string; items: Result[]; muted?: boolean }) {
  if (!items.length) return null;
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-bold text-ink">{title}</h2>
      {blurb && <p className="mt-1 text-ink-soft">{blurb}</p>}
      <ul className="mt-5 grid gap-4 md:grid-cols-2">
        {items.map((r) => (
          <ProgramCard key={r.program.id} result={r} muted={muted} />
        ))}
      </ul>
    </section>
  );
}
