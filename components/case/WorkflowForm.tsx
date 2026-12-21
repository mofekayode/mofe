"use client";

import { useId, useState, type FormEvent } from "react";
import { useSite } from "@/components/site/Providers";
import { CopyIcon, MailIcon } from "@/components/site/Icons";
import s from "./WorkflowForm.module.css";

/**
 * A short intake form with no backend. It writes the request as a tidy email: "Send" opens the visitor's mail app
 * with it filled in, and "Copy" puts the same text on the clipboard for anyone without a mail app.
 */

type Field = { k: "workflow" | "systems" | "volume" | "pilot" | "who"; label: string; hint: string; long?: boolean; required?: boolean; max: number };

const FIELDS: Field[] = [
  { k: "workflow", label: "The workflow", hint: "What happens today, step by step, and where it hurts.", long: true, required: true, max: 900 },
  { k: "systems", label: "Systems involved", hint: "e.g. Sheets, Postgres, a portal", max: 200 },
  { k: "volume", label: "How often it runs", hint: "e.g. 40 rows a week, every order", max: 120 },
  { k: "pilot", label: "What a successful pilot would prove", hint: "The number or outcome that would make it worth it.", long: true, max: 500 },
  { k: "who", label: "Your name and company", hint: "Optional", max: 120 },
];

type Values = Record<Field["k"], string>;
const EMPTY: Values = { workflow: "", systems: "", volume: "", pilot: "", who: "" };

function compose(v: Values) {
  return FIELDS.filter((f) => v[f.k].trim())
    .map((f) => `${f.label}\n${v[f.k].trim()}`)
    .join("\n\n");
}

export function WorkflowForm({ subject }: { subject: string }) {
  const id = useId();
  const { toast, contact } = useSite();
  const [v, setV] = useState<Values>(EMPTY);
  const [missing, setMissing] = useState(false);
  const ready = v.workflow.trim().length > 0;
  // The form is a way to email me, so it exists only where the layout passed the address in.
  if (!contact) return null;
  const email = contact.email;

  const check = () => {
    if (ready) return true;
    setMissing(true);
    document.getElementById(`${id}-workflow`)?.focus();
    return false;
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!check()) return;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(compose(v))}`;
  };

  const copy = async () => {
    if (!check()) return;
    try {
      await navigator.clipboard.writeText(`To: ${email}\nSubject: ${subject}\n\n${compose(v)}`);
      toast(`Copied. Paste it into an email to ${email}`);
    } catch {
      toast("Couldn’t copy. Use the email button instead");
    }
  };

  return (
    <form className={s.form} onSubmit={send} noValidate>
      {FIELDS.map((f) => {
        const fid = `${id}-${f.k}`;
        const bad = f.required && missing && !ready;
        const common = {
          id: fid,
          name: f.k,
          value: v[f.k],
          maxLength: f.max,
          placeholder: f.hint,
          "aria-invalid": bad || undefined,
          "aria-describedby": bad ? `${fid}-err` : undefined,
          onChange: (e: { target: { value: string } }) => setV((o) => ({ ...o, [f.k]: e.target.value })),
        };
        return (
          <div key={f.k} className={`${s.field} ${s[f.k]}`}>
            <label htmlFor={fid}>
              {f.label}
              {f.required && <span className={s.req}> (needed)</span>}
            </label>
            {f.long ? <textarea rows={f.k === "workflow" ? 4 : 2} {...common} /> : <input type="text" {...common} />}
            {bad && (
              <p id={`${fid}-err`} className={s.err}>
                A sentence or two is enough.
              </p>
            )}
          </div>
        );
      })}
      <div className={s.actions}>
        <button type="submit" className="btn btn--lg">
          <MailIcon />
          Send it to me
        </button>
        <button type="button" className="btn btn--lg btn--ghost" onClick={copy}>
          <CopyIcon />
          Copy instead
        </button>
      </div>
      <p className={s.note}>Opens your email app with everything filled in, addressed to {email}. Nothing is stored on this site.</p>
    </form>
  );
}
