/**
 * The free API host sleeps when nobody uses it. The first request then fails or takes up to a minute.
 * Only safe requests (GET) are repeated. Before any other request the API is checked first, so a
 * payment or form is never sent twice.
 */
const ASLEEP = new Set([502, 503, 504]);
const SLOW_MS = 4_000;
const GIVE_UP_MS = 100_000;
const FRESH_MS = 10 * 60_000;

let waiting = 0;
let lastAwake = 0;
const listeners = new Set<() => void>();
const change = (by: number) => { waiting += by; listeners.forEach((l) => l()); };

export const isWaking = () => waiting > 0;
export const onWaking = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** GET that shows the waking notice when slow, and retries while the host starts. */
export async function patientGet(url: string, init: RequestInit = {}, retryMs = 2_500): Promise<Response> {
  const started = Date.now();
  let shown = false;
  const show = () => { if (!shown) { shown = true; change(1); } };
  const timer = setTimeout(show, SLOW_MS);
  try {
    for (;;) {
      let res: Response | null = null;
      let failure: unknown;
      try { res = await fetch(url, init); } catch (e) { failure = e; }
      if (res && !ASLEEP.has(res.status)) { lastAwake = Date.now(); return res; }
      if (Date.now() - started > GIVE_UP_MS) { if (res) return res; throw failure; }
      show();
      await pause(retryMs);
    }
  } finally {
    clearTimeout(timer);
    if (shown) change(-1);
  }
}

export async function ensureAwake(): Promise<void> {
  if (Date.now() - lastAwake < FRESH_MS) return;
  await patientGet("/api/health", { cache: "no-store" }).catch(() => undefined);
}
