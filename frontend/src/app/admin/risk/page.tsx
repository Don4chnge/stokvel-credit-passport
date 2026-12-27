"use client";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { day, dayTime, rand } from "@/lib/format";
import { Loading, Notice, PageHeader } from "@/components/ui";

const STATE: Record<string, string> = { open: "Waiting for a decision", cleared: "Cleared", confirmed: "Confirmed" };

function factsText(f: any): string {
  const x = f.facts;
  if (f.rule === "swap") return `${x.first_for_second} approvals one way and ${x.second_for_first} the other way.`;
  if (f.rule === "bulk") return `${x.approvals} approvals in ${x.seconds} seconds, across ${x.periods} periods.`;
  if (f.rule === "backdated") return `${x.records} payments, recorded up to ${x.longest_gap_days} days after the stated date.`;
  if (f.rule === "reference") return `Reference ${x.reference} appears for ${x.members} members.`;
  return `${x.members} members, ${x.records} records, none confirmed by a bank.`;
}

function Check({ flag, onDone }: { flag: any; onDone: (f: any) => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function decide(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setBusy(true);
    const decision = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    const note = String(new FormData(e.currentTarget).get("note"));
    try { onDone(await api(`/admin/risk/${flag.id}/decision`, { method: "POST", body: { decision, note } })); }
    catch (err) { setError(err instanceof ApiError ? err.message : "The request failed."); setBusy(false); }
  }
  return (
    <article className="panel p-5 sm:p-6" data-testid="risk-flag" aria-label={`${flag.title}, ${flag.stokvel}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="text-xl">{flag.title}</h2><p className="mt-1 text-sm text-sage">{flag.stokvel}. Found {day(flag.detected_at)}.{flag.is_synthetic ? " Synthetic demo data." : ""}</p></div>
        <span className={`rounded-full border px-3 py-1 text-sm ${flag.status === "open" ? "border-copper text-copper" : "border-line text-sage"}`}>{STATE[flag.status]}</span>
      </div>
      <p className="mt-4 font-semibold">{factsText(flag)}</p>
      <p className="mt-1 text-sm">About: {flag.people.join(", ")}</p>
      <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
        <div><h3 className="text-sm font-semibold">Why it is worth a look</h3><p className="mt-1 text-sage">{flag.why}</p></div>
        <div><h3 className="text-sm font-semibold">It may be innocent</h3><p className="mt-1 text-sage">{flag.fair}</p></div>
      </div>
      {flag.replies.map((r: any) => <blockquote key={r.at} className="mt-4 border-l-2 border-lime pl-4 text-sm"><p>{r.note}</p><footer className="mt-1 text-sage">{r.name}, {dayTime(r.at)}</footer></blockquote>)}
      <details className="mt-4">
        <summary className="min-h-[44px] cursor-pointer py-2.5 text-sm font-semibold underline underline-offset-4">See the {flag.record_count} records</summary>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Records in this check">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-line"><tr><th className="th">Member</th><th className="th">Period</th><th className="th">Amount</th><th className="th">Paid</th><th className="th">Recorded</th><th className="th">Approved by</th><th className="th">Reference</th></tr></thead>
            <tbody className="divide-y divide-line">{flag.records.map((r: any) => <tr key={r.id}><td className="td">{r.member}</td><td className="td whitespace-nowrap">{r.period}</td><td className="td whitespace-nowrap">{rand(r.amount)}</td>
              <td className="td whitespace-nowrap">{day(r.paid_on)}</td><td className="td whitespace-nowrap">{day(r.recorded_at)}</td><td className="td">{r.approved_by || "Bank"}{r.approved_at && <span className="block text-xs text-sage">{dayTime(r.approved_at)}</span>}</td><td className="td font-mono text-xs">{r.reference}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
      {flag.status === "open" ? (
        <form onSubmit={decide} className="mt-4 border-t border-line pt-4">
          <label className="label" htmlFor={`note-${flag.id}`}>What did you check?</label>
          <textarea id={`note-${flag.id}`} name="note" required minLength={5} maxLength={500} rows={2} className="field" />
          {error && <div className="mt-3"><Notice tone="error">{error}</Notice></div>}
          <div className="mt-3 flex flex-wrap gap-3">
            <button className="btn-primary min-h-[44px]" name="decision" value="cleared" disabled={busy}>Clear, nothing wrong</button>
            <button className="btn-quiet min-h-[44px]" name="decision" value="confirmed" disabled={busy}>Confirm a problem</button>
          </div>
        </form>
      ) : <p className="mt-4 border-t border-line pt-4 text-sm"><strong className="font-semibold">{STATE[flag.status]} {day(flag.reviewed_at)}.</strong> {flag.review_note}</p>}
    </article>
  );
}

export default function RiskReview() {
  const [flags, setFlags] = useState<any[] | null>(null);
  const [message, setMessage] = useState("");
  const load = () => api("/admin/risk").then(setFlags).catch((e) => { setFlags([]); setMessage(e.message); });
  useEffect(() => { void load(); }, []);
  async function scan() {
    setMessage("");
    try { const r = await api("/admin/risk/scan", { method: "POST" }); await load(); setMessage(r.raised ? `${r.raised} new to review.` : "Nothing new found."); }
    catch (e) { setMessage(e instanceof ApiError ? e.message : "The request failed."); }
  }
  const open = flags?.filter((f) => f.status === "open").length ?? 0;
  return (
    <>
      <PageHeader title="Risk review" lead="Patterns worth a second look. A check changes no score and lenders do not see it. You decide."
        actions={<button className="btn-quiet" onClick={scan}>Check all groups now</button>} />
      <p className="mb-6" role="status" data-testid="risk-summary">{flags ? `${open} waiting for a decision. ${message}` : ""}</p>
      {!flags ? <Loading /> : <div className="space-y-5">{flags.map((f) => <Check key={f.id} flag={f} onDone={(n) => setFlags(flags.map((x) => (x.id === n.id ? n : x)))} />)}
        {!flags.length && <p className="panel p-6 text-sage">No patterns found. New approvals are checked as they happen.</p>}</div>}
    </>
  );
}
