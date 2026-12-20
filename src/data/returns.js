// What cadets must give back, and by when. Everything a cadet holds is due back by graduation, or
// sooner if they leave before it, unless an exception lets them keep it. Staff set both in the app.
import { appliesTo, counts } from "./requirements.js";

// Graduation is this month and day of the cadet's class year, and graduates have "after" days from then.
// Anyone who leaves early has "days" from the day they leave. These stand until staff save their own.
export const DEFAULT_TIMELINE = { month: 5, day: 1, after: 0, days: 30 };

// A date written as YYYY-MM-DD, as that day where the reader is
const day = (text, later = 0) => {
  const [year, month, date] = text.split("-").map(Number);
  return new Date(year, month - 1, date + later);
};

// A cadet with a leaving date is leaving before graduation
export function dueDate({ month, day: date, after = 0, days }, cadet) {
  if (cadet.leftOn) return day(cadet.leftOn, days);
  return cadet.classYear ? new Date(cadet.classYear, month - 1, date + after) : null;
}

export const mightOwe = (timeline, cadet, by) => {
  const due = dueDate(timeline, cadet);
  return due !== null && due <= by;
};

// An exception is { name, trigger, categories, match, branches, levels }. The trigger says when it holds:
// "graduation", "leaving" early, or "any" for both.
const covers = (exception, cadet) =>
  appliesTo(exception, cadet) && (exception.trigger === "any" || exception.trigger === (cadet.leftOn ? "leaving" : "graduation"));

// What the cadet holds that has to come back. "held" is what holdings() returns.
export function owed({ timeline, exceptions, cadet, held, items }) {
  const due = dueDate(timeline, cadet);
  if (!due) return [];
  const byCode = new Map(items.map((item) => [item.code, item]));
  const kept = exceptions.filter((exception) => covers(exception, cadet));
  return held
    .flatMap(({ item, quantity }) => {
      // An item no longer in stock records still has to come back
      const found = byCode.get(item) ?? { name: item, category: "" };
      if (kept.some((exception) => counts(exception, found))) return [];
      return [{ item, name: found.name, quantity, due }];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export function dueStatus(due, today) {
  // Rounded, because a day with a clock change is not 24 hours
  const days = Math.round((startOfDay(due) - startOfDay(today)) / 86_400_000);
  if (days < 0) return "Overdue";
  return days === 0 ? "Due today" : `Due in ${days} day${days === 1 ? "" : "s"}`;
}

export function timelineProblem({ month, day: date, after, days }) {
  // A leap year, so that 29 February is allowed
  if (new Date(2028, month - 1, date).getDate() !== date) return "Enter a real month and day.";
  if (![after, days].every((number) => Number.isInteger(number) && number >= 0)) return "Enter the numbers of days, as whole numbers.";
  return "";
}

export function exceptionProblem({ name, categories }) {
  if (!name) return "Name the exception.";
  return categories.length === 0 ? "Choose at least one category." : "";
}
