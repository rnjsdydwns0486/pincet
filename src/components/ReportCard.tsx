import Link from "next/link";
import { ArrowUpRight, FileText, Clock } from "lucide-react";
import { formatReadingLength, type ReportMeta } from "@/lib/report-utils";

interface ReportCardProps {
  report: ReportMeta;
}

export function ReportCard({ report }: ReportCardProps) {
  return (
    <Link
      href={`/reports/${report.slug}`}
      className="group flex flex-col justify-between rounded-sm border border-hairline bg-white p-6 transition-all hover:border-ink/40 hover:shadow-[0_6px_24px_rgba(20,20,19,0.05)]"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-sm px-2 py-0.5 text-[11px] font-semibold ${
                report.section === "deep"
                  ? "bg-accent-soft text-accent"
                  : report.section === "outlook"
                    ? "bg-amber-50 text-amber-900"
                    : "bg-stone-100 text-stone-700"
              }`}
            >
              {report.track === "이벤트 분석" ? "이벤트" : `[${report.track}]`}
            </span>
            <span className="text-xs text-muted">{report.sector}</span>
          </div>
          <span className="text-[11px] text-muted tabular-nums">
            {report.date}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-bold leading-snug tracking-tight text-ink group-hover:text-accent">
          {report.title}
        </h3>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">
          {report.subtitle}
        </p>

        {report.kpis && report.kpis.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-hairline/80 pt-3.5">
            {report.kpis.slice(0, 2).map((kpi, idx) => (
              <div key={idx} className="min-w-0">
                <p className="text-[11px] leading-snug text-muted">
                  {kpi.label}
                </p>
                <p className="mt-0.5 text-xs font-semibold leading-snug text-ink tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4 text-xs text-muted">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="h-3.5 w-3.5" />
            {formatReadingLength(report)}
          </span>
          {report.pdfPath && (
            <span className="inline-flex items-center gap-1 font-medium text-accent">
              <FileText className="h-3.5 w-3.5" />
              PDF 포함
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 font-medium text-ink transition-transform group-hover:translate-x-0.5">
          읽기
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
