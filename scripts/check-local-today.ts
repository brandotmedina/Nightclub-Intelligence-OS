import { getLocalToday, getClubDay, isPastEvent } from "../src/lib/event-date";

const cases: [string, unknown, unknown][] = [
  ["getLocalToday 2026-11-28T03:24Z (10:24 PM Fri EST)", getLocalToday(new Date("2026-11-28T03:24:00Z")), "2026-11-27"],
  ["getLocalToday 2026-11-28T05:30Z (12:30 AM Sat EST)", getLocalToday(new Date("2026-11-28T05:30:00Z")), "2026-11-28"],
  ["getClubDay    2026-11-28T08:00Z (3 AM Sat EST)", getClubDay(new Date("2026-11-28T08:00:00Z")), "2026-11-27"],
  ["getClubDay    2026-11-28T12:00Z (7 AM Sat EST)", getClubDay(new Date("2026-11-28T12:00:00Z")), "2026-11-28"],
  ["getLocalToday 2026-07-04T03:30Z (11:30 PM EDT)", getLocalToday(new Date("2026-07-04T03:30:00Z")), "2026-07-03"],
  ["isPastEvent('2026-11-27') @ 2026-11-28T03:24Z", isPastEvent("2026-11-27", new Date("2026-11-28T03:24:00Z")), false],
  ["isPastEvent('2026-11-27') @ 2026-11-28T05:30Z", isPastEvent("2026-11-27", new Date("2026-11-28T05:30:00Z")), true],
];

let failed = 0;
for (const [label, got, want] of cases) {
  const ok = got === want;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label} -> ${JSON.stringify(got)} (expected ${JSON.stringify(want)})`);
}
console.log(failed ? `\n${failed} FAILED` : `\nAll ${cases.length} passed`);
process.exit(failed ? 1 : 0);
