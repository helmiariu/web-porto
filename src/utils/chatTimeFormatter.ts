/**
 * Utility to format chat timestamps intelligently based on the user's device timezone and cultural norms.
 * Solves the common issue where Indonesian (+07) or European users with English browsers ('en-US')
 * are unintentionally shown American 12-hour AM/PM format.
 */

const TWELVE_HOUR_TIMEZONE_PREFIXES = [
  "America/", // United States & Canada
  "Pacific/Honolulu",
  "Asia/Manila", // Philippines
  "Australia/", // Australia
];

/**
 * Determines whether the user's environment/timezone typically uses 12-hour AM/PM format.
 */
export function is12HourClockPreferred(customTimeZone?: string): boolean {
  if (typeof Intl === "undefined" || !Intl.DateTimeFormat) {
    return false;
  }

  const timeZone = customTimeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || "";

  return TWELVE_HOUR_TIMEZONE_PREFIXES.some((prefix) => timeZone.startsWith(prefix));
}

/**
 * Formats time adaptively:
 * - 24-hour (e.g., "14:30") for Indonesia (+07), Asia, Europe, and other 24-hour regions
 * - 12-hour with AM/PM (e.g., "02:30 PM") for US, Canada, Philippines, etc.
 */
export function formatChatMessageTime(
  dateInput: number | string | Date,
  forcedTimeZone?: string
): string {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";

  const timeZone =
    forcedTimeZone ||
    (typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined);

  const use12Hour = is12HourClockPreferred(timeZone);

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: use12Hour,
    timeZone: timeZone || undefined,
  });
}

/**
 * Formats date adaptively (e.g., "03/09/26").
 * Respects day/month/year format for Indonesian and international timezones.
 */
export function formatChatMessageDate(
  dateInput: number | string | Date,
  forcedTimeZone?: string
): string {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";

  const timeZone =
    forcedTimeZone ||
    (typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined);

  // If in Indonesia timezone, ensure day/month/year order
  const isIndonesia =
    timeZone &&
    (timeZone === "Asia/Jakarta" ||
      timeZone === "Asia/Pontianak" ||
      timeZone === "Asia/Makassar" ||
      timeZone === "Asia/Jayapura");

  const locale = isIndonesia ? "id-ID" : [];

  return date.toLocaleDateString(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    timeZone: timeZone || undefined,
  });
}

