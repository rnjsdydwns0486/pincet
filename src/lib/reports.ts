import fs from "fs";
import path from "path";
import matter from "gray-matter";

export type ReportSection = "deep" | "weekly" | "outlook";
export type DeepType = "sector" | "company" | "macro";
export type WeeklyType = "monthly" | "weekly" | "event";

export interface ReportKpi {
  label: string;
  value: string;
}

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface ReportMeta {
  slug: string;
  title: string;
  subtitle: string;
  section: ReportSection; // "deep" | "weekly" | "outlook"
  deepType?: DeepType; // "sector" | "company" | "macro" (when section === "deep")
  weeklyType?: WeeklyType; // "monthly" | "weekly" | "event" (when section === "weekly")
  weekGroup?: string; // e.g. "2026년 11월 4주차"
  weekOrder?: string; // e.g. "2026-11-W4"
  track: string; // e.g. "총론", "기술", "기업", "거시", "월간 리포트", "주간 리포트", "이벤트 분석"
  sector: string;
  date: string;
  asOf?: string;
  readingTimeMin: number;
  charCount: number;
  pdfPath?: string;
  pdfLabel?: string;
  pdfPages?: number;
  kpis?: ReportKpi[];
  executiveSummary?: string[];
  featured?: boolean;
  seriesId?: string;
  coverChart?: string;
}

export interface ReportFull extends ReportMeta {
  content: string;
  headings: TocHeading[];
}

export interface SearchableReport {
  slug: string;
  title: string;
  subtitle: string;
  section: ReportSection;
  deepType?: DeepType;
  weeklyType?: WeeklyType;
  weekGroup?: string;
  track: string;
  sector: string;
  date: string;
  readingTimeMin: number;
  charCount: number;
  pdfPages?: number;
  hasPdf: boolean;
  searchText: string;
}

export function extractPdfPages(pdfLabel?: string): number | undefined {
  if (!pdfLabel) return undefined;
  const match = pdfLabel.match(/(\d+)\s*p\b/i);
  return match ? Number(match[1]) : undefined;
}

export function formatReadingLength(report: {
  readingTimeMin: number;
  charCount: number;
  pdfLabel?: string;
  pdfPages?: number;
}): string {
  if (report.charCount < 5000) {
    const pages = report.pdfPages ?? extractPdfPages(report.pdfLabel);
    return pages
      ? `약 ${report.readingTimeMin}분 요약 · PDF ${pages}p`
      : `약 ${report.readingTimeMin}분 요약`;
  }
  return `약 ${report.readingTimeMin}분 (${(report.charCount / 10000).toFixed(1)}만 자)`;
}

const CONTENT_DIR = path.join(process.cwd(), "content", "reports");
const PUBLIC_REPORTS_DIR = path.join(process.cwd(), "public", "reports");

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function extractHeadings(markdown: string): TocHeading[] {
  const lines = markdown.split("\n");
  const headings: TocHeading[] = [];
  const counts = new Map<string, number>();

  for (const line of lines) {
    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const rawText = match[2]
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/\*(.+?)\*/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .trim();
    const baseId = slugifyHeading(rawText);
    const seen = counts.get(baseId) ?? 0;
    counts.set(baseId, seen + 1);
    const id = seen === 0 ? baseId : `${baseId}-${seen}`;
    headings.push({ id, text: rawText, level });
  }
  return headings;
}

function preprocessMarkdown(rawContent: string): string {
  const lines = rawContent.split("\n");
  const cleaned: string[] = [];
  let skippedFirstH1 = false;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (!skippedFirstH1 && i < 3 && /^#\s+/.test(line)) {
      skippedFirstH1 = true;
      continue;
    }
    if (i < 6 && /^>\s*발행일\s*:/.test(line)) {
      continue;
    }
    if (line.startsWith("::lead ")) {
      line = `> **핵심 요지** — ${line.slice(7).trim()}`;
    }
    cleaned.push(line);
  }
  return cleaned.join("\n").trim();
}

function findPdfInPublic(slug: string): string | undefined {
  const dir = path.join(PUBLIC_REPORTS_DIR, slug);
  if (!fs.existsSync(dir)) return undefined;
  const files = fs.readdirSync(dir);
  const pdf = files.find((f) => f.toLowerCase().endsWith(".pdf"));
  return pdf ? `/reports/${slug}/${encodeURIComponent(pdf)}` : undefined;
}

function findFirstChartInPublic(slug: string): string | undefined {
  const dir = path.join(PUBLIC_REPORTS_DIR, slug);
  if (!fs.existsSync(dir)) return undefined;
  const files = fs.readdirSync(dir).sort();
  const img = files.find((f) => /\.(png|jpg|jpeg|webp)$/i.test(f));
  return img ? `/reports/${slug}/${encodeURIComponent(img)}` : undefined;
}

function parseSection(data: Record<string, unknown>): ReportSection {
  if (data.section === "weekly" || data.section === "macro" || data.category === "macro") {
    return "weekly";
  }
  if (data.section === "outlook") {
    return "outlook";
  }
  return "deep";
}

function buildReportMeta(
  slug: string,
  data: Record<string, unknown>,
  body: string
): ReportMeta {
  const plainText = body.replace(/[#*_`>\-|[\]()]/g, "").replace(/\s+/g, "");
  const charCount = plainText.length;
  const readingTimeMin = Math.max(3, Math.round(charCount / 550));
  const section = parseSection(data);

  const deepType: DeepType | undefined =
    section === "deep"
      ? data.deep_type === "company"
        ? "company"
        : data.deep_type === "macro"
          ? "macro"
          : "sector"
      : undefined;

  const weeklyType: WeeklyType | undefined =
    section === "weekly"
      ? data.weekly_type === "event"
        ? "event"
        : data.weekly_type === "monthly"
          ? "monthly"
          : "weekly"
      : undefined;

  const pdfPath =
    typeof data.pdf === "string" ? data.pdf : findPdfInPublic(slug);
  const pdfLabel = data.pdf_label ? String(data.pdf_label) : undefined;
  const pdfPages =
    typeof data.pdf_pages === "number"
      ? data.pdf_pages
      : extractPdfPages(pdfLabel);

  const defaultTrack =
    section === "weekly"
      ? weeklyType === "event"
        ? "이벤트"
        : weeklyType === "monthly"
          ? "월간 리포트"
          : "주간 리포트"
      : section === "outlook"
        ? "시장 전망"
        : deepType === "company"
          ? "기업"
          : deepType === "macro"
            ? "거시"
            : "섹터";

  return {
    slug,
    title: String(data.title || slug),
    subtitle: String(data.subtitle || data.summary || ""),
    section,
    deepType,
    weeklyType,
    weekGroup: data.week_group ? String(data.week_group) : undefined,
    weekOrder: data.week_order ? String(data.week_order) : undefined,
    track: String(data.track || defaultTrack),
    sector: String(data.sector || data.sector_folder || "미국 주식 · 딥테크"),
    date: String(data.date || data.publish_date || "2026-12-01"),
    asOf: data.as_of ? String(data.as_of) : undefined,
    readingTimeMin,
    charCount,
    pdfPath,
    pdfLabel,
    pdfPages,
    kpis: Array.isArray(data.kpis) ? (data.kpis as ReportKpi[]) : undefined,
    executiveSummary: Array.isArray(data.executive_summary)
      ? data.executive_summary.map(String)
      : undefined,
    featured: Boolean(data.featured),
    seriesId: data.series_id ? String(data.series_id) : undefined,
    coverChart:
      typeof data.cover_chart === "string"
        ? data.cover_chart
        : findFirstChartInPublic(slug),
  };
}

export function getAllReports(): ReportMeta[] {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  const slugs = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  const reports: ReportMeta[] = [];

  for (const slug of slugs) {
    const mdPath = path.join(CONTENT_DIR, slug, "index.md");
    if (!fs.existsSync(mdPath)) continue;

    const raw = fs.readFileSync(mdPath, "utf-8");
    const { data, content } = matter(raw);
    const body = preprocessMarkdown(content);
    reports.push(buildReportMeta(slug, data, body));
  }

  return reports.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getSearchableReports(): SearchableReport[] {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  const slugs = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  const items: SearchableReport[] = [];

  for (const slug of slugs) {
    const mdPath = path.join(CONTENT_DIR, slug, "index.md");
    if (!fs.existsSync(mdPath)) continue;

    const raw = fs.readFileSync(mdPath, "utf-8");
    const { data, content } = matter(raw);
    const body = preprocessMarkdown(content);
    const meta = buildReportMeta(slug, data, body);
    const cleanBody = body
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[#*_`>|]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 4000);

    const sectionTag =
      meta.section === "deep"
        ? meta.deepType === "company"
          ? "심층 리서치 기업 분석"
          : meta.deepType === "macro"
            ? "심층 리서치 거시 분석"
            : "심층 리서치 섹터 분석"
        : meta.weeklyType === "monthly"
          ? "정기 리포트 월간"
          : meta.weeklyType === "event"
            ? "정기 리포트 이벤트"
            : "정기 리포트 주간";

    items.push({
      slug: meta.slug,
      title: meta.title,
      subtitle: meta.subtitle,
      section: meta.section,
      deepType: meta.deepType,
      weeklyType: meta.weeklyType,
      weekGroup: meta.weekGroup,
      track: meta.track,
      sector: meta.sector,
      date: meta.date,
      readingTimeMin: meta.readingTimeMin,
      charCount: meta.charCount,
      pdfPages: meta.pdfPages,
      hasPdf: Boolean(meta.pdfPath),
      searchText: `${meta.title} ${meta.subtitle} ${meta.sector} ${meta.track} ${sectionTag} ${meta.weekGroup || ""} ${cleanBody}`.toLowerCase(),
    });
  }

  return items.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getReportBySlug(slug: string): ReportFull | null {
  const mdPath = path.join(CONTENT_DIR, slug, "index.md");
  if (!fs.existsSync(mdPath)) return null;

  const raw = fs.readFileSync(mdPath, "utf-8");
  const { data, content } = matter(raw);
  const body = preprocessMarkdown(content);
  const meta = buildReportMeta(slug, data, body);

  return {
    ...meta,
    content: body,
    headings: extractHeadings(body),
  };
}

export function getMonthlyReports(): ReportMeta[] {
  return getAllReports().filter(
    (r) => r.section === "weekly" && r.weeklyType === "monthly"
  );
}

export function getWeeklyLibraryGroups(): {
  weekOrder: string;
  weekGroup: string;
  latestDate: string;
  weeklyReports: ReportMeta[];
  eventReports: ReportMeta[];
}[] {
  const all = getAllReports().filter(
    (r) => r.section === "weekly" && r.weeklyType !== "monthly"
  );
  const map = new Map<
    string,
    {
      weekOrder: string;
      weekGroup: string;
      latestDate: string;
      weeklyReports: ReportMeta[];
      eventReports: ReportMeta[];
    }
  >();

  for (const r of all) {
    const order = r.weekOrder || r.date.slice(0, 7);
    const label = r.weekGroup || r.date.slice(0, 7);
    if (!map.has(order)) {
      map.set(order, {
        weekOrder: order,
        weekGroup: label,
        latestDate: r.date,
        weeklyReports: [],
        eventReports: [],
      });
    }
    const entry = map.get(order)!;
    if (r.date > entry.latestDate) {
      entry.latestDate = r.date;
    }
    if (r.weeklyType === "event") {
      entry.eventReports.push(r);
    } else {
      entry.weeklyReports.push(r);
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.weekOrder < b.weekOrder ? 1 : -1
  );
}
