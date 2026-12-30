import fs from "fs";
import path from "path";

export type CalendarCategory =
  | "macro"
  | "earnings"
  | "policy"
  | "bond"
  | "sector";

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  timeKst?: string;
  title: string;
  category: CalendarCategory;
  importance: "high" | "normal";
  isBig6?: boolean;
  ticker?: string;
  confirmed?: boolean;
  summary: string;
  result?: string;
  reportSlug?: string;
}

const CALENDAR_PATH = path.join(process.cwd(), "content", "calendar.json");

export function getCalendarEvents(): CalendarEvent[] {
  if (!fs.existsSync(CALENDAR_PATH)) return [];
  const raw = fs.readFileSync(CALENDAR_PATH, "utf-8");
  const parsed = JSON.parse(raw) as CalendarEvent[];
  return parsed.sort((a, b) => (a.date > b.date ? 1 : a.date < b.date ? -1 : 0));
}
