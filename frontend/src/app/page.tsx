import Link from "next/link";
import { SiteFooter, SiteNav } from "@/components/Shell";
import { HistoryLine, MoneyTheme, NotePanel } from "@/components/Money";
import { PassportCard } from "@/components/PassportCard";
import { LedgerDemo } from "@/components/LedgerDemo";
import { PilotForm } from "@/components/PilotForm";
import { ContributionRing, RingLegend } from "@/components/ContributionRing";
import { KINDS } from "@/lib/kinds";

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

const PATHS = [
  ["I save in a stokvel", "Turn years of on-time contributions into a Passport you own and share on your terms.", "/register", "Create my Passport"],
  ["I run a stokvel", "Track who paid, verify proof and keep one tamper-evident book the whole group trusts.", "/register", "Set up my group"],
  ["I assess credit", "Open consented, ledger-backed Passports for thin-file applicants, with full provenance.", "/register?type=lender", "Request lender access"],
];

/** A heading and a line or two of text under a rule. Most of the page is built from these. */
function Point({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="border-t-2 border-lime pt-4"><h3 className="text-xl font-medium">{title}</h3><p className="mt-2 leading-relaxed text-sage">{children}</p></div>;
}

function Section({ id, title, lead, children, paper = false }: { id: string; title: string; lead?: string; children: React.ReactNode; paper?: boolean }) {
  return (
    <section id={id} className={`border-t border-line ${paper ? "bg-pine" : ""}`}>
      <div className="mx-auto max-w-page px-5 py-16 lg:py-24">
        <h2 className="max-w-3xl text-3xl font-medium sm:text-4xl">{title}</h2>
        {lead && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-sage">{lead}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <MoneyTheme live>
      <SiteNav over />
      <main id="main" className="overflow-x-clip">
        <NotePanel aria-label="Introduction" place="bottom-40 left-1/2 h-64 w-64 -translate-x-1/2 lg:bottom-auto lg:left-auto lg:right-12 lg:top-[47%] lg:h-[min(34rem,42vw)] lg:w-[min(34rem,42vw)] lg:-translate-y-1/2 lg:translate-x-0"
          className="-mt-[4.6rem] flex flex-col pt-[4.6rem] lg:min-h-[min(100svh,54rem)]">
          <div className="mx-auto flex w-full max-w-page flex-1 flex-col justify-center px-5 pb-[19rem] pt-10 lg:py-8">
            <div className="lg:max-w-[52%]">
              <h1 className="text-[2.7rem] font-semibold leading-[1.04] sm:text-6xl sm:leading-[1.02] lg:text-[clamp(3.4rem,5.2vw,4.6rem)]">Your contributions. Your financial identity.</h1>
              <p className="mt-6 max-w-md text-xl leading-relaxed">Make years of responsible stokvel saving visible to the financial system.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/register" className="btn-primary px-6 py-3.5 text-base shadow-none">Explore Your Passport</Link>
                <Link href="/#for-lenders" className="btn-quiet px-6 py-3.5 text-base">For Financial Institutions</Link>
              </div>
              <p className="mt-6 text-sm">A prototype with invented data. Payments are in test mode.</p>
            </div>
          </div>
          <div className="mx-auto w-full max-w-page px-5">
            <HistoryLine className="min-h-[7.5rem] max-w-xl border-t border-line/50 pr-5 pt-4 leading-snug lg:min-h-[5.5rem] lg:text-lg lg:leading-snug" />
          </div>
        </NotePanel>

        <section aria-label="Choose your path" className="bg-pine">
          <ul className="mx-auto grid max-w-page px-5 py-10 md:grid-cols-3 md:divide-x md:divide-line lg:py-14">
            {PATHS.map(([h, t, href, cta]) => (
              <li key={h} className="flex flex-col border-b border-line py-7 last:border-0 md:border-0 md:px-8 md:py-2 md:first:pl-0 md:last:pr-0">
                <h2 className="text-2xl font-medium">{h}</h2>
                <p className="mb-5 mt-2 leading-relaxed text-sage">{t}</p>
                <Link href={href} className="mt-auto self-start font-semibold text-lime underline underline-offset-4 hover:decoration-2">{cta}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="sample-passport" className="border-t border-line">
          <div className="mx-auto grid max-w-page items-center gap-12 px-5 py-16 lg:grid-cols-[1fr_1.05fr] lg:py-24">
            <div>
              <h2 className="text-3xl font-medium sm:text-4xl">From Soweto to Sea Point, the saving is real. Now the record is too.</h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-sage">Each verified contribution is sealed on a ledger and added to a Passport the member owns. The dots on the coin show one seat per contribution period, like the circle a stokvel sits in.</p>
              <ul className="mt-6 max-w-xl divide-y divide-line border-y border-line">
                {["Ledger-verified, never self-reported", "QR authenticity check on every PDF", "Shared only by link, revocable at any time"].map((t) => <li key={t} className="py-3 font-medium">{t}</li>)}
              </ul>
              <div className="mt-6"><RingLegend /></div>
            </div>
            <div>
              <PassportCard p={SAMPLE} animate illustrative />
              <p className="mt-4 text-sm text-sage">Illustrative Passport. The name and figures are invented.</p>
            </div>
          </div>
        </section>

        <Section id="problem" paper title="A savings record the financial system does not see"
          lead="South Africans pay into stokvels every week and every month, often for years. The discipline is real. The record sits in a notebook, a group chat or a treasurer's memory.">
          <div className="grid gap-8 lg:grid-cols-3">
            <Point title="On the member's side">A member contributes on time for years. A lender asks for a credit history and finds little. The saving happened where no record reaches.</Point>
            <Point title="On the stokvel's side">The treasurer tracks payments by hand. Disputes about who paid take time and trust. A lost book loses the history.</Point>
            <Point title="On the lender's side">A lender meets an applicant with a thin file and no way to check a claim of regular saving. A paper statement from a group is hard to trust.</Point>
          </div>
        </Section>

        <Section id="how-it-works" title="How it works" lead="Every verified contribution becomes a sealed record. The records add up to a Passport the member owns.">
          <ol className="grid gap-8 lg:grid-cols-5 lg:gap-6">
            {JOURNEY.map(([h, t], i) => (
              <li key={h} className="flex gap-5 lg:block">
                <span className="coin h-16 w-16" aria-hidden><span className="flex h-full w-full items-center justify-center font-serif text-2xl font-semibold text-[#1B2126]">{i + 1}</span></span>
                <div><h3 className="text-xl font-medium lg:mt-5">{h}</h3><p className="mt-2 leading-relaxed text-sage">{t}</p></div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="for-members" paper title="For members: a record you own"
          lead="The Passport shows what you contributed, how reliably, and why your index has its value. You decide who sees it.">
          <div className="grid items-center gap-12 lg:grid-cols-[auto_1fr] lg:gap-20">
            <div className="flex flex-col items-center gap-5">
              <ContributionRing ticks={SAMPLE_TIMELINE} score={84} size={300} />
              <p className="text-sm text-sage">Illustrative. One dot per contribution period.</p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2">
              <Point title="An index you are able to read">The index breaks into six plain factors. Each one shows its weight and your result. No hidden inputs.</Point>
              <Point title="Misses are not the end">One missed month lowers the index for a time. A recovery restores part of it. A temporary interruption is not treated as a character flaw.</Point>
              <Point title="Share on your terms">Create a link for one lender. Choose what the link shows and when it expires. Cancel it whenever you like.</Point>
              <Point title="See every access">Your consent centre lists who opened your Passport and when. Download your own data at any time.</Point>
            </div>
          </div>
        </Section>

        <Section id="for-stokvels" title="For stokvels: fewer disputes, cleaner books"
          lead="The treasurer sees who paid, who is late and what is outstanding, in one place. Members see the same record.">
          <div className="grid gap-6 lg:grid-cols-2">
            {(["Local", "Professional"] as const).map((side) => (
              <div key={side} className="panel p-6 sm:p-8">
                <h3 className="text-2xl font-medium">{side === "Local" ? "Local groups" : "Professional groups"}</h3>
                <dl className="mt-4 divide-y divide-line">
                  {KINDS[side].map((k) => <div key={k.purpose} className="grid gap-x-6 py-3 sm:grid-cols-[11rem_1fr]"><dt className="font-semibold">{k.name}</dt><dd className="text-sage">{k.text}</dd></div>)}
                </dl>
              </div>
            ))}
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <Point title="Contribution calendar">Each period shows paid, late, missed and outstanding members.</Point>
            <Point title="Three levels of proof">Self-reported, verified by treasurer, or confirmed by the payment provider. Always labelled.</Point>
            <Point title="Roles">Owner, treasurer, administrator and member, each with its own permissions.</Point>
            <Point title="Your money stays yours">The platform records contributions. Funds stay in the group's bank account.</Point>
          </div>
        </Section>

        <Section id="security" paper title="Ledger security and verification"
          lead="Verified contributions are stored in an append-only chain. Each record includes the SHA-256 hash of the record before it.">
          <div className="grid items-start gap-12 lg:grid-cols-[1.2fr_1fr]">
            <LedgerDemo />
            <div className="space-y-7">
              <Point title="Append only">Records are added, never overwritten. A reversal or correction is a new record linked to the original.</Point>
              <Point title="Checkable by anyone signed in">One request recomputes every hash and reports the first record where the chain fails.</Point>
              <Point title="Honest about limits">A hash chain exposes later edits. Someone with full control of the database could rewrite the whole chain, so chain checkpoints are designed for publication to an independent party.</Point>
              <Point title="Protected access">Passwords are hashed with bcrypt. Sharing links are stored as hashes. Every sensitive action is written to an audit log.</Point>
            </div>
          </div>
        </Section>

        <section id="consent" className="tint bg-lime text-forest">
          <div className="mx-auto max-w-page px-5 py-16 lg:py-24">
            <h2 className="max-w-3xl text-3xl font-medium sm:text-4xl">Member ownership and consent</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed">The platform does not sell member data and does not approve or decline credit. Sharing starts with the member, every time.</p>
            <dl className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {[["Choose", "Pick what to share: the index, the explanation, totals, history, memberships."],
                ["Limit", "Set an expiry from 1 to 90 days."],
                ["Watch", "See each time the link is opened, and by which organisation."],
                ["Revoke", "Cancel access in one step. The link stops working at once."]].map(([h, t]) => (
                <div key={h}><dt className="font-serif text-3xl font-medium">{h}</dt><dd className="mt-2 leading-relaxed">{t}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <Section id="for-lenders" title="For lenders: a verifiable signal for thin-file applicants"
          lead="When a member shares a Passport, you see contribution behaviour backed by a ledger, with its provenance, and only the fields the member authorised.">
          <div className="grid items-start gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div className="grid gap-8 sm:grid-cols-2">
              <Point title="Consent first">You open a Passport through a member's link. There is no member directory to browse.</Point>
              <Point title="Authenticity check">Each report carries a verification code and the ledger head hash at the time of issue.</Point>
              <Point title="Explainable">The index ships with its factor breakdown and model version. No black box.</Point>
              <Point title="A documented API">REST endpoints with OpenAPI documentation for pilot integrations.</Point>
            </div>
            <div className="panel p-6 sm:p-8">
              <h3 className="text-2xl font-medium">What the index is, and is not</h3>
              <p className="mt-3 leading-relaxed text-sage">The Contribution Reliability Index describes contribution behaviour inside stokvels. It has not been validated against loan repayment. Treat it as one input beside your own affordability and credit assessment under the National Credit Act.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/register?type=lender" className="btn-primary">Create a lender account</Link>
                <a href="/api/docs" className="btn-quiet">Read the API documentation</a>
              </div>
            </div>
          </div>
        </Section>

        <Section id="faq" paper title="Frequently asked questions">
          <div className="grid gap-x-12 border-t border-line lg:grid-cols-2">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group border-b border-line py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
                  {q}<span className="text-2xl leading-none text-lime transition-transform group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-sage">{a}</p>
              </details>
            ))}
          </div>
        </Section>

        <Section id="pilot" title="Join the pilot programme"
          lead="The next step is a pilot with real stokvels and a lender partner, after legal, security and operational review. Register your interest.">
          <div className="panel max-w-3xl p-6 sm:p-8"><PilotForm /></div>
        </Section>
      </main>
      <SiteFooter />
    </MoneyTheme>
  );
}
