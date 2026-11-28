import { getLocalToday, getClubDay, getCustomerDay, isPastEvent } from "../src/lib/event-date";

const cases: [string, unknown, unknown][] = [
  // getLocalToday / getClubDay (unchanged)
  ["getLocalToday 2026-11-28T03:24Z (10:24 PM Fri EST)", getLocalToday(new Date("2026-11-28T03:24:00Z")), "2026-11-27"],
  ["getLocalToday 2026-11-28T05:30Z (12:30 AM Sat EST)", getLocalToday(new Date("2026-11-28T05:30:00Z")), "2026-11-28"],
  ["getClubDay    2026-11-28T08:00Z (3 AM Sat EST)", getClubDay(new Date("2026-11-28T08:00:00Z")), "2026-11-27"],
  ["getClubDay    2026-11-28T12:00Z (7 AM Sat EST)", getClubDay(new Date("2026-11-28T12:00:00Z")), "2026-11-28"],
  ["getLocalToday 2026-07-04T03:30Z (11:30 PM EDT)", getLocalToday(new Date("2026-07-04T03:30:00Z")), "2026-07-03"],
  // Customer 9 PM cutoff
  ["isPastEvent('2026-11-27') @ 2026-11-28T01:59Z (8:59 PM Fri EST)", isPastEvent("2026-11-27", new Date("2026-11-28T01:59:00Z")), false],
  ["isPastEvent('2026-11-27') @ 2026-11-28T02:00Z (9:00 PM Fri EST)", isPastEvent("2026-11-27", new Date("2026-11-28T02:00:00Z")), true],
  ["isPastEvent('2026-11-28') @ 2026-11-28T03:24Z (tomorrow's event, tonight)", isPastEvent("2026-11-28", new Date("2026-11-28T03:24:00Z")), false],
  ["getCustomerDay 2026-11-28T01:59Z (8:59 PM Fri EST)", getCustomerDay(new Date("2026-11-28T01:59:00Z")), "2026-11-27"],
  ["getCustomerDay 2026-11-28T02:00Z (9:00 PM Fri EST)", getCustomerDay(new Date("2026-11-28T02:00:00Z")), "2026-11-28"],
  ["isPastEvent('2026-07-04') @ 2026-07-05T00:59Z (8:59 PM EDT)", isPastEvent("2026-07-04", new Date("2026-07-05T00:59:00Z")), false],
  ["isPastEvent('2026-07-04') @ 2026-07-05T01:00Z (9:00 PM EDT)", isPastEvent("2026-07-04", new Date("2026-07-05T01:00:00Z")), true],
  ["getClubDay    2026-11-28T08:00Z (staff still sees Friday at 3 AM)", getClubDay(new Date("2026-11-28T08:00:00Z")), "2026-11-27"],
];

let failed = 0;
for (const [label, got, want] of cases) {
  const ok = got === want;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label} -> ${JSON.stringify(got)} (expected ${JSON.stringify(want)})`);
}
console.log(failed ? `\n${failed} FAILED` : `\nAll ${cases.length} passed`);
process.exit(failed ? 1 : 0);
