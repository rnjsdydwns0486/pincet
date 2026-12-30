import fs from "fs";
import path from "path";
import matter from "gray-matter";

export type ReportSection = "deep" | "macro";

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
  section: ReportSection; // "deep" (심층 리서치) | "macro" (거시 전략)
  track: string; // e.g., "총론", "기술", "기업", "주간 전략", "매크로"
  sector: string;
  date: string;
  asOf?: string;
  readingTimeMin: number;
  charCount: number;
  pdfPath?: string;
  pdfLabel?: string;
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
  // Remove top H1 if it duplicates frontmatter title, and convert custom ::lead blocks into clean blockquotes
  const lines = rawContent.split("\n");
  const cleaned: string[] = [];
  let skippedFirstH1 = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!skippedFirstH1 && i < 3 && /^#\s+/.test(line)) {
      skippedFirstH1 = true;
      continue;
    }
    if (line.startsWith("::lead ")) {
      cleaned.push(`> **핵심 요지** — ${line.slice(7).trim()}`);
      continue;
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
    const plainText = body.replace(/[#*_`>\-|[\]()]/g, "").replace(/\s+/g, "");
    const charCount = plainText.length;
    const readingTimeMin = Math.max(3, Math.round(charCount / 550));

    const section: ReportSection =
      data.section === "macro" || data.category === "macro" ? "macro" : "deep";

    const pdfPath =
      typeof data.pdf === "string"
        ? data.pdf
        : findPdfInPublic(slug);

    reports.push({
      slug,
      title: String(data.title || slug),
      subtitle: String(data.subtitle || data.summary || ""),
      section,
      track: String(data.track || (section === "macro" ? "주간 전략" : "심층")),
      sector: String(data.sector || data.sector_folder || "미국 주식 · 딥테크"),
      date: String(data.date || data.publish_date || "2026-12-01"),
      asOf: data.as_of ? String(data.as_of) : undefined,
      readingTimeMin,
      charCount,
      pdfPath,
      pdfLabel: data.pdf_label ? String(data.pdf_label) : undefined,
      kpis: Array.isArray(data.kpis) ? data.kpis : undefined,
      executiveSummary: Array.isArray(data.executive_summary)
        ? data.executive_summary.map(String)
        : undefined,
      featured: Boolean(data.featured),
      seriesId: data.series_id ? String(data.series_id) : undefined,
      coverChart:
        typeof data.cover_chart === "string"
          ? data.cover_chart
          : findFirstChartInPublic(slug),
    });
  }

  return reports.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getReportBySlug(slug: string): ReportFull | null {
  const mdPath = path.join(CONTENT_DIR, slug, "index.md");
  if (!fs.existsSync(mdPath)) return null;

  const raw = fs.readFileSync(mdPath, "utf-8");
  const { data, content } = matter(raw);
  const body = preprocessMarkdown(content);
  const plainText = body.replace(/[#*_`>\-|[\]()]/g, "").replace(/\s+/g, "");
  const charCount = plainText.length;
  const readingTimeMin = Math.max(3, Math.round(charCount / 550));
  const section: ReportSection =
    data.section === "macro" || data.category === "macro" ? "macro" : "deep";

  const pdfPath =
    typeof data.pdf === "string"
      ? data.pdf
      : findPdfInPublic(slug);

  return {
    slug,
    title: String(data.title || slug),
    subtitle: String(data.subtitle || data.summary || ""),
    section,
    track: String(data.track || (section === "macro" ? "주간 전략" : "심층")),
    sector: String(data.sector || data.sector_folder || "미국 주식 · 딥테크"),
    date: String(data.date || data.publish_date || "2026-12-01"),
    asOf: data.as_of ? String(data.as_of) : undefined,
    readingTimeMin,
    charCount,
    pdfPath,
    pdfLabel: data.pdf_label ? String(data.pdf_label) : undefined,
    kpis: Array.isArray(data.kpis) ? data.kpis : undefined,
    executiveSummary: Array.isArray(data.executive_summary)
      ? data.executive_summary.map(String)
      : undefined,
    featured: Boolean(data.featured),
    seriesId: data.series_id ? String(data.series_id) : undefined,
    coverChart:
      typeof data.cover_chart === "string"
        ? data.cover_chart
        : findFirstChartInPublic(slug),
    content: body,
    headings: extractHeadings(body),
  };
}
