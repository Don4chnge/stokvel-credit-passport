"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { BUSINESS } from "@/lib/business";
import { homeFor, useAuth, User } from "@/lib/auth";
import { MoneyTheme, useMoney } from "./Money";
import { Loading, Logo, SyntheticTag } from "./ui";

export type NavItem = { href: string; label: string };

export function SiteNav() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links: NavItem[] = [
    { href: "/", label: "Home" }, { href: "/#how-it-works", label: "How It Works" }, { href: "/#for-members", label: "For Members" },
    { href: "/#for-stokvels", label: "For Stokvels" }, { href: "/#for-lenders", label: "For Lenders" }, { href: "/#security", label: "Security" },
  ];
  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? "px-3 pt-2" : "px-0 pt-0"}`}>
      <nav className={`mx-auto flex max-w-page items-center justify-between gap-6 px-5 transition-all duration-300 ${scrolled
          ? "rounded-2xl border border-line/80 bg-forest/75 py-2.5 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.9)] backdrop-blur-xl"
          : "border-b border-transparent bg-transparent py-3.5"}`} aria-label="Main">
        <Link href="/" className="flex items-center gap-2.5 whitespace-nowrap font-serif text-lg"><Logo /> Stokvel Credit Passport</Link>
        <div className="hidden items-center gap-0.5 whitespace-nowrap text-sm text-sage xl:flex">
          {links.slice(1).map((l) => <Link key={l.href} href={l.href} className="rounded-full px-3 py-1.5 transition-colors hover:bg-pine hover:text-ivory">{l.label}</Link>)}
        </div>
        <div className="hidden items-center gap-3 whitespace-nowrap xl:flex">
          {user
            ? <Link href={homeFor(user)} className="btn-primary">Open dashboard</Link>
            : <><Link href="/signin" className="btn-quiet">Sign In</Link><Link href="/register" className="btn-primary">Get Started</Link></>}
        </div>
        <button type="button" className="btn-quiet xl:hidden" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>Menu</button>
      </nav>
      {open && (
        <div id="mobile-menu" className="mx-3 mt-2 rounded-2xl border border-line bg-forest/95 px-5 py-4 backdrop-blur-xl xl:hidden">
          <div className="flex flex-col gap-3 text-sage">
            {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="hover:text-ivory">{l.label}</Link>)}
            <div className="mt-2 flex gap-3">
              {user
                ? <Link href={homeFor(user)} className="btn-primary">Open dashboard</Link>
                : <><Link href="/signin" className="btn-quiet">Sign In</Link><Link href="/register" className="btn-primary">Get Started</Link></>}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-page gap-8 px-5 py-12 text-sm text-sage sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5 font-serif text-lg text-ivory"><Logo /> Stokvel Credit Passport</div>
          <p className="mt-3 max-w-xs">A prototype. Not a registered credit bureau, credit provider or financial services provider.</p>
        </div>
        <div><p className="mb-3 text-ivory">Product</p><ul className="space-y-2">
          <li><Link href="/#how-it-works" className="hover:text-ivory">How it works</Link></li>
          <li><Link href="/#security" className="hover:text-ivory">Ledger security</Link></li>
          <li><Link href="/#pilot" className="hover:text-ivory">Pilot programme</Link></li>
          <li><a href="/api/docs" className="hover:text-ivory">API documentation</a></li></ul></div>
        <div><p className="mb-3 text-ivory">Legal and privacy</p><ul className="space-y-2">
          <li><Link href="/privacy" className="hover:text-ivory">Privacy policy</Link></li>
          <li><Link href="/terms" className="hover:text-ivory">Terms of service</Link></li>
          <li><Link href="/refunds" className="hover:text-ivory">Refund policy</Link></li>
          <li><Link href="/cookies" className="hover:text-ivory">Cookie policy</Link></li>
          <li><Link href="/legal" className="hover:text-ivory">Regulatory status and licences</Link></li></ul></div>
        <div><p className="mb-3 text-ivory">Business details</p><ul className="space-y-2" data-testid="footer-business">
          <li>{BUSINESS.operator}</li><li>{BUSINESS.registration}</li><li>{BUSINESS.address}</li><li>{BUSINESS.email}</li></ul></div>
      </div>
      <div className="border-t border-line px-5 py-5 text-center text-xs text-sage/70">
        Every figure, name and organisation shown in this prototype is synthetic. Payments run in TEST MODE.
      </div>
    </footer>
  );
}

const ICON = {
  home: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />,
  pay: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></>,
  passport: <><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M9 17h6" /></>,
  group: <><circle cx="12" cy="5" r="2.2" /><circle cx="5" cy="13" r="2.2" /><circle cx="19" cy="13" r="2.2" /><circle cx="12" cy="19" r="2.2" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
};
const Icon = ({ name }: { name: keyof typeof ICON }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden>{ICON[name]}</svg>
);
const TABS: { href: string; label: string; icon: keyof typeof ICON }[] = [
  { href: "/member", label: "Home", icon: "home" }, { href: "/member/contributions", label: "Pay", icon: "pay" },
  { href: "/member/passport", label: "Passport", icon: "passport" }, { href: "/stokvel", label: "Group", icon: "group" },
];

/** Moving content needs a way to stop it. This lives in the menu, out of the way of the notes. */
function StillSwitch() {
  const { paused, setPaused } = useMoney();
  return <button type="button" className="mt-3 block text-sm text-sage underline-offset-4 hover:text-ivory hover:underline" onClick={() => setPaused(!paused)}>{paused ? "Let the notes move" : "Keep the notes still"}</button>;
}

/** `live` is the member and treasurer look: notes that change by themselves, and tabs along the bottom on a phone. */
export function PortalShell({ title, nav, allow, live = false, children }:
  { title: string; nav: NavItem[]; allow: (u: User) => boolean; live?: boolean; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/signin?next=${encodeURIComponent(path)}`);
    else if (!allow(user)) router.replace(homeFor(user));
  }, [user, loading, allow, router, path]);
  useEffect(() => setOpen(false), [path]);

  if (loading || !user || !allow(user)) return <MoneyTheme><div className="mx-auto max-w-page px-5"><Loading label="Checking your session" /></div></MoneyTheme>;

  const active = (href: string) => (href === nav[0].href ? path === href : path.startsWith(href));
  const tabActive = (href: string) => (href === "/member" ? path === href : path.startsWith(href));
  const item = (href: string, label: string, on = false) => (
    <li key={href}>
      <Link href={href} onClick={() => setOpen(false)} aria-current={on ? "page" : undefined}
        className={`tint block rounded-lg px-3 py-2.5 text-[15px] ${on ? "bg-lime font-semibold text-forest" : "text-sage hover:text-ivory"}`}>{label}</Link>
    </li>
  );
  return (
    <MoneyTheme live={live} className="lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className={live
        ? `${open ? "fixed" : "hidden"} inset-x-0 bottom-[69px] z-40 max-h-[75vh] overflow-y-auto rounded-t-3xl border border-line bg-pine pt-3 shadow-2xl lg:sticky lg:bottom-auto lg:top-0 lg:block lg:h-screen lg:max-h-none lg:rounded-none lg:border-0 lg:border-r lg:pt-0 lg:shadow-none`
        : "border-b border-line bg-pine lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r"}>
        <div className={`items-center justify-between gap-3 px-5 py-4 ${live ? "hidden lg:flex" : "flex"}`}>
          <Link href="/" className="flex items-center gap-2.5 font-serif"><Logo size={22} /> Credit Passport</Link>
          {!live && <button type="button" className="btn-quiet px-3 py-1.5 lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>}
        </div>
        <div className={`${open ? "block" : "hidden"} px-3 pb-4 lg:block`} id="portal-menu">
          <p className="px-3 pb-2 pt-2 text-xs text-sage">{title}</p>
          <nav aria-label={title}><ul className="space-y-1">{nav.map((n) => item(n.href, n.label, active(n.href)))}</ul></nav>
          {user.role === "member" && (
            <div className="mt-4 border-t border-line pt-3">
              <p className="px-3 pb-2 text-xs text-sage">Switch workspace</p>
              <ul className="space-y-1">{item("/member", "My Passport")}{item("/stokvel", "Stokvel management")}</ul>
            </div>
          )}
          <div className="mt-4 border-t border-line px-3 pt-4 text-sm">
            <p className="truncate text-ivory" data-testid="current-user">{user.full_name}</p>
            <p className="truncate text-xs text-sage">{user.organisation_name || user.email}</p>
            {user.is_synthetic && <SyntheticTag className="mt-2" />}
            {live && <StillSwitch />}
            <button type="button" className="mt-3 block text-sm text-sage underline-offset-4 hover:text-ivory hover:underline"
              onClick={async () => { await api("/auth/logout", { method: "POST" }).catch(() => {}); window.location.assign("/"); }}>Sign out</button>
          </div>
        </div>
      </aside>
      <main id="main" className={`min-w-0 px-5 py-8 sm:px-8 lg:px-10 lg:py-10 ${live ? "pb-28 lg:pb-10" : ""}`}><div className="mx-auto max-w-5xl">{children}</div></main>
      {live && (
        <div className="fixed inset-x-0 bottom-0 z-40 grid h-[70px] grid-cols-5 border-t border-line bg-pine lg:hidden" role="navigation" aria-label="Quick links">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} aria-current={tabActive(t.href) ? "page" : undefined}
              className={`tint flex flex-col items-center justify-center gap-0.5 text-[13px] ${tabActive(t.href) ? "font-semibold text-lime" : "text-sage"}`}><Icon name={t.icon} />{t.label}</Link>
          ))}
          <button type="button" aria-expanded={open} aria-controls="portal-menu" onClick={() => setOpen(!open)} className="flex flex-col items-center justify-center gap-0.5 text-[13px] text-sage"><Icon name="menu" />Menu</button>
        </div>
      )}
    </MoneyTheme>
  );
}
