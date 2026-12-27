"use client";
import Link from "next/link";
import { HistoryLine, MoneyTheme, NotePanel, StillSwitch } from "./Money";
import { Logo } from "./ui";

/** Sign in and register: the note on show fills one side, the form sits on the other. On a phone the note is a band at the top. */
export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <MoneyTheme live className="lg:grid lg:grid-cols-[1.05fr_1fr]">
      <NotePanel aria-label="South African money and history" place="right-7 top-14 h-32 w-32 lg:left-1/2 lg:right-auto lg:top-[44%] lg:h-[min(27rem,34vw)] lg:w-[min(27rem,34vw)] lg:-translate-x-1/2 lg:-translate-y-1/2"
        className="flex min-h-[13.5rem] flex-col justify-between px-5 py-5 lg:sticky lg:top-0 lg:h-screen lg:px-10 lg:py-9">
        <Link href="/" className="flex items-center gap-2.5 font-serif text-lg"><Logo /> Stokvel Credit Passport</Link>
        <HistoryLine className="max-w-[13.5rem] text-[15px] leading-snug lg:max-w-md lg:font-serif lg:text-2xl lg:leading-snug" />
      </NotePanel>
      <main id="main" className="mx-auto flex w-full max-w-md flex-col justify-center px-5 py-10 lg:min-h-screen">
        {children}
        <StillSwitch className="mt-8 self-start" />
      </main>
    </MoneyTheme>
  );
}
