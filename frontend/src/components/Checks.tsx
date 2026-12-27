"use client";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { day } from "@/lib/format";
import { Notice } from "@/components/ui";

const STATE: Record<string, string> = {
  open: "A person still has to look at this.",
  cleared: "Someone looked at this and found nothing wrong.",
  confirmed: "Someone looked at this and found a problem. If you disagree, reply and it will be looked at again.",
};

/** Fraud checks that mention this member, in plain words, with a way to answer. Shows nothing when there are none. */
export function Checks() {
  const [checks, setChecks] = useState<any[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { api("/members/me/checks").then(setChecks).catch(() => {}); }, []);
  if (!checks.length) return null;
  async function send(e: React.FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault(); setError("");
    const note = String(new FormData(e.currentTarget).get("note"));
    try { const n = await api(`/members/me/checks/${id}/reply`, { method: "POST", body: { note } }); setChecks((all) => all.map((c) => (c.id === id ? n : c))); }
    catch (err) { setError(err instanceof ApiError ? err.message : "The request failed."); }
  }
  return (
    <section className="mt-10" aria-label="Checks on your records" data-testid="my-checks">
      <h2 className="text-2xl">Checks on your records</h2>
      <p className="mt-2 max-w-prose text-sage">We look for unusual patterns. A check does not change your score and lenders do not see it.</p>
      {error && <div className="mt-4"><Notice tone="error">{error}</Notice></div>}
      <ul className="mt-4 space-y-4">
        {checks.map((c) => (
          <li key={c.id} className="panel p-5">
            <h3 className="text-lg font-semibold">{c.title}</h3>
            <p className="text-sm text-sage">{c.stokvel}, {day(c.detected_at)}</p>
            <p className="mt-3">{c.explanation}</p>
            <p className="mt-2 font-semibold">{STATE[c.status]}</p>
            {c.my_reply && <p className="mt-3 border-l-2 border-lime pl-4 text-sm">You said: {c.my_reply.note}</p>}
            {c.status !== "cleared" && (
              <form onSubmit={(e) => send(e, c.id)} className="mt-4">
                <label className="label" htmlFor={`reply-${c.id}`}>Tell us your side</label>
                <textarea id={`reply-${c.id}`} name="note" required minLength={5} maxLength={500} rows={2} className="field" />
                <button className="btn-quiet mt-3 min-h-[44px]">Send</button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
