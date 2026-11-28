// TODO multi-tenant tz: move to clients.settings.timezone before a non-Louisville client
const CLIENT_TZ = "America/Kentucky/Louisville";

const localDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: CLIENT_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** 'YYYY-MM-DD' of `now` in the club's local timezone. Customer-facing "today". */
export function getLocalToday(now: Date = new Date()): string {
  return localDateFormatter.format(now);
}

/** Club "night": rolls over at 6 AM local. Staff tools only. */
export function getClubDay(now: Date = new Date()): string {
  return getLocalToday(new Date(now.getTime() - 6 * 60 * 60 * 1000));
}

// TODO multi-tenant: move to clients.settings / per-event starts_at
const CUSTOMER_CUTOFF_HOUR = 21; // 9 PM local

/**
 * Customer "day": rolls over at CUSTOMER_CUTOFF_HOUR local. Shifting forward
 * (24 - cutoff) hours means at 9:00 PM local the customer day becomes tomorrow,
 * so tonight's event stops being sold/listed at 9 PM.
 */
export function getCustomerDay(now: Date = new Date()): string {
  return getLocalToday(
    new Date(now.getTime() + (24 - CUSTOMER_CUTOFF_HOUR) * 60 * 60 * 1000)
  );
}

/** Customer-facing. event_date is a DATE string 'YYYY-MM-DD'. */
export function isPastEvent(eventDate: string, now: Date = new Date()): boolean {
  return eventDate < getCustomerDay(now);
}
