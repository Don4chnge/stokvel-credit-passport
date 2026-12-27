/** The stokvel circle: one seat per member. Filled = paid, amber = waiting for a check, hollow = not paid. */
export function SeatRing({ paid, waiting, seats, size = 128 }: { paid: number; waiting: number; seats: number; size?: number }) {
  const n = Math.min(seats, 48), c = size / 2, r = c - 9;
  const dot = Math.min(5, (Math.PI * r) / n / 1.4);
  const full = Math.round((paid / seats) * n), amber = Math.min(n - full, Math.round((Math.min(waiting, seats - paid) / seats) * n));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${paid} of ${seats} members paid`} className="flex-none">
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const state = i < full ? "paid" : i < full + amber ? "waiting" : "open";
        return <circle key={i} cx={(c + Math.cos(a) * r).toFixed(2)} cy={(c + Math.sin(a) * r).toFixed(2)} r={dot} strokeWidth="1.4"
          fill={state === "paid" ? "rgb(var(--lime))" : state === "waiting" ? "#F3B562" : "#fff"} stroke={state === "paid" ? "none" : state === "waiting" ? "#80520F" : "rgb(var(--sage))"} />;
      })}
      <text x={c} y={c + 4} textAnchor="middle" className="font-serif" fontWeight="600" fontSize={size * 0.27} fill="currentColor">{paid}</text>
      <text x={c} y={c + 21} textAnchor="middle" fontSize="12.5" fill="rgb(var(--sage))">of {seats} paid</text>
    </svg>
  );
}
