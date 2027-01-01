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
  section: ReportSection;
  deepType?: DeepType;
  weeklyType?: WeeklyType;
  weekGroup?: string;
  weekOrder?: string;
  track: string;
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
