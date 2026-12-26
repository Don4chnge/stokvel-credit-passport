type Paid = { due_date?: string; date: string; stokvel: string; method?: string; on_time: boolean };
type Stamp = { due: string; kind: "Bank" | "Signed" | "Missed"; late?: boolean };
const TILT = [-7, 4, -3, 8, 0, -5, 6, -8, 3, -4, 7, -2];
const INK = { Bank: "#2B3A9E", Signed: "#80520F", Missed: "#A93522" };

/** The last twelve periods, oldest first. Bank = the payment provider confirmed it, Signed = a treasurer did. */
export function stampsFrom(history: Paid[], timeline: { state: string; due_date?: string }[]): Stamp[] {
  const paid: Stamp[] = history.map((h) => ({ due: h.due_date || h.date, kind: h.method === "provider_confirmed" ? "Bank" : "Signed", late: !h.on_time }));
  const missed: Stamp[] = timeline.filter((t) => t.state === "missed" && t.due_date).map((t) => ({ due: t.due_date!, kind: "Missed" }));
  return [...paid, ...missed].sort((a, b) => a.due.localeCompare(b.due)).slice(-12);
}

export function Stamps({ history, timeline }: { history: Paid[]; timeline: { state: string; due_date?: string }[] }) {
  const stamps = stampsFrom(history, timeline);
  if (!stamps.length) return null;
  const month = (iso: string) => new Date(iso).toLocaleDateString("en-ZA", { month: "short" });
  const often = new Set(stamps.map((s) => s.due.slice(0, 7))).size < stamps.length; // weekly groups need the day as well
  return (
    <section className="mt-10" aria-label="Your stamps">
      <h2 className="text-2xl">Your stamps</h2>
      <ul className="panel mt-4 grid grid-cols-4 justify-items-center gap-2 p-4 sm:grid-cols-6 lg:grid-cols-12" data-testid="stamps">
        {stamps.map((s, i) => {
          const c = INK[s.kind], top = often ? `${Number(s.due.slice(8, 10))} ${month(s.due)}` : month(s.due);
          return (
            <li key={`${s.due}-${i}`}>
              <svg width="72" height="72" viewBox="0 0 78 78" role="img" aria-label={`${month(s.due)} ${s.due.slice(0, 4)}: ${s.kind}${s.late ? ", paid late" : ""}`} style={{ transform: `rotate(${TILT[i]}deg)` }}>
                <g fill="none" stroke={c} strokeWidth="2.4">
                  {s.kind === "Bank" && <><circle cx="39" cy="39" r="36" /><circle cx="39" cy="39" r="31.5" strokeWidth="1" /></>}
                  {s.kind === "Signed" && <rect x="5" y="13" width="68" height="52" rx="8" />}
                  {s.kind === "Missed" && <circle cx="39" cy="39" r="35" strokeDasharray="4 5" />}
                </g>
                <text x="39" y="38" textAnchor="middle" className="font-serif" fontWeight="600" fontSize={often ? 15 : 19} fill={c}>{top}</text>
                <text x="39" y="54" textAnchor="middle" fontWeight="600" fontSize="13" fill={c}>{s.kind}</text>
              </svg>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-sm text-sage"><strong className="font-semibold" style={{ color: INK.Bank }}>Bank</strong> means the payment provider confirmed it. <strong className="font-semibold" style={{ color: INK.Signed }}>Signed</strong> means your treasurer did.</p>
    </section>
  );
}
