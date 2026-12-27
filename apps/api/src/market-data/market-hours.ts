/**
 * FinSEED never claims a live feed, but the "Simulated Price" view only makes sense while a
 * real NSE/BSE session would be open — showing a ticking price on a Sunday would quietly imply
 * something is live when it isn't (ARCHITECTURE.md §5, §7). India has no daylight-saving shift,
 * so IST is always UTC+5:30 and a fixed-offset shift is exact, not an approximation.
 */
const IST_OFFSET_MINUTES = 5 * 60 + 30;
const SESSION_OPEN_MINUTES = 9 * 60 + 15; // 9:15 IST
const SESSION_CLOSE_MINUTES = 15 * 60 + 30; // 15:30 IST

/** Minutes elapsed since the simulated session opened, or null outside weekday market hours. */
export function minutesIntoSimulatedSession(date: Date): number | null {
  const istShifted = new Date(date.getTime() + IST_OFFSET_MINUTES * 60_000);
  const dayOfWeek = istShifted.getUTCDay(); // 0 = Sunday, 6 = Saturday
  if (dayOfWeek === 0 || dayOfWeek === 6) return null;

  const minutesOfDay = istShifted.getUTCHours() * 60 + istShifted.getUTCMinutes();
  if (minutesOfDay < SESSION_OPEN_MINUTES || minutesOfDay > SESSION_CLOSE_MINUTES) return null;

  return minutesOfDay - SESSION_OPEN_MINUTES;
}
