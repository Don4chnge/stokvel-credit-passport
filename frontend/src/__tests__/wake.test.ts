import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const reply = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });

describe("waking the API host", () => {
  beforeEach(() => { vi.resetModules(); vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it("retries a read while the host starts and shows the notice meanwhile", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(reply(502)).mockResolvedValueOnce(reply(200, { ok: true }));
    vi.stubGlobal("fetch", fetcher);
    const { api } = await import("@/lib/api");
    const { isWaking } = await import("@/lib/wake");
    const result = api("/members/me");
    await vi.advanceTimersByTimeAsync(100);
    expect(isWaking()).toBe(true);
    await vi.advanceTimersByTimeAsync(3_000);
    await expect(result).resolves.toEqual({ ok: true });
    expect(isWaking()).toBe(false);
  });

  it("checks the host before a payment and never sends the payment twice", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(reply(502)).mockResolvedValueOnce(reply(200)).mockResolvedValueOnce(reply(502));
    vi.stubGlobal("fetch", fetcher);
    const { api } = await import("@/lib/api");
    const result = api("/contributions", { method: "POST", body: {} }).catch((e) => e.status);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await result).toBe(502);
    expect(fetcher.mock.calls.map((c) => c[0])).toEqual(["/api/health", "/api/health", "/api/v1/contributions"]);
  });

  it("does not retry an ordinary error", async () => {
    const fetcher = vi.fn().mockResolvedValue(reply(401, { detail: "Sign in first." }));
    vi.stubGlobal("fetch", fetcher);
    const { api } = await import("@/lib/api");
    await expect(api("/auth/me")).rejects.toMatchObject({ status: 401 });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
