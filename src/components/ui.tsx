"use client";

import { useEffect, useState } from "react";

/** Small shared form primitives used by the interactive tools. */

export const inputCls =
  "mt-1.5 block w-full rounded-xl border border-line bg-white px-4 py-2.5 focus:border-sky-500 focus:outline-none";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${props.className ?? ""}`} />;
}

export function SelectInput({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: readonly (readonly [string, string])[];
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: readonly (readonly [T, string])[];
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{label}</legend>
      <div className="mt-1.5 grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(options.length, 4)}, minmax(0, 1fr))` }}>
        {options.map(([k, l]) => (
          <label
            key={k}
            className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-2.5 text-center text-sm transition has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-rose-500 ${
              value === k ? "border-sky-600 bg-sky-50 font-semibold text-sky-800" : "border-line hover:border-sky-200"
            }`}
          >
            <input type="radio" className="sr-only" checked={value === k} onChange={() => onChange(k)} />
            {l}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-line bg-white p-6 sm:p-8 ${className}`}>
      {title && <h2 className="mb-5 font-display text-xl font-bold">{title}</h2>}
      {children}
    </section>
  );
}

export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: readonly (readonly [T, string])[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="tablist" aria-label={label} className="print:hidden -mx-4 flex gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      {tabs.map(([k, l]) => (
        <button
          key={k}
          role="tab"
          id={`tab-${k}`}
          aria-selected={value === k}
          aria-controls={`panel-${k}`}
          onClick={() => onChange(k)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
            value === k ? "bg-sky-700 text-white shadow-sm" : "bg-white text-ink-soft ring-1 ring-line hover:text-sky-700"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore once on mount
      if (saved) setValue({ ...initial, ...JSON.parse(saved) });
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const update = (patch: Partial<T>) =>
    setValue((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
      return next;
    });
  return [value, update] as const;
}
