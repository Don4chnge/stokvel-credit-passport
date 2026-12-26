import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MoneyHero, MoneyTheme } from "@/components/Money";
import { stampsFrom } from "@/components/Stamps";
import { SeatRing } from "@/components/SeatRing";
import { KINDS } from "@/lib/kinds";
import { EVERY_MS, SCENES, STEADY } from "@/lib/money";

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe("notes and coins", () => {
  afterEach(() => { vi.useRealTimers(); window.localStorage.clear(); });

  it.each(SCENES.map((s) => [s.value, s] as const))("%s keeps text readable", (_v, s) => {
    expect(contrast(s.main, s.soft)).toBeGreaterThanOrEqual(4.5); // button text, and links on the page tint
    expect(contrast(s.main, "#FFFFFF")).toBeGreaterThanOrEqual(4.5); // links on cards, white on the Passport
    for (const stop of s.background.match(/#[0-9A-F]{6}/g)!) expect(contrast(s.ink, stop)).toBeGreaterThanOrEqual(4.5);
    for (const muted of ["#544C45", "#87500A", "#A8321F"]) expect(contrast(muted, s.soft)).toBeGreaterThanOrEqual(4.5);
  });
  it("changes by itself and never offers a picker", () => {
    vi.useFakeTimers();
    render(<MoneyTheme live><MoneyHero title="Sawubona" /></MoneyTheme>);
    const first = screen.getByTestId("money-theme").dataset.note, line = screen.getByTestId("history-line").textContent;
    act(() => { vi.advanceTimersByTime(EVERY_MS + 10); });
    expect(screen.getByTestId("money-theme").dataset.note).not.toBe(first);
    expect(screen.getByTestId("history-line").textContent).not.toBe(line);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });
  it("stays on one colour outside the member and treasurer portals", () => {
    vi.useFakeTimers();
    render(<MoneyTheme><p>Report</p></MoneyTheme>);
    act(() => { vi.advanceTimersByTime(EVERY_MS * 3); });
    expect(screen.getByTestId("money-theme").dataset.note).toBe(SCENES[STEADY].value);
  });
  it("stays still when the person asked for that", () => {
    window.localStorage.setItem("scp_notes", "still");
    vi.useFakeTimers();
    render(<MoneyTheme live><p>Home</p></MoneyTheme>);
    const first = screen.getByTestId("money-theme").dataset.note;
    act(() => { vi.advanceTimersByTime(EVERY_MS * 3); });
    expect(screen.getByTestId("money-theme").dataset.note).toBe(first);
  });
});

describe("stamps", () => {
  const paid = (due: string, method: string, on_time = true) => ({ due_date: due, date: due, stokvel: "A", method, on_time });
  it("shows bank, signed and missed periods in order", () => {
    const s = stampsFrom([paid("2026-03-25", "manually_verified", false), paid("2026-01-25", "provider_confirmed")], [{ state: "missed", due_date: "2026-02-25" }, { state: "open", due_date: "2026-04-25" }]);
    expect(s.map((x) => x.kind)).toEqual(["Bank", "Missed", "Signed"]);
    expect(s[2].late).toBe(true);
  });
  it("keeps the last twelve", () => {
    const many = Array.from({ length: 20 }, (_, i) => paid(`2026-01-${String(i + 1).padStart(2, "0")}`, "provider_confirmed"));
    expect(stampsFrom(many, [])).toHaveLength(12);
    expect(stampsFrom(many, [])[11].due).toBe("2026-01-20");
  });
});

it("the seat ring says how many members paid", () => {
  render(<SeatRing paid={18} waiting={3} seats={24} />);
  expect(screen.getByRole("img", { name: "18 of 24 members paid" })).toBeInTheDocument();
});
it("every kind of stokvel has its own code", () => {
  const all = [...KINDS.Local, ...KINDS.Professional].map((k) => k.purpose);
  expect(new Set(all).size).toBe(12);
});
