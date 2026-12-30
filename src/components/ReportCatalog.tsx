"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, Clock } from "lucide-react";
import type { ReportMeta } from "@/lib/reports";

interface ReportCatalogProps {
  reports: ReportMeta[];
}

export function ReportCatalog({ reports }: ReportCatalogProps) {
  const [filter, setFilter] = useState<"all" | "deep" | "macro">("all");

  const filtered =
    filter === "all" ? reports : reports.filter((r) => r.section === filter);

  return (
    <section id="archive" className="py-16 sm:py-20">
      <div className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
            ARCHIVE
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            발행 리포트
          </h2>
        </div>

        <div className="flex items-center gap-1.5 rounded-sm border border-hairline bg-white p-1">
          {[
            { key: "all", label: `전체 (${reports.length})` },
            {
              key: "deep",
              label: `심층 리서치 (${reports.filter((r) => r.section === "deep").length})`,
            },
            {
              key: "macro",
              label: `거시 전략 (${reports.filter((r) => r.section === "macro").length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key as "all" | "deep" | "macro")}
              className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === tab.key
                  ? "bg-ink text-paper"
                  : "text-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((report) => (
          <Link
            key={report.slug}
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
                        : "bg-stone-100 text-stone-700"
                    }`}
                  >
                    [{report.track}]
                  </span>
                  <span className="text-xs text-muted">{report.sector}</span>
                </div>
                <span className="font-mono text-[11px] text-muted tabular-nums">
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
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-hairline/80 pt-3.5">
                  {report.kpis.slice(0, 2).map((kpi, idx) => (
                    <div key={idx} className="min-w-0">
                      <p className="truncate text-[11px] text-muted">{kpi.label}</p>
                      <p className="truncate font-mono text-xs font-semibold text-ink tabular-nums">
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
                  약 {report.readingTimeMin}분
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
        ))}
      </div>
    </section>
  );
}
