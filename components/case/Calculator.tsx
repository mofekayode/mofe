"use client";

import { useState, type ReactNode } from "react";
import { CountingNumber } from "@/components/motion/CountingNumber";
import { ReplayIcon } from "@/components/site/Icons";

type Field = { key: string; label: string; min: number; max: number; step: number; def: number; prefix?: string; suffix?: string };

const PRESETS: Record<"knowledge" | "quote", { fields: Field[] }> = {
  knowledge: {
    fields: [
      { key: "n", label: "Successful lookups per month", min: 100, max: 3000, step: 50, def: 500 },
      { key: "m", label: "Minutes saved per lookup", min: 1, max: 20, step: 1, def: 5, suffix: " min" },
      { key: "r", label: "Assumed loaded labor rate", min: 20, max: 150, step: 5, def: 45, prefix: "$", suffix: "/hr" },
    ],
  },
  quote: {
    fields: [
      { key: "n", label: "Quotes per month", min: 50, max: 1000, step: 10, def: 200 },
      { key: "m", label: "Verified minutes saved per quote", min: 5, max: 60, step: 1, def: 15, suffix: " min" },
    ],
  },
};

/** The brief's discovery-meeting arithmetic, made adjustable. Defaults are the brief's numbers. */
export function Calculator({ preset, note }: { preset: "knowledge" | "quote"; note: ReactNode }) {
  const { fields } = PRESETS[preset];
  const init = Object.fromEntries(fields.map((f) => [f.key, f.def]));
  const [vals, setVals] = useState<Record<string, number>>(init);
  const hours = (vals.n * vals.m) / 60;
  const dollars = preset === "knowledge" ? hours * vals.r : 0;
  const isDefault = fields.every((f) => vals[f.key] === f.def);

  return (
    <div className="calc" data-spot="">
      <div className="calc-inputs">
        {fields.map((f) => {
          const pct = ((vals[f.key] - f.min) / (f.max - f.min)) * 100;
          return (
            <label key={f.key} className="calc-field">
              <span className="calc-label">
                {f.label}
                <b className="num">
                  {f.prefix}
                  {vals[f.key].toLocaleString("en-US")}
                  {f.suffix}
                </b>
              </span>
              <input
                type="range"
                min={f.min}
                max={f.max}
                step={f.step}
                value={vals[f.key]}
                style={{ "--fill": `${pct}%` } as React.CSSProperties}
                onChange={(e) => setVals((v) => ({ ...v, [f.key]: Number(e.target.value) }))}
              />
            </label>
          );
        })}
        <button type="button" className="calc-reset" onClick={() => setVals(init)} disabled={isDefault}>
          <ReplayIcon />
          Reset to the brief’s example
        </button>
      </div>
      <div className="calc-out" aria-live="polite">
        <div className="calc-stat">
          <span className="calc-k">Staff-hours per month</span>
          <CountingNumber value={Math.round(hours * 10) / 10} decimals={1} className="calc-v" />
        </div>
        {preset === "knowledge" && (
          <div className="calc-stat">
            <span className="calc-k">Gross time value per month</span>
            <CountingNumber value={Math.round(dollars)} prefix="$" className="calc-v" />
          </div>
        )}
        <p className="calc-note">{note}</p>
      </div>
    </div>
  );
}
