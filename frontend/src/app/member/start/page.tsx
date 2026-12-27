"use client";
import Link from "next/link";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { track } from "@/lib/analytics";
import { KINDS } from "@/lib/kinds";
import { MoneyHero } from "@/components/Money";
import { Notice } from "@/components/ui";

type Tab = keyof typeof KINDS;

export default function StartStokvel() {
  const [tab, setTab] = useState<Tab>("Local");
  const [purpose, setPurpose] = useState(KINDS.Local[0].purpose);
  const [made, setMade] = useState<any>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      setMade(await api("/stokvels", { method: "POST", body: { name: f.get("name"), frequency: f.get("frequency"), purpose, contribution_amount: Number(f.get("amount")).toFixed(2) } }));
      void track("stokvel_created", { frequency: String(f.get("frequency")) });
    } catch (err) { setError(err instanceof ApiError ? err.message : "The request failed."); }
    setBusy(false);
  }

  return (
    <>
      <MoneyHero title="Start a stokvel" className="!min-h-[300px] !pb-6" />
      {made ? (
        <section className="panel mt-6 p-6" data-testid="stokvel-created">
          <h2 className="text-2xl">{made.name} is ready</h2>
          <p className="mt-2 text-sage">You are the group owner. Share this join code with your members.</p>
          <p className="mt-4 font-mono text-3xl tracking-widest" data-testid="join-code">{made.join_code}</p>
          <Link href="/stokvel" className="btn-primary mt-6 min-h-[50px] text-base">Open the group</Link>
        </section>
      ) : (
        <form onSubmit={create} className="mt-6 space-y-6">
          <div className="grid grid-cols-2 rounded-2xl border border-line bg-pine p-1" role="group" aria-label="Local or professional">
            {(Object.keys(KINDS) as Tab[]).map((t) => (
              <button key={t} type="button" aria-pressed={t === tab} onClick={() => { setTab(t); setPurpose(KINDS[t][0].purpose); }}
                className={`tint min-h-[46px] rounded-xl font-semibold ${t === tab ? "bg-lime text-forest" : "text-ivory"}`}>{t}</button>
            ))}
          </div>
          <fieldset>
            <legend className="sr-only">Kind of stokvel</legend>
            <div className="grid gap-2.5 md:grid-cols-2">
              {KINDS[tab].map((k) => (
                <label key={k.purpose} className="tint block cursor-pointer rounded-2xl border-2 border-line bg-pine px-4 py-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime has-[:checked]:border-lime">
                  <input type="radio" name="purpose" value={k.purpose} checked={k.purpose === purpose} onChange={() => setPurpose(k.purpose)} className="sr-only" />
                  <span className="block font-semibold">{k.name}</span><span className="block text-[15px] text-sage">{k.text}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 md:grid-cols-3">
            <div><label className="label" htmlFor="name">Group name</label><input id="name" name="name" required minLength={3} maxLength={120} className="field min-h-[48px] text-base" /></div>
            <div><label className="label" htmlFor="amount">Each member pays (rand)</label><input id="amount" name="amount" type="number" inputMode="decimal" min="1" step="0.01" defaultValue="100" required className="field min-h-[48px] text-base" /></div>
            <div><label className="label" htmlFor="frequency">How often</label><select id="frequency" name="frequency" className="field min-h-[48px] text-base"><option value="monthly">Every month</option><option value="weekly">Every week</option></select></div>
          </div>
          {error && <Notice tone="error">{error}</Notice>}
          <button className="btn-primary min-h-[52px] w-full text-base md:w-auto md:px-10" disabled={busy}>{busy ? "Creating" : "Create stokvel"}</button>
        </form>
      )}
    </>
  );
}
