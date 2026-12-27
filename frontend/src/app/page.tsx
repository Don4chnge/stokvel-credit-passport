import Link from "next/link";
import { SiteFooter, SiteNav } from "@/components/Shell";
import { PassportCard } from "@/components/PassportCard";
import { CityScenes } from "@/components/CityScenes";
import { LedgerDemo } from "@/components/LedgerDemo";
import { PilotForm } from "@/components/PilotForm";
import { ContributionRing, RingLegend } from "@/components/ContributionRing";
import { CountUp, Eyebrow, Reveal, SpotlightCard, TiltCard } from "@/components/Fx";

const SAMPLE_TIMELINE = ["on_time", "on_time", "on_time", "on_time", "missed", "on_time", "on_time", "on_time", "late", "on_time", "on_time", "on_time"].map((state) => ({ state }));
const SAMPLE = {
  member_name: "Nomvula Dlamini", passport_id: "SCP-7K4M-X2PD", verification_code: "PV3F9A21C07B", is_synthetic: true,
  last_verified_at: "2026-10-25T09:00:00Z", generated_at: "2026-11-02T09:00:00Z",
  index: { score: 84, provisional: false, confidence: "medium", model_version: "cri-1.1.0", timeline: SAMPLE_TIMELINE },
  totals: { total_verified: "5500.00", verified_count: 11, on_time_percentage: 83.3, participation_months: 12 },
};

const JOURNEY = [
  ["Register the group", "A stokvel sets its contribution amount and schedule, then invites its members."],
  ["Contribute", "A member pays by PayShap Request or records a payment made another way."],
  ["Verify", "The payment provider confirms the payment, or the treasurer checks it against the group account."],
  ["Seal on the ledger", "Each verified contribution joins a hash chain. Later edits are detectable."],
  ["Carry your Passport", "The member's record updates. The member decides who sees it and for how long."],
];

const FAQ = [
  ["Is the Contribution Reliability Index a credit score?", "No. The index is an experimental measure of contribution behaviour, from 0 to 100. A credit bureau did not produce it, and it does not guarantee approval for credit. A lender decides how much weight to give it."],
  ["Who owns the Passport?", "The member. Nobody sees a Passport unless the member creates a sharing link. Each link has an expiry date, lists exactly what is shared, and the member cancels it at any time."],
  ["How does a contribution become verified?", "Two ways. A payment provider confirms the payment, or the stokvel treasurer checks it against the group account. A screenshot or a member's own entry is never enough."],
  ["What happens when a record is wrong?", "The member reports it. The treasurer reviews. A verified record is never edited. A correction or reversal is added as a new linked record, so the history stays complete."],
  ["Does the index use my age, gender or race?", "No. The index reads contribution behaviour only: dates, amounts paid, misses and recoveries. A separate audit checks whether outcomes differ between groups."],
  ["What does it cost?", "Nothing. There are no sign-up, subscription or transaction fees, and no charge for sharing a Passport. If a fee is ever introduced, the full price is shown before you agree to anything."],
  ["Are real payments processed?", "Not in this prototype. Payments run in TEST MODE. Live PayShap Request needs an authorised payment provider account."],
  ["Is my stokvel's money held by the platform?", "No. The platform records and verifies contributions. The money stays in the stokvel's own bank account."],
];

/* Inline stroke icons (Lucide-style geometry) so the page needs no icon package. */
const I = {
  user: <path d="M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" />,
  users: <path d="M16 21a6 6 0 0 0-12 0M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21a6 6 0 0 0-4-5.6M16 3.2a4 4 0 0 1 0 7.6" />,
  bank: <path d="M3 21h18M4 10h16M12 3 3 8h18l-9-5ZM6 10v8M10 10v8M14 10v8M18 10v8" />,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10ZM9 12l2 2 4-4" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  eye: <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />,
  book: <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14ZM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />,
  cal: <path d="M3 9h18M8 3v4M16 3v4M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />,
  layers: <path d="m12 2 10 5-10 5L2 7l10-5ZM2 17l10 5 10-5M2 12l10 5 10-5" />,
  key: <path d="M15 7a4 4 0 1 1-3.5 6L4 20.5V17h3v-3h3l1.5-1.5A4 4 0 0 1 15 7Z" />,
  wallet: <path d="M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-2M16 12h5v4h-5a2 2 0 0 1 0-4Z" />,
  check: <path d="m5 12 5 5L20 7" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  code: <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />,
};
function Icon({ d, className = "h-5 w-5" }: { d: React.ReactNode; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>{d}</svg>;
}
function IconChip({ d }: { d: React.ReactNode }) {
  return <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-lime/25 bg-lime/[0.07] text-lime"><Icon d={d} /></span>;
}

function Section({ id, eyebrow, title, lead, children, tone = "", center = false }:
  { id?: string; eyebrow?: string; title: string; lead?: string; children: React.ReactNode; tone?: string; center?: boolean }) {
  return (
    <section id={id} className={`relative border-t border-line/70 ${tone}`}>
      <div className="mx-auto max-w-page px-5 py-20 lg:py-28">
        <Reveal className={`max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
          {eyebrow && <p className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-copper">{eyebrow}</p>}
          <h2 className="text-3xl sm:text-4xl">{title}</h2>
          {lead && <p className="mt-5 text-lg leading-relaxed text-sage">{lead}</p>}
        </Reveal>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <SiteNav />
      <main id="main" className="overflow-x-clip">
        {/* Hero: animated South African skylines */}
        <section className="relative isolate -mt-[4.6rem] flex min-h-[700px] flex-col justify-center overflow-hidden pt-[4.6rem] lg:min-h-screen" aria-label="Introduction">
          <CityScenes />
          <div className="aurora -left-40 top-10 h-[28rem] w-[28rem] bg-lime/20" aria-hidden />
          <div className="aurora -right-32 top-40 h-[22rem] w-[22rem] bg-copper/25" aria-hidden />
          <div className="pointer-events-none relative z-10 mx-auto w-full max-w-page px-5 pb-[19rem] pt-14 lg:pb-32 lg:pt-12">
            <div className="pointer-events-auto max-w-3xl">
              <Reveal><Eyebrow>Prototype · Synthetic data · Test-mode payments</Eyebrow></Reveal>
              <Reveal delay={0.08}>
                <h1 className="mt-6 text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-[4.6rem]">Your contributions.<br className="hidden sm:block" /> <span className="text-shine italic">Your financial identity.</span></h1>
              </Reveal>
              <Reveal delay={0.16}>
                <p className="mt-6 max-w-xl text-xl leading-relaxed text-ivory/80">Make years of responsible stokvel saving visible to the financial system.</p>
              </Reveal>
              <Reveal delay={0.24}>
                <div className="mt-9 flex flex-wrap gap-3">
                  <Link href="/register" className="btn-primary group px-6 py-3.5 text-[15px]">Explore Your Passport<Icon d={I.arrow} className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></Link>
                  <Link href="/#for-lenders" className="btn-quiet bg-forest/50 px-6 py-3.5 text-[15px] backdrop-blur-md">For Financial Institutions</Link>
                </div>
              </Reveal>
              <Reveal delay={0.32}>
                <p className="mt-8 max-w-md border-l-2 border-copper pl-4 font-serif text-lg italic text-ivory/90">
                  Years of responsible stokvel saving should count for something.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Proof strip */}
        <section aria-label="The prototype in numbers" className="relative z-10 border-y border-line/70 bg-deep/70 backdrop-blur">
          <dl className="mx-auto grid max-w-page grid-cols-2 divide-line/70 px-5 lg:grid-cols-4 lg:divide-x">
            {[
              [<CountUp key="a" to={333} />, "automated tests passing"],
              [<CountUp key="b" to={2160} />, "ledger events, hash-chained"],
              [<><CountUp key="c" to={20} />/20</>, "security checklist items"],
              [<>R0</>, "fees for members"],
            ].map(([v, l], i) => (
              <div key={i} className="flex flex-col-reverse px-2 py-7 lg:px-8">
                <dt className="mt-1 text-sm text-sage">{l}</dt>
                <dd className="font-serif text-3xl text-ivory sm:text-4xl">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Path selection */}
        <section aria-label="Choose your path" className="relative">
          <div className="mx-auto grid max-w-page gap-4 px-5 pt-20 md:grid-cols-3">
            {[
              [I.user, "I save in a stokvel", "Turn years of on-time contributions into a Passport you own and share on your terms.", "/register", "Create my Passport"],
              [I.users, "I run a stokvel", "Track who paid, verify proof and keep one tamper-evident book the whole group trusts.", "/register", "Set up my group"],
              [I.bank, "I assess credit", "Open consented, ledger-backed Passports for thin-file applicants, with full provenance.", "/register?type=lender", "Request lender access"],
            ].map(([icon, h, t, href, cta], i) => (
              <Reveal key={h as string} delay={i * 0.08}>
                <SpotlightCard className="h-full p-7">
                  <IconChip d={icon} />
                  <h2 className="mt-5 text-2xl">{h}</h2>
                  <p className="mt-2 leading-relaxed text-sage">{t}</p>
                  <Link href={href as string} className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-lime">
                    {cta}<Icon d={I.arrow} className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="sample-passport" className="relative">
          <div className="aurora right-0 top-1/3 h-[26rem] w-[26rem] bg-lime/10" aria-hidden />
          <div className="mx-auto grid max-w-page items-center gap-14 px-5 py-20 lg:grid-cols-[1fr_1.05fr] lg:py-28">
            <Reveal>
              <p className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-copper">The Passport</p>
              <h2 className="text-3xl sm:text-[2.7rem] sm:leading-[1.1]">From Soweto to Sea Point, the saving is real. Now the record is too.</h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-sage">Each verified contribution is sealed on a ledger and added to a Passport the member owns. The ring shows one seat per contribution period, like the circle a stokvel sits in.</p>
              <ul className="mt-7 space-y-3 text-ivory/90">
                {["Ledger-verified, never self-reported", "QR authenticity check on every PDF", "Shared only by link, revocable at any time"].map((t) => (
                  <li key={t} className="flex items-center gap-3"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime/15 text-lime"><Icon d={I.check} className="h-3.5 w-3.5" /></span>{t}</li>
                ))}
              </ul>
              <div className="mt-7"><RingLegend /></div>
            </Reveal>
            <Reveal delay={0.1} className="relative">
              <div className="absolute -inset-6 rounded-[28px] bg-gradient-to-tr from-lime/15 via-transparent to-copper/15 blur-2xl" aria-hidden />
              <TiltCard className="relative">
                <PassportCard p={SAMPLE} animate illustrative />
              </TiltCard>
              <div className="float-a absolute -left-4 -top-5 hidden rounded-xl border border-line bg-forest/90 px-3.5 py-2.5 shadow-2xl backdrop-blur sm:block" aria-hidden>
                <p className="font-mono text-[10px] uppercase tracking-wider text-sage">Contribution sealed</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ivory"><span className="h-1.5 w-1.5 rounded-full bg-lime" />+ R500.00 · block #2160</p>
              </div>
              <div className="float-b absolute -bottom-6 -right-3 hidden rounded-xl border border-line bg-forest/90 px-3.5 py-2.5 shadow-2xl backdrop-blur sm:block" aria-hidden>
                <p className="font-mono text-[10px] uppercase tracking-wider text-sage">Hash chain</p>
                <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm text-lime"><Icon d={I.shield} className="h-4 w-4" />intact · 9f3a…c07b</p>
              </div>
              <p className="relative mt-4 text-xs text-sage">Illustrative Passport. The name and figures are invented.</p>
            </Reveal>
          </div>
        </section>

        <Section id="problem" eyebrow="The gap" title="A savings record the financial system does not see"
          lead="South Africans pay into stokvels every week and every month, often for years. The discipline is real. The record sits in a notebook, a group chat or a treasurer's memory.">
          <div className="grid gap-4 lg:grid-cols-3">
            {[[I.user, "On the member's side", "A member contributes on time for years. A lender asks for a credit history and finds little. The saving happened where no record reaches."],
              [I.book, "On the stokvel's side", "The treasurer tracks payments by hand. Disputes about who paid take time and trust. A lost book loses the history."],
              [I.bank, "On the lender's side", "A lender meets an applicant with a thin file and no way to check a claim of regular saving. A paper statement from a group is hard to trust."]].map(([icon, h, t], i) => (
              <Reveal key={h as string} delay={i * 0.08}>
                <SpotlightCard className="h-full p-7">
                  <IconChip d={icon} />
                  <h3 className="mt-5 text-xl">{h}</h3>
                  <p className="mt-3 leading-relaxed text-sage">{t}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="how-it-works" eyebrow="Five steps" title="How it works"
          lead="Every verified contribution becomes a sealed record. The records add up to a Passport the member owns.">
          <div className="relative">
          <div className="absolute left-0 right-0 top-[2.15rem] hidden h-px bg-gradient-to-r from-lime/0 via-lime/50 to-lime/0 lg:block" aria-hidden />
          <ol className="relative grid gap-4 lg:grid-cols-5">
            {JOURNEY.map(([h, t], i) => (
              <li key={h} className="relative">
                <Reveal delay={i * 0.08} className="h-full">
                  <SpotlightCard className="h-full p-6">
                    <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full border border-lime/50 bg-forest font-mono text-sm text-lime shadow-[0_0_20px_-4px_rgba(198,230,107,0.6)]">{i + 1}</span>
                    <p className="mt-4 font-mono text-xs text-sage">Step {i + 1} of 5</p>
                    <h3 className="mt-1.5 text-xl">{h}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-sage">{t}</p>
                  </SpotlightCard>
                </Reveal>
              </li>
            ))}
          </ol>
          </div>
        </Section>

        <Section id="for-members" eyebrow="For members" title="For members: a record you own"
          lead="The Passport shows what you contributed, how reliably, and why your index has its value. You decide who sees it.">
          <div className="grid gap-4 lg:grid-cols-3">
            <Reveal className="lg:row-span-2">
              <SpotlightCard className="flex h-full flex-col items-center justify-center gap-5 p-8">
                <ContributionRing ticks={SAMPLE_TIMELINE} score={84} size={240} />
                <RingLegend />
                <p className="text-xs text-sage">Illustrative. One seat per contribution period.</p>
              </SpotlightCard>
            </Reveal>
            {[[I.layers, "An index you are able to read", "The index breaks into six plain factors. Each one shows its weight and your result. No hidden inputs."],
              [I.cal, "Misses are not the end", "One missed month lowers the index for a time. A recovery restores part of it. A temporary interruption is not treated as a character flaw."],
              [I.link, "Share on your terms", "Create a link for one lender. Choose what the link shows and when it expires. Cancel it whenever you like."],
              [I.eye, "See every access", "Your consent centre lists who opened your Passport and when. Download your own data at any time."]].map(([icon, h, t], i) => (
              <Reveal key={h as string} delay={i * 0.06}>
                <SpotlightCard className="h-full p-7">
                  <IconChip d={icon} />
                  <h3 className="mt-5 text-xl">{h}</h3>
                  <p className="mt-2 leading-relaxed text-sage">{t}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="for-stokvels" eyebrow="For stokvels" title="For stokvels: fewer disputes, cleaner books"
          lead="The treasurer sees who paid, who is late and what is outstanding, in one place. Members see the same record.">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[[I.cal, "Contribution calendar", "Each period shows paid, late, missed and outstanding members."],
              [I.shield, "Three levels of proof", "Self-reported, verified by treasurer, or confirmed by the payment provider. Always labelled."],
              [I.users, "Roles", "Owner, treasurer, administrator and member, each with its own permissions."],
              [I.wallet, "Your money stays yours", "The platform records contributions. Funds stay in the group's bank account."]].map(([icon, h, t], i) => (
              <Reveal key={h as string} delay={i * 0.06}>
                <SpotlightCard className="h-full p-6"><IconChip d={icon} /><h3 className="mt-5 text-lg">{h}</h3><p className="mt-2 text-sm leading-relaxed text-sage">{t}</p></SpotlightCard>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="security" eyebrow="Tamper-evident" title="Ledger security and verification" tone="bg-deep/40"
          lead="Verified contributions are stored in an append-only chain. Each record includes the SHA-256 hash of the record before it.">
          <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative grid items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
            <Reveal><div className="rounded-2xl border border-line bg-forest/60 p-1.5 shadow-[0_30px_80px_-40px_rgba(198,230,107,0.35)] backdrop-blur"><LedgerDemo /></div></Reveal>
            <div className="space-y-3">
              {[[I.layers, "Append only", "Records are added, never overwritten. A reversal or correction is a new record linked to the original."],
                [I.check, "Checkable by anyone signed in", "One request recomputes every hash and reports the first record where the chain fails."],
                [I.eye, "Honest about limits", "A hash chain exposes later edits. Someone with full control of the database could rewrite the whole chain, so chain checkpoints are designed for publication to an independent party."],
                [I.key, "Protected access", "Passwords are hashed with bcrypt. Sharing links are stored as hashes. Every sensitive action is written to an audit log."]].map(([icon, h, t], i) => (
                <Reveal key={h as string} delay={i * 0.06}>
                  <SpotlightCard className="flex gap-4 p-5">
                    <span className="mt-0.5 text-lime"><Icon d={icon} /></span>
                    <div><h3 className="text-lg">{h}</h3><p className="mt-1.5 text-sm leading-relaxed text-sage">{t}</p></div>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>
          </div>
        </Section>

        <Section id="consent" eyebrow="Consent, always" title="Member ownership and consent" center
          lead="The platform does not sell member data and does not approve or decline credit. Sharing starts with the member, every time.">
          <div className="relative grid gap-4 md:grid-cols-4">
            {[["Choose", "Pick what to share: the index, the explanation, totals, history, memberships."],
              ["Limit", "Set an expiry from 1 to 90 days."],
              ["Watch", "See each time the link is opened, and by which organisation."],
              ["Revoke", "Cancel access in one step. The link stops working at once."]].map(([h, t], i) => (
              <Reveal key={h} delay={i * 0.08}>
                <SpotlightCard className="h-full p-6 text-left">
                  <p className="font-mono text-xs text-sage">0{i + 1}</p>
                  <p className="mt-3 font-serif text-3xl text-lime">{h}</p>
                  <p className="mt-2 text-sm leading-relaxed text-sage">{t}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="for-lenders" eyebrow="For lenders" title="For lenders: a verifiable signal for thin-file applicants"
          lead="When a member shares a Passport, you see contribution behaviour backed by a ledger, with its provenance, and only the fields the member authorised.">
          <div className="grid gap-10 lg:grid-cols-2">
            <ul className="grid gap-3 sm:grid-cols-2">
              {[[I.key, "Consent first", "You open a Passport through a member's link. There is no member directory to browse."],
                [I.shield, "Authenticity check", "Each report carries a verification code and the ledger head hash at the time of issue."],
                [I.layers, "Explainable", "The index ships with its factor breakdown and model version. No black box."],
                [I.code, "A documented API", "REST endpoints with OpenAPI documentation for pilot integrations."]].map(([icon, h, t], i) => (
                <li key={h as string}>
                  <Reveal delay={i * 0.06} className="h-full">
                    <SpotlightCard className="h-full p-6"><IconChip d={icon} /><h3 className="mt-4 text-lg">{h}</h3><p className="mt-1.5 text-sm leading-relaxed text-sage">{t}</p></SpotlightCard>
                  </Reveal>
                </li>
              ))}
            </ul>
            <Reveal delay={0.1}>
              <div className="relative h-full overflow-hidden rounded-[18px] border border-copper/40 bg-gradient-to-br from-pine to-deep p-8">
                <div className="aurora -right-20 -top-20 h-64 w-64 bg-copper/30" aria-hidden />
                <p className="relative font-mono text-xs uppercase tracking-[0.18em] text-copper">Read this first</p>
                <p className="relative mt-3 font-serif text-2xl">What the index is, and is not</p>
                <p className="relative mt-3 leading-relaxed text-sage">The Contribution Reliability Index describes contribution behaviour inside stokvels. It has not been validated against loan repayment. Treat it as one input beside your own affordability and credit assessment under the National Credit Act.</p>
                <div className="relative mt-7 flex flex-wrap gap-3">
                  <Link href="/register?type=lender" className="btn-primary">Create a lender account</Link>
                  <a href="/api/docs" className="btn-quiet">Read the API documentation</a>
                </div>
              </div>
            </Reveal>
          </div>
        </Section>

        <Section id="faq" eyebrow="Questions" title="Frequently asked questions">
          <div className="grid gap-3 lg:grid-cols-2">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-2xl border border-line bg-pine/30 px-6 py-5 transition-colors open:border-lime/30 open:bg-pine/60 hover:border-sage/40">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg">
                  {q}<span className="flex h-7 w-7 flex-none items-center justify-center rounded-full border border-line text-sage transition-transform group-open:rotate-45 group-open:border-lime/50 group-open:text-lime" aria-hidden>+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-sage">{a}</p>
              </details>
            ))}
          </div>
        </Section>

        <Section id="pilot" eyebrow="What comes next" title="Join the pilot programme"
          lead="The next step is a pilot with real stokvels and a lender partner, after legal, security and operational review. Register your interest.">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-pine/80 to-deep p-6 sm:p-10">
            <div className="aurora -left-24 -top-24 h-72 w-72 bg-lime/15" aria-hidden />
            <div className="seat-field pointer-events-none absolute inset-0" aria-hidden />
            <div className="relative max-w-3xl"><PilotForm /></div>
          </div>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
