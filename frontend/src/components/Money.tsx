"use client";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { EVERY_MS, inkVars, NOTE_WAVES, notePaths, Scene, SCENES, STEADY, themeVars } from "@/lib/money";

type Ctx = { live: boolean; index: number; previous: number | null; scene: Scene; paused: boolean; setPaused: (v: boolean) => void; hold: (v: boolean) => void };
const MoneyContext = createContext<Ctx>({ live: false, index: 0, previous: null, scene: SCENES[0], paused: false, setPaused: () => {}, hold: () => {} });
export const useMoney = () => useContext(MoneyContext);

let last = 0; // moving between portals carries on from the same note

/** Sets the page colours from the note on show. With `live`, the notes and coins change by themselves. */
export function MoneyTheme({ live = false, className = "", children }: { live?: boolean; className?: string; children: React.ReactNode }) {
  const still = useReducedMotion();
  const [{ index, previous }, setShown] = useState<{ index: number; previous: number | null }>({ index: live ? last : STEADY, previous: null });
  const [paused, setPausedState] = useState(false);
  const held = useRef(false);

  useEffect(() => { try { setPausedState(window.localStorage.getItem("scp_notes") === "still"); } catch { /* storage blocked */ } }, []);
  useEffect(() => {
    if (!live || paused || still) return;
    const timer = setInterval(() => {
      if (held.current || document.hidden) return;
      setShown((s) => { last = (s.index + 1) % SCENES.length; return { index: last, previous: s.index }; });
    }, EVERY_MS);
    return () => clearInterval(timer);
  }, [live, paused, still]);

  const value = useMemo<Ctx>(() => ({
    live, index, previous, scene: SCENES[index], paused, hold: (v) => { held.current = v; },
    setPaused: (v) => { setPausedState(v); try { window.localStorage.setItem("scp_notes", v ? "still" : "moving"); } catch { /* storage blocked */ } },
  }), [live, index, previous, paused]);
  return (
    <MoneyContext.Provider value={value}>
      <div className={`money min-h-screen bg-forest text-ivory ${className}`} style={themeVars(SCENES[index])} data-testid="money-theme" data-note={SCENES[index].value}>{children}</div>
    </MoneyContext.Provider>
  );
}

function Coin({ value, className }: { value: string; className: string }) {
  return (
    <div className={`overflow-hidden rounded-full shadow-[0_10px_24px_rgba(0,0,0,0.5)] ${className}`} style={{ background: "repeating-conic-gradient(#6F7880 0deg 1.2deg, #F4F6F8 1.2deg 2.4deg)" }}>
      <div className="absolute inset-[3.3%] rounded-full" style={{ background: "linear-gradient(140deg, #FFFFFF, #8D969D 45%, #D9DEE1 60%, #747E86)" }} />
      <div className="absolute inset-[7.6%] rounded-full" style={{ boxShadow: "inset 0 3px 7px rgba(40,48,54,.65), inset 0 -2px 4px #fff",
        background: "repeating-radial-gradient(circle, rgba(255,255,255,.22) 0 1px, rgba(90,100,108,.10) 1px 2.5px), conic-gradient(from 210deg, #C3C9CE, #FFFFFF 12%, #B4BBC1 24%, #E9ECEE 38%, #A9B1B8 50%, #F9FAFB 63%, #BCC3C8 76%, #EDF0F2 88%, #C3C9CE)" }} />
      <svg viewBox="0 0 184 184" className="absolute inset-0 h-full w-full">
        <circle cx="92" cy="92" r="70" fill="none" stroke="#5F6870" strokeWidth="3" strokeLinecap="round" strokeDasharray=".1 7.22" />
        <circle cx="92.7" cy="92.9" r="70" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeDasharray=".1 7.22" />
        <g textAnchor="middle" className="font-serif" fontWeight="600" fontSize="74">
          <text x="93.6" y="119.8" fill="#4C555C">{value}</text><text x="90.8" y="116.6" fill="#FFFFFF">{value}</text><text x="92" y="118" fill="#A9B2B8">{value}</text>
        </g>
      </svg>
      <span className="shine" />
    </div>
  );
}

/** One note or coin drawn across a whole panel. `place` positions the rosette or coin inside it. */
function WideArt({ s, place }: { s: Scene; place: string }) {
  const p = useMemo(() => (s.coin ? null : notePaths(s.value)), [s]);
  return (
    <>
      {!s.coin && <svg viewBox="0 0 1120 300" preserveAspectRatio="xMidYMid slice" fill="none" stroke={s.line} strokeWidth=".55" className="absolute inset-0 h-full w-full opacity-25 sm:opacity-40"><path d={NOTE_WAVES} /></svg>}
      <div className="relative mx-auto h-full max-w-page">
        <div className={`absolute ${place}`}>
          {p ? (
            <svg viewBox="156 14 256 256" fill="none" className="h-full w-full overflow-visible">
              <circle cx="284" cy="142" r="104" fill={s.deep} fillOpacity=".38" />
              <path d={p.outer} stroke={s.line} strokeWidth=".45" opacity=".8" /><path d={p.middle} stroke={s.line} strokeWidth=".5" /><path d={p.inner} stroke="#fff" strokeWidth=".5" opacity=".9" />
              <circle cx="284" cy="142" r="33" fill={s.deep} stroke={s.line} strokeWidth=".6" />
              <text x="284" y={s.value.length > 3 ? 149 : 151} textAnchor="middle" className="font-serif" fontWeight="600" fontSize={s.value.length > 3 ? 20 : 26} fill="#fff">{s.value}</text>
            </svg>
          ) : (
            <>
              <svg viewBox="0 0 600 600" fill="none" stroke={s.line} strokeWidth=".6" className="absolute -inset-[62%] h-[224%] w-[224%] opacity-40">
                {Array.from({ length: 13 }, (_, i) => <circle key={i} cx="300" cy="300" r={140 + i * 13} />)}
              </svg>
              <Coin value={s.value} className="absolute inset-[4%]" />
            </>
          )}
        </div>
      </div>
      {!s.coin && <div data-testid="note-thread" className="absolute inset-y-0 right-0.5 w-[7px] opacity-85 xl:right-6 xl:w-2.5" style={{ background: "repeating-linear-gradient(180deg, #F7F9FA 0 9px, #9AA3AA 13px, #E3E7EA 17px, rgba(255,255,255,0) 18px 26px)" }} />}
    </>
  );
}

/** A panel filled by the note on show. Its text, links and buttons take the ink of that note. */
export function NotePanel({ place, className = "", children, ...rest }: { place: string; children: React.ReactNode } & React.ComponentProps<"section">) {
  const { index, previous, scene } = useMoney();
  const layers = previous === null || previous === index ? [index] : [previous, index];
  return (
    <section data-testid="note-panel" {...rest} className={`relative isolate overflow-hidden text-ivory ${className}`} style={{ ...inkVars(scene), backgroundColor: scene.coin ? "#C9CFD4" : scene.main }}>
      <div aria-hidden className="absolute inset-0 -z-10">
        {layers.map((k) => <div key={k} className={`absolute inset-0 overflow-hidden ${k === index && previous !== null ? "scene-in" : ""}`} style={{ background: SCENES[k].background }}><WideArt s={SCENES[k]} place={place} /></div>)}
      </div>
      {children}
    </section>
  );
}

export function HistoryLine({ className = "" }: { className?: string }) {
  const { scene } = useMoney();
  return <p className={className}><span className="font-semibold">{scene.words}.</span> <span data-testid="history-line">{scene.fact}</span></p>;
}

/** Moving content needs a way to stop it. Kept in menus and footers, out of the way of the notes. */
export function StillSwitch({ className = "" }: { className?: string }) {
  const { live, paused, setPaused } = useMoney();
  if (!live) return null;
  return <button type="button" className={`text-sm text-sage underline-offset-4 hover:text-ivory hover:underline ${className}`} onClick={() => setPaused(!paused)}>{paused ? "Let the notes move" : "Keep the notes still"}</button>;
}

function Art({ s }: { s: Scene }) {
  const p = useMemo(() => (s.coin ? null : notePaths(s.value)), [s]);
  if (!p) return (
    <>
      <svg width="600" height="600" viewBox="0 0 600 600" fill="none" stroke={s.line} strokeWidth=".8" className="absolute -right-[196px] -top-[158px] opacity-40">
        {Array.from({ length: 22 }, (_, i) => <circle key={i} cx="300" cy="300" r={100 + i * 14} />)}
      </svg>
      <Coin value={s.value} className="absolute right-3.5 top-12 h-[184px] w-[184px]" />
    </>
  );
  return (
    <>
      <svg width="1120" height="300" viewBox="0 0 1120 300" fill="none" stroke={s.line} strokeWidth=".8" className="absolute left-0 top-0 opacity-50"><path d={NOTE_WAVES} /></svg>
      <svg width="390" height="300" viewBox="0 0 390 300" fill="none" className="absolute right-0 top-0">
        <circle cx="284" cy="142" r="104" fill={s.deep} fillOpacity=".38" />
        <path d={p.outer} stroke={s.line} strokeWidth=".6" opacity=".8" /><path d={p.middle} stroke={s.line} strokeWidth=".75" /><path d={p.inner} stroke="#fff" strokeWidth=".7" opacity=".9" />
        <circle cx="284" cy="142" r="31" fill={s.deep} stroke={s.line} />
        <text x="284" y="150" textAnchor="middle" className="font-serif" fontWeight="600" fontSize="23" fill="#fff">{s.value}</text>
      </svg>
      <div className="absolute inset-y-0 right-1.5 w-[7px] opacity-85" style={{ background: "repeating-linear-gradient(180deg, #F7F9FA 0 9px, #9AA3AA 13px, #E3E7EA 17px, rgba(255,255,255,0) 18px 26px)" }} />
    </>
  );
}

/** The note or coin on show, with its line of South African history. Press and hold to keep one still. */
export function MoneyHero({ title, className = "", children }: { title: string; className?: string; children?: React.ReactNode }) {
  const { index, previous, scene, hold } = useMoney();
  const layers = previous === null || previous === index ? [index] : [previous, index];
  return (
    <section data-testid="money-hero" aria-label="South African money and history" onPointerDown={() => hold(true)} onPointerUp={() => hold(false)} onPointerLeave={() => hold(false)} onPointerCancel={() => hold(false)}
      className={`relative -mx-5 -mt-8 flex min-h-[344px] flex-col justify-between overflow-hidden px-5 pb-12 pt-5 sm:mx-0 sm:mt-0 sm:rounded-3xl sm:px-8 sm:pt-7 ${className}`} style={{ backgroundColor: scene.coin ? "#C9CFD4" : scene.main }}>
      <div aria-hidden className="absolute inset-0">
        {layers.map((k) => <div key={k} className={`absolute inset-0 overflow-hidden ${k === index && previous !== null ? "scene-in" : ""}`} style={{ background: SCENES[k].background }}><Art s={SCENES[k]} /></div>)}
      </div>
      <div className="relative transition-colors duration-1000" style={{ color: scene.ink }}>
        <h1 className="text-2xl font-semibold leading-tight">{title}</h1>
        <p className="mt-5 font-serif text-[66px] font-semibold leading-none">{scene.value}</p>
        <p className="mt-1 font-semibold">{scene.words}</p>
      </div>
      <div className="relative transition-colors duration-1000" style={{ color: scene.ink }}>
        <p className="mt-6 max-w-lg text-[15px] font-medium leading-snug" data-testid="history-line">{scene.fact}</p>{children}
      </div>
    </section>
  );
}
