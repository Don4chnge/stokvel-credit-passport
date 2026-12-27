"use client";
import { useSyncExternalStore } from "react";
import { isWaking, onWaking } from "@/lib/wake";

export function WakeNotice() {
  const waking = useSyncExternalStore(onWaking, isWaking, () => false);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4">
      {waking && (
        <div data-testid="wake-notice" className="flex max-w-md items-center gap-3 rounded-card border border-line bg-pine px-5 py-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)]">
          <span className="h-3 w-3 shrink-0 rounded-full bg-lime motion-safe:animate-pulse" aria-hidden />
          <p className="text-sm"><strong className="font-semibold">Waking up the server.</strong> <span className="text-sage">It sleeps when nobody is using it. This can take up to a minute and continues by itself.</span></p>
        </div>
      )}
    </div>
  );
}
