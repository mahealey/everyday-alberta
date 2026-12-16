"use client";

import { useState } from "react";
import { Panel } from "@/components/ui";

const LINKS = {
  waitTimes: "https://www.albertahealthservices.ca/waittimes/Page14230.aspx",
  findProvider: "https://albertafindaprovider.ca/",
  options: "https://www.alberta.ca/know-your-options",
};

const redFlags = [
  "Chest pain or pressure",
  "Trouble breathing",
  "Signs of stroke: face drooping, arm weakness, slurred speech",
  "Severe bleeding that won't stop",
  "Fainting, unconscious, or suddenly confused",
  "Severe allergic reaction: swelling of the face, lips or throat",
  "A seizure",
  "A serious injury, such as a car crash or bad fall",
  "A baby under 3 months old with a fever",
];

type CareId = "911" | "pharmacist" | "urgent" | "811" | "doctor" | "mental";

type Care = {
  title: string;
  icon: string;
  why: string;
  how: string[];
  cta?: { label: string; href: string };
  tone: string;
};

const care: Record<CareId, Care> = {
  "911": {
    title: "Call 911 now",
    icon: "🚑",
    why: "These can be signs of a life-threatening emergency. Don't drive yourself.",
    how: ["Call 911 and follow the dispatcher's instructions.", "Unlock the door and turn on an outside light if you can."],
    cta: { label: "Call 911", href: "tel:911" },
    tone: "bg-rose-600 text-white",
  },
  pharmacist: {
    title: "See a pharmacist",
    icon: "💊",
    why: "Alberta pharmacists can assess and treat many minor conditions, like pink eye, cold sores, allergies, uncomplicated UTIs, skin rashes and more. They can also renew most prescriptions. No appointment is usually needed.",
    how: [
      "Walk in or call ahead to check that a pharmacist can see you.",
      "Bring your Alberta Health Care card and a list of your medications.",
      "An assessment fee may apply. Medication is covered by your drug plan if you have one.",
    ],
    tone: "bg-pine-600 text-white",
  },
  urgent: {
    title: "Go to an urgent care centre",
    icon: "🩹",
    why: "Urgent care handles problems that need attention today but aren't life-threatening: possible broken bones, sprains, cuts that may need stitches and minor burns. If there's no urgent care near you, go to the emergency department.",
    how: [
      "Check estimated wait times before you go.",
      "Bring your Alberta Health Care card and medication list.",
      "If things get worse on the way, call 911.",
    ],
    cta: { label: "See current wait times", href: LINKS.waitTimes },
    tone: "bg-wheat-400 text-ink",
  },
  "811": {
    title: "Call Health Link 811",
    icon: "☎️",
    why: "Registered nurses answer 24/7. They'll ask about your symptoms and tell you whether to manage at home, see a pharmacist or doctor, or go to urgent care or emergency.",
    how: ["Dial 811 from any phone in Alberta. It's free.", "Have your Alberta Health Care number handy."],
    cta: { label: "Call 811", href: "tel:811" },
    tone: "bg-sky-700 text-white",
  },
  doctor: {
    title: "Book with a family doctor or nurse practitioner",
    icon: "🩺",
    why: "For ongoing conditions, test results, referrals, check-ups and new problems that can wait a few days, your own provider knows your history best.",
    how: [
      "No family doctor? Alberta Find a Provider lists doctors and nurse practitioners taking new patients.",
      "In the meantime, a walk-in clinic or a virtual care service can help with many issues.",
    ],
    cta: { label: "Find a provider taking patients", href: LINKS.findProvider },
    tone: "bg-sky-500 text-white",
  },
  mental: {
    title: "Get mental health or addiction support",
    icon: "💬",
    why: "You don't have to wait until it's a crisis. If you're thinking about suicide, call or text 988 any time. For counselling and addiction services, 211 or Health Link 811 can connect you to Recovery Alberta and local supports.",
    how: [
      "In crisis or thinking about suicide: call or text 988 (24/7).",
      "To find local services: call 211, or text or chat through 211 Alberta.",
      "If someone is in immediate danger, call 911.",
    ],
    cta: { label: "Call or text 988", href: "tel:988" },
    tone: "bg-rose-500 text-white",
  },
};

const situations: { id: CareId; label: string; examples: string }[] = [
  { id: "pharmacist", label: "A minor illness or skin problem", examples: "Pink eye, cold sore, allergies, UTI symptoms, rash, heartburn" },
  { id: "pharmacist", label: "I need a prescription renewed", examples: "My regular medication is running out" },
  { id: "urgent", label: "An injury that needs care today", examples: "Possible break or sprain, a cut that may need stitches, a burn" },
  { id: "811", label: "I'm sick and it's getting worse", examples: "Fever, vomiting, a child who seems unwell" },
  { id: "doctor", label: "Something ongoing or not urgent", examples: "A chronic condition, test results, a referral, a check-up" },
  { id: "mental", label: "Mental health or substance use", examples: "Anxiety, low mood, crisis, addiction" },
  { id: "811", label: "I'm not sure", examples: "Get advice from a nurse" },
];

export function HealthcareNavigator() {
  const [stage, setStage] = useState<"flags" | "situation" | "result">("flags");
  const [result, setResult] = useState<CareId | null>(null);

  const go = (id: CareId) => {
    setResult(id);
    setStage("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      {stage === "flags" && (
        <Panel title="First, is this an emergency?">
          <p className="-mt-2 text-ink-soft">Does the person have any of these?</p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {redFlags.map((f) => (
              <li key={f} className="flex gap-3 rounded-xl bg-rose-50 px-4 py-3 text-rose-700">
                <span aria-hidden="true">⚠️</span>
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => go("911")} className="rounded-full bg-rose-600 px-6 py-3 font-semibold text-white hover:bg-rose-700">
              Yes, one of these
            </button>
            <button onClick={() => setStage("situation")} className="rounded-full bg-sky-700 px-6 py-3 font-semibold text-white hover:bg-sky-800">
              No, none of these
            </button>
          </div>
        </Panel>
      )}

      {stage === "situation" && (
        <Panel title="What's going on?">
          <ul className="grid gap-3 sm:grid-cols-2">
            {situations.map((s) => (
              <li key={s.label}>
                <button
                  onClick={() => go(s.id)}
                  className="h-full w-full rounded-2xl border border-line p-5 text-left transition hover:border-sky-300 hover:bg-sky-50"
                >
                  <span className="block font-semibold">{s.label}</span>
                  <span className="mt-1 block text-sm text-ink-soft">{s.examples}</span>
                </button>
              </li>
            ))}
          </ul>
          <button onClick={() => setStage("flags")} className="mt-5 font-semibold text-sky-700">
            ← Back
          </button>
        </Panel>
      )}

      {stage === "result" && result && <Result c={care[result]} onRestart={() => setStage("flags")} isEmergency={result === "911"} />}

      <CareDirectory />
    </div>
  );
}

function Result({ c, onRestart, isEmergency }: { c: Care; onRestart: () => void; isEmergency: boolean }) {
  return (
    <section aria-live="polite" className="overflow-hidden rounded-3xl border border-line bg-white">
      <div className={`flex items-center gap-4 p-6 sm:p-8 ${c.tone}`}>
        <span className="text-4xl" aria-hidden="true">{c.icon}</span>
        <div>
          <p className="text-sm font-medium opacity-90">Your best option</p>
          <h2 className="font-display text-3xl font-bold">{c.title}</h2>
        </div>
      </div>
      <div className="space-y-5 p-6 sm:p-8">
        <p className="text-lg leading-relaxed">{c.why}</p>
        <ul className="space-y-2">
          {c.how.map((h) => (
            <li key={h} className="flex gap-3">
              <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sky-600" />
              {h}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3">
          {c.cta && (
            <a
              href={c.cta.href}
              {...(c.cta.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`rounded-full px-6 py-3 font-semibold ${isEmergency ? "bg-rose-600 text-white" : "bg-sky-700 text-white hover:bg-sky-800"}`}
            >
              {c.cta.label}
            </a>
          )}
          <button onClick={onRestart} className="rounded-full px-6 py-3 font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50">
            Start over
          </button>
        </div>
        {!isEmergency && (
          <p className="rounded-xl bg-snow px-4 py-3 text-sm text-ink-soft">
            Still unsure, or symptoms change? Call Health Link 811. If it becomes an emergency, call 911.
          </p>
        )}
      </div>
    </section>
  );
}

function CareDirectory() {
  const items = [
    { name: "911", what: "Life-threatening emergencies.", href: "tel:911", link: "Call" },
    { name: "Health Link 811", what: "24/7 nurse advice when you're not sure where to go.", href: "tel:811", link: "Call" },
    { name: "988", what: "Suicide crisis line. Call or text, 24/7.", href: "tel:988", link: "Call" },
    { name: "211 Alberta", what: "Find local community, mental health and social services.", href: "tel:211", link: "Call" },
    { name: "Emergency and urgent care wait times", what: "Live estimates for emergency departments and urgent care, updated every few minutes.", href: LINKS.waitTimes, link: "View" },
    { name: "Alberta Find a Provider", what: "Family doctors and nurse practitioners taking new patients.", href: LINKS.findProvider, link: "Search" },
  ];
  return (
    <Panel title="All care options">
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((i) => (
          <li key={i.name} className="flex items-center justify-between gap-4 rounded-2xl border border-line p-4">
            <div>
              <p className="font-semibold">{i.name}</p>
              <p className="text-sm text-ink-soft">{i.what}</p>
            </div>
            <a
              href={i.href}
              {...(i.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50"
            >
              {i.link}
              <span className="sr-only"> {i.name}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs text-ink-soft">
        This tool gives general guidance, not medical advice. When in doubt, call 811 or 911. Based on Alberta&apos;s{" "}
        <a className="underline" href={LINKS.options} target="_blank" rel="noopener noreferrer">
          Know your options
        </a>{" "}
        guide, checked December 16, 2026.
      </p>
    </Panel>
  );
}
