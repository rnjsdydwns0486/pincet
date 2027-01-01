"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Calendar, BookOpen, Zap, ArrowUpRight, Clock, Compass } from "lucide-react";
import { formatReadingLength, type ReportMeta } from "@/lib/report-utils";
import { ReportCard } from "@/components/ReportCard";

interface WeeklyGroup {
  weekOrder: string;
  weekGroup: string;
  weeklyReports: ReportMeta[];
  eventReports: ReportMeta[];
}

interface PeriodicReportsBoardProps {
  monthlyReports: ReportMeta[];
  weeklyGroups: WeeklyGroup[];
}

type PeriodicTab = "monthly" | "weekly" | "event";

export function PeriodicReportsBoard({
  monthlyReports,
  weeklyGroups,
}: PeriodicReportsBoardProps) {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const initialTab: PeriodicTab =
    tabParam === "monthly" || tabParam === "event" ? tabParam : "weekly";
  const [activeTab, setActiveTab] = useState<PeriodicTab>(initialTab);

  useEffect(() => {
    if (tabParam === "monthly" || tabParam === "weekly" || tabParam === "event") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const weeklyOnlyGroups = weeklyGroups.filter((g) => g.weeklyReports.length > 0);
  const eventOnlyGroups = weeklyGroups.filter((g) => g.eventReports.length > 0);
  const weeklyCount = weeklyGroups.reduce(
    (sum, g) => sum + g.weeklyReports.length,
    0
  );
  const eventCount = weeklyGroups.reduce(
    (sum, g) => sum + g.eventReports.length,
    0
  );

  const tabs: { id: PeriodicTab; label: string; count: number }[] = [
    { id: "monthly", label: "월간", count: monthlyReports.length },
    { id: "weekly", label: "주간", count: weeklyCount },
    { id: "event", label: "이벤트", count: eventCount },
  ];

  return (
    <div>
      {/* 3 Tabs: 월간 · 주간 · 이벤트 */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-sm px-4 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-ink text-paper"
                  : "border border-hairline bg-white text-muted hover:border-ink/40 hover:text-ink"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* Tab 1: 월간 */}
      {activeTab === "monthly" && (
        <div className="mt-10">
          {monthlyReports.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {monthlyReports.map((report) => (
                <ReportCard key={report.slug} report={report} />
              ))}
            </div>
          ) : (
            <div className="rounded-sm border border-hairline bg-white p-10 text-center">
              <Compass className="mx-auto h-6 w-6 text-accent" />
              <p className="mt-3 text-sm font-semibold text-ink">
                월간 리포트를 준비 중입니다
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: 주간 */}
      {activeTab === "weekly" && (
        <div className="mt-10 space-y-6">
          {weeklyOnlyGroups.map((group) => (
            <section
              key={group.weekOrder}
              className="rounded-sm border border-hairline bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-paper/70 px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-accent" />
                  <h2 className="text-base font-bold tracking-tight text-ink sm:text-lg">
                    {group.weekGroup}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                  <BookOpen className="h-3.5 w-3.5 text-accent" />
                  주간 미국 증시 리포트 {group.weeklyReports.length}편
                </span>
              </div>

              <div className="grid gap-4 p-6 md:grid-cols-2">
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
                            <p className="text-[11px] text-muted">{kpi.label}</p>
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
            </section>
          ))}
        </div>
      )}

      {/* Tab 3: 이벤트 */}
      {activeTab === "event" && (
        <div className="mt-10 space-y-6">
          {eventOnlyGroups.map((group) => (
            <section
              key={group.weekOrder}
              className="rounded-sm border border-hairline bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-paper/70 px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-accent" />
                  <h2 className="text-base font-bold tracking-tight text-ink sm:text-lg">
                    {group.weekGroup}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                  <Zap className="h-3.5 w-3.5" />
                  이벤트 분석 {group.eventReports.length}편
                </span>
              </div>

              <div className="grid gap-4 p-6 md:grid-cols-2 lg:grid-cols-3">
                {group.eventReports.map((event) => (
                  <Link
                    key={event.slug}
                    href={`/reports/${event.slug}`}
                    className="group flex flex-col justify-between rounded-sm border border-hairline bg-paper/35 p-5 transition-colors hover:border-accent/50 hover:bg-white"
                  >
                    <div>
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
                      <h3 className="mt-3 text-base font-bold leading-snug text-ink group-hover:text-accent">
                        {event.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                        {event.subtitle}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-[11px] text-muted">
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
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
