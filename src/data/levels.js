// AS levels move up once a year, on a date the admin can change. Nothing is rewritten when the day comes: a
// cadet keeps the level that was set and the school year it was set in, and the level now is worked out.

export const DEFAULT_ROLLOVER = { month: 8, day: 1 };

// The school year of levels saved before the year was kept with them
export const TRACKED_SINCE = 2026;

// AS400 and AS500 stay put until the admin changes them
const NEXT = { AS100: "AS200", AS150: "AS250", AS200: "AS300", AS250: "AS300", AS300: "AS400" };

// A school year is named for the calendar year it starts in
export const schoolYear = (date, { month, day }) =>
  date.getFullYear() - (date < new Date(date.getFullYear(), month - 1, day) ? 1 : 0);

export function currentLevel({ asLevel = "", levelYear = TRACKED_SINCE }, rollover, today) {
  let level = asLevel;
  for (let year = levelYear; year < schoolYear(today, rollover); year++) level = NEXT[level] ?? level;
  return level;
}

// February 29 is refused, as most years do not have it
export const rolloverProblem = ({ month, day }) =>
  Number.isInteger(day) && day >= 1 && new Date(2001, month - 1, day).getMonth() === month - 1
    ? "" : "Enter a day that month has every year.";
