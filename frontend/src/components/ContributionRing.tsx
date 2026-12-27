"use client";
import { motion, useReducedMotion } from "framer-motion";

export type RingTick = { state: string; due_date?: string };

const COLOR: Record<string, string> = { on_time: "#2B333A", late: "#9A6220", missed: "none", unverified: "none", open: "none" };

/**
 * The contribution ring: one seat per contribution period, like the circle a stokvel sits in.
 * Struck like a silver coin: dark = paid on time, copper = paid late, red outline = missed, grey outline = open.
 */
export function ContributionRing({ ticks, score, size = 220, provisional = false, animate = false, label = "Reliability index" }:
  { ticks: RingTick[]; score: number | null; size?: number; provisional?: boolean; animate?: boolean; label?: string }) {
  const reduce = useReducedMotion();
  const shown = ticks.slice(-24);
  const n = Math.max(shown.length, 12);
  const c = size / 2;
  const r = size * 0.4;
  const dot = Math.max(3, Math.min(size * 0.036, (Math.PI * 2 * r) / n / 3.2));
  const moving = animate && !reduce;
  const summary = `${shown.filter((t) => t.state === "on_time").length} on time, ${shown.filter((t) => t.state === "late").length} late, ${shown.filter((t) => t.state === "missed").length} missed, in the last ${shown.length} periods`;

  return (
    <span className="coin" style={{ width: size, height: size }}>
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img"
      aria-label={score === null ? "Contribution ring" : `${label} ${score} out of 100. ${summary}.`}>
      <circle cx={c} cy={c} r={r} fill="none" stroke="#8C959C" strokeWidth=".6" />
      <circle cx={c} cy={c} r={r * 0.76} fill="none" stroke="#8C959C" strokeWidth=".6" strokeDasharray="1 4" />
      {Array.from({ length: n }).map((_, i) => {
        const t = shown[i];
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        // Rounded so server and browser trig results render identical markup
        const x = Math.round((c + Math.cos(a) * r) * 1000) / 1000, y = Math.round((c + Math.sin(a) * r) * 1000) / 1000;
        const fill = t ? COLOR[t.state] ?? "none" : "none";
        const stroke = !t ? "#8C959C" : t.state === "missed" ? "#B02A1C" : fill === "none" ? "#5C666E" : "none";
        return (
          <motion.circle key={i} cx={x} cy={y} r={dot} fill={fill === "none" ? "#EEF1F3" : fill} stroke={stroke} strokeWidth={size * 0.009}
            initial={moving ? { opacity: 0, scale: 0.2 } : false} animate={{ opacity: 1, scale: 1 }}
            transition={moving ? { delay: 0.35 + i * 0.07, duration: 0.3 } : { duration: 0 }}
            style={{ transformOrigin: `${x}px ${y}px` }} />
        );
      })}
      {score !== null && (
        <motion.g initial={moving ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={moving ? { delay: 0.5 + n * 0.07, duration: 0.6 } : { duration: 0 }}>
          <text x={c} y={c + size * 0.065} textAnchor="middle" fontFamily='"Fraunces Variable", Georgia, serif' fontSize={size * 0.3} fontWeight="600" fill="#1B2126" data-testid="ring-score">{score}</text>
          <text x={c} y={c + size * 0.17} textAnchor="middle" fontFamily='"Instrument Sans Variable", sans-serif' fontSize={Math.max(9, size * 0.062)} fontWeight="600" fill="#2B333A">
            {provisional ? "provisional, out of 100" : "out of 100"}
          </text>
        </motion.g>
      )}
    </svg>
    <span className="shine" style={{ position: "absolute" }} aria-hidden />
    </span>
  );
}

export function RingLegend() {
  const item = (fill: string, stroke: string, text: string) => (
    <span className="inline-flex items-center gap-1.5">
      <svg width="10" height="10" aria-hidden><circle cx="5" cy="5" r="4" fill={fill} stroke={stroke} strokeWidth="1.5" /></svg>{text}
    </span>
  );
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-sage">
      {item("#2B333A", "#C3C9CE", "Paid on time")}{item("#9A6220", "none", "Paid late")}{item("#EEF1F3", "#B02A1C", "Missed")}{item("#EEF1F3", "#5C666E", "Open")}
    </div>
  );
}
