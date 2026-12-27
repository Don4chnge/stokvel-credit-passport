"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, ApiError } from "@/lib/api";
import { track } from "@/lib/analytics";
import { day, rand, randShort } from "@/lib/format";
import { ContributionRing, RingLegend } from "@/components/ContributionRing";
import { Explanation } from "@/components/FactorBreakdown";
import { MoneyHero } from "@/components/Money";
import { Badge, Empty, Loading, Modal, Notice, Stat } from "@/components/ui";

export default function Overview() {
  const [data, setData] = useState<any>(null);
  const [groups, setGroups] = useState<any[]>([]);
  const [next, setNext] = useState<any>(null);
  const [modal, setModal] = useState<"join" | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const [me, g, m] = await Promise.all([api("/members/me"), api("/stokvels"), api("/members/me/memberships")]);
    setData(me); setGroups(g);
    // the payment that falls due first, across every group
    setNext(m.filter((x: any) => x.status === "active").flatMap((x: any) => x.payable.map((p: any) => ({ ...p, stokvel: x.stokvel_name })))
      .sort((x: any, y: any) => x.due_date.localeCompare(y.due_date))[0] ?? null);
  }, []);
  useEffect(() => { load().catch((e) => setError(e.message)); }, [load]);

  async function join(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    try {
      const r = await api("/stokvels/join", { method: "POST", body: { join_code: new FormData(e.currentTarget).get("join_code") } });
      void track("member_joined_stokvel");
      setModal(null); setNotice(r.status === "active" ? `You joined ${r.stokvel_name}.` : `Request sent to ${r.stokvel_name}. An administrator will approve it.`);
      await load();
    } catch (err) { setError(err instanceof ApiError ? err.message : "The request failed."); }
  }
  if (!data) return error ? <Notice tone="error">{error}</Notice> : <Loading />;
  const s = data.score;
  const hasHistory = s.counts.due > 0;

  return (
    <>
      <MoneyHero title={`Sawubona, ${data.user.full_name.split(" ")[0]}`} />
      <section className="panel relative -mt-7 mb-4 p-5 shadow-[0_10px_30px_-14px_rgba(20,16,12,0.35)] sm:mx-8" aria-label="Next payment" data-testid="next-payment">
        {next ? (<>
          <div className="flex items-end justify-between gap-4">
            <div><p className="font-semibold">{next.stokvel}</p><p className="font-serif text-4xl font-semibold">{randShort(next.amount)}</p></div>
            <p className="flex-none text-right text-[15px] text-sage">{next.overdue ? "Was due" : "Due"}<br /><strong className="font-semibold text-ivory">{day(next.due_date)}</strong></p>
          </div>
          <Link href={`/member/contributions?pay=${next.schedule_id}`} className="btn-primary mt-4 min-h-[50px] w-full text-base">Pay with PayShap</Link>
          <Link href={`/member/contributions?pay=${next.schedule_id}&how=cash`} className="mx-auto mt-1 flex min-h-[44px] w-fit items-center text-[15px] font-semibold underline underline-offset-4">I paid cash or EFT</Link>
        </>) : <p className="text-sage">{data.active_memberships ? "You are up to date. Nothing to pay right now." : "Your next payment shows here once you belong to a stokvel."}</p>}
      </section>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:mx-8">
        <button className="btn-quiet tint min-h-[50px] bg-pine text-[15px]" onClick={() => { setError(""); setModal("join"); }}>Join a stokvel</button>
        <Link href="/member/start" className="btn-quiet min-h-[50px] bg-pine text-[15px]">Start a stokvel</Link>
      </div>
      {notice && <div className="mb-6"><Notice tone="success">{notice}</Notice></div>}

      {!hasHistory ? (
        <Empty title="Your index starts with your first verified contribution">
          Join your stokvel with its join code, or register a new group. Once a treasurer or the payment provider verifies a contribution, your record begins.
        </Empty>
      ) : (
        <section className="panel grid items-center gap-8 p-6 md:grid-cols-[auto_1fr] md:p-8" aria-label="Contribution Reliability Index">
          <div className="flex flex-col items-center gap-3">
            <ContributionRing ticks={s.timeline} score={s.score} provisional={s.provisional} size={220} animate />
            <RingLegend />
          </div>
          <div>
            <p className="text-sm text-sage">Contribution Reliability Index <span className="ml-1 inline-block whitespace-nowrap rounded-full border border-line px-2 py-0.5 text-xs text-ivory" data-testid="confidence">{s.confidence[0].toUpperCase() + s.confidence.slice(1)} confidence</span></p>
            <div className="mt-2"><Explanation e={s.explanation} /></div>
            <p className="mt-4 text-xs text-sage">Experimental measure. Not a credit bureau score. <Link href="/member/passport" className="text-lime underline underline-offset-4">See the full breakdown</Link></p>
          </div>
        </section>
      )}

      <section className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8 md:grid-cols-4" aria-label="Summary">
        <Stat label="Total verified contributions" value={rand(data.total_verified)} testid="stat-total" />
        <Stat label="Successful payments" value={data.successful_payments} testid="stat-payments" />
        <Stat label="Paid on time" value={data.on_time_percentage === null ? "No history" : `${data.on_time_percentage}%`} />
        <Stat label="Current monthly commitment" value={rand(data.monthly_commitment)} />
        <Stat label="Participation" value={`${data.participation_months} months`} />
        <Stat label="Active stokvel memberships" value={data.active_memberships} />
        <Stat label="Last verified" value={day(data.last_verified_at)} />
        <Stat label="Passport ID" value={<span className="font-mono text-base">{data.user.passport_id}</span>} />
      </section>

      {hasHistory && (
        <section className="mt-12" aria-label="Verified contributions by month">
          <h2 className="text-2xl">Verified contributions by month</h2>
          <div className="panel mt-4 h-64 p-4" role="img" aria-label={`Bar chart of verified contributions for the last 12 months. ${data.series.filter((m: any) => m.amount > 0).length} months have verified contributions, total ${rand(data.total_verified)}.`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="rgb(var(--line))" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: "rgb(var(--sage))", fontSize: 11 }} tickLine={false} axisLine={{ stroke: "rgb(var(--line))" }}
                  tickFormatter={(m: string) => new Date(`${m}-01`).toLocaleDateString("en-ZA", { month: "short" })} />
                <YAxis tick={{ fill: "rgb(var(--sage))", fontSize: 11 }} tickLine={false} axisLine={false} width={56} tickFormatter={(v: number) => randShort(v)} />
                <Tooltip cursor={{ fill: "rgb(var(--lime) / 0.08)" }} contentStyle={{ background: "rgb(var(--pine))", border: "1px solid rgb(var(--line))", borderRadius: 6, color: "rgb(var(--ivory))", fontSize: 12 }}
                  formatter={(v: any) => [rand(v), "Verified"]} />
                <Bar isAnimationActive={false} dataKey="amount" fill="rgb(var(--lime))" radius={[3, 3, 0, 0]} maxBarSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <section className="mt-12 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl">Your stokvels</h2>
          {groups.length === 0 ? <p className="mt-4 text-sm text-sage">No memberships yet.</p> : (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {groups.map((g) => (
                <li key={g.id} className="flex items-center justify-between gap-4 py-4">
                  <div><p>{g.name}</p><p className="text-sm text-sage">{rand(g.contribution_amount)} {g.frequency} · {g.my_role}</p></div>
                  <Badge status={g.my_status} />
                </li>
              ))}
            </ul>
          )}
          
        </div>
        <div>
          <h2 className="text-2xl">Recent activity</h2>
          {data.recent_activity.length === 0 ? <p className="mt-4 text-sm text-sage">Nothing yet. Your contributions appear here.</p> : (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {data.recent_activity.map((c: any) => (
                <li key={c.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div><p className="text-sm">{rand(c.amount)} to {c.stokvel_name}</p><p className="text-xs text-sage">{c.period_label} · {day(c.paid_at)}</p></div>
                  <Badge status={c.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {modal === "join" && (
        <Modal title="Join a stokvel" onClose={() => setModal(null)}>
          <form onSubmit={join} className="space-y-4">
            <div><label className="label" htmlFor="join_code">Join code from your stokvel</label>
              <input id="join_code" name="join_code" required minLength={4} maxLength={16} className="field font-mono uppercase" placeholder="DEMO1AB" /></div>
            {error && <Notice tone="error">{error}</Notice>}
            <button className="btn-primary">Send join request</button>
          </form>
        </Modal>
      )}
    </>
  );
}
