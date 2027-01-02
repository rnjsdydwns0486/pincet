import Link from "next/link";
import type { Metadata } from "next";
import { Calendar, Zap, BookOpen, ArrowUpRight, Clock, Compass } from "lucide-react";
import { formatReadingLength } from "@/lib/report-utils";
import { getMonthlyReports, getWeeklyLibraryGroups } from "@/lib/reports";

export const metadata: Metadata = {
  title: "정기 리포트",
  description:
    "월간 미국 증시 종합 리포트와 주차별 주간 리포트·12대 핵심 거시 지표(FOMC·의사록·CPI·PPI·PCE·NFP·JOLTs·GDP·소매판매·ISM PMI·CB 소비자신뢰지수) 이벤트 분석 아카이브.",
  openGraph: {
    title: "정기 리포트 · 핀셋(Pincet)",
    description:
      "월간 종합 리포트와 주차별 주간·이벤트 분석을 한눈에 확인하세요.",
  },
};

export default function PeriodicReportsPage() {
  const monthlyReports = getMonthlyReports();
  const groups = getWeeklyLibraryGroups();

  const timelineItems = [
    ...monthlyReports.map((report) => ({
      kind: "monthly" as const,
      sortDate: report.date,
      report,
    })),
    ...groups.map((group) => ({
      kind: "weeklyGroup" as const,
      sortDate: group.latestDate,
      group,
    })),
  ].sort((a, b) => {
    if (a.sortDate !== b.sortDate) {
      return a.sortDate < b.sortDate ? 1 : -1;
    }
    if (a.kind !== b.kind) {
      return a.kind === "monthly" ? -1 : 1;
    }
    return 0;
  });

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-hairline pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
          PERIODIC REPORTS
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          정기 리포트
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
          월간 미국 증시 종합 리포트와 매주 발행되는 주간 리포트, 12대 핵심 거시
          지표(FOMC 금리 결정·의사록, CPI·PPI·PCE, NFP·JOLTs, GDP·소매판매·ISM
          제조업/서비스업 PMI·CB 소비자신뢰지수) 및 주요 이슈 브리핑을 최신순으로
          기록합니다.
        </p>
      </div>

      {/* Chronological Timeline (Newest First: Weekly+Event Shelves & Monthly Reports) */}
      <div className="mt-10 space-y-10">
        {timelineItems.map((item) => {
          if (item.kind === "monthly") {
            const report = item.report;
            const [year, month] = (report.asOf || report.date).split("-");
            const monthLabel = `${year}년 ${Number(month)}월`;
            return (
              <section
                key={`monthly-${report.slug}`}
                className="rounded-sm border border-hairline bg-white"
              >
                {/* Monthly Shelf Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-paper/70 px-6 py-4">
                  <div className="flex items-center gap-2.5">
                    <Compass className="h-4 w-4 text-accent" />
                    <h2 className="text-base font-bold tracking-tight text-ink sm:text-lg">
                      {monthLabel} 월간 리포트
                    </h2>
                  </div>
                  <span className="text-[11px] font-medium text-muted tabular-nums">
                    월간 종합 · {report.date}
                  </span>
                </div>

                {/* Full-Width Emphasized Monthly Card */}
                <div className="p-6">
                  <Link
                    href={`/reports/${report.slug}`}
                    className="group block rounded-sm border border-hairline bg-paper/45 p-6 transition-colors hover:border-ink/40 hover:bg-paper sm:p-7"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-sm bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-900 border border-amber-200/80">
                          {monthLabel}
                        </span>
                        <span className="rounded-sm bg-ink px-2 py-0.5 text-[11px] font-semibold text-paper">
                          [{report.track}]
                        </span>
                        <span className="text-xs text-muted">{report.sector}</span>
                      </div>
                      <span className="text-xs text-muted tabular-nums">
                        {report.date}
                      </span>
                    </div>

                    <h3 className="mt-4 text-xl font-bold leading-snug tracking-tight text-ink group-hover:text-accent sm:text-2xl">
                      {report.title}
                    </h3>
                    <p className="mt-2.5 max-w-4xl text-sm leading-relaxed text-muted sm:text-[15px]">
                      {report.subtitle}
                    </p>

                    {report.kpis && report.kpis.length > 0 && (
                      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-hairline pt-4 sm:grid-cols-3 lg:grid-cols-5">
                        {report.kpis.map((kpi, idx) => (
                          <div key={idx} className="rounded-sm bg-white px-3 py-2 border border-hairline/70">
                            <p className="text-[11px] text-muted">{kpi.label}</p>
                            <p className="mt-0.5 text-xs font-semibold text-ink tabular-nums sm:text-[13px]">
                              {kpi.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="h-3.5 w-3.5" />
                        {formatReadingLength(report)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-accent">
                        월간 리포트 전문 · PDF 보기
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </div>
              </section>
            );
          }

          const group = item.group;
          return (
            <section
              key={group.weekOrder}
              className="rounded-sm border border-hairline bg-white"
            >
              {/* Week Shelf Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-paper/70 px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-accent" />
                  <h2 className="text-base font-bold tracking-tight text-ink sm:text-lg">
                    {group.weekGroup}
                  </h2>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-muted">
                  <span>주간 리포트 {group.weeklyReports.length}</span>
                  <span>·</span>
                  <span>이벤트 {group.eventReports.length}</span>
                </div>
              </div>

              {/* Shelf Contents: Weekly + Events side by side */}
              <div className="grid divide-y divide-hairline lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                {/* Primary Weekly Report column */}
                <div className="p-6 lg:col-span-7">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-tight text-ink">
                    <BookOpen className="h-3.5 w-3.5 text-accent" />
                    주간 미국 증시 리포트
                  </p>

                  {group.weeklyReports.length > 0 ? (
                    <div className="mt-4 space-y-4">
                      {group.weeklyReports.map((report) => (
                        <Link
                          key={report.slug}
                          href={`/reports/${report.slug}`}
                          className="group block rounded-sm border border-hairline bg-paper/45 p-5 transition-colors hover:border-ink/40 hover:bg-paper"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="rounded-sm bg-ink px-2 py-0.5 text-[11px] font-semibold text-paper">
                              [{report.track}]
                            </span>
                            <span className="text-[11px] text-muted tabular-nums">
                              {report.date}
                            </span>
                          </div>
                          <h3 className="mt-3 text-lg font-bold leading-snug text-ink group-hover:text-accent">
                            {report.title}
                          </h3>
                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                            {report.subtitle}
                          </p>

                          {report.kpis && report.kpis.length > 0 && (
                            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-hairline pt-3 sm:grid-cols-3">
                              {report.kpis.slice(0, 3).map((kpi, idx) => (
                                <div key={idx}>
                                  <p className="text-[11px] text-muted">
                                    {kpi.label}
                                  </p>
                                  <p className="text-xs font-semibold text-ink tabular-nums">
                                    {kpi.value}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="mt-4 flex items-center justify-between text-xs text-muted">
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="h-3.5 w-3.5" />
                              {formatReadingLength(report)}
                            </span>
                            <span className="inline-flex items-center gap-1 font-medium text-ink">
                              전문 보기
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 rounded-sm border border-dashed border-hairline p-5 text-xs text-muted">
                      이 주차의 주간 리포트는 아직 등록되지 않았습니다.
                    </p>
                  )}
                </div>

                {/* Event Flash Reports column */}
                <div className="bg-paper/25 p-6 lg:col-span-5">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-tight text-accent">
                    <Zap className="h-3.5 w-3.5" />
                    이 주의 이벤트 ({group.eventReports.length})
                  </p>

                  {group.eventReports.length > 0 ? (
                    <div className="mt-4 space-y-3">
                      {group.eventReports.map((event) => (
                        <Link
                          key={event.slug}
                          href={`/reports/${event.slug}`}
                          className="group block rounded-sm border border-hairline bg-white p-4 transition-colors hover:border-accent/50"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span
                              className={`rounded-sm px-2 py-0.5 font-semibold ${
                                event.track === "이슈 브리핑"
                                  ? "bg-rose-50 text-rose-800"
                                  : "bg-accent-soft text-accent"
                              }`}
                            >
                              [{event.track}]
                            </span>
                            <span className="text-muted tabular-nums">
                              {event.date}
                            </span>
                          </div>
                          <h4 className="mt-2.5 text-sm font-bold leading-snug text-ink group-hover:text-accent">
                            {event.title}
                          </h4>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                            {event.subtitle}
                          </p>
                          <div className="mt-3 flex items-center justify-between text-[11px] text-muted">
                            <span className="tabular-nums">
                              {formatReadingLength(event)}
                            </span>
                            <span className="inline-flex items-center gap-0.5 font-medium text-accent">
                              분석 읽기
                              <ArrowUpRight className="h-3 w-3" />
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 rounded-sm border border-dashed border-hairline bg-white/60 p-5 text-xs text-muted">
                      이 주차에 별도 등록된 정기 이벤트 리포트가 없습니다.
                    </p>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
