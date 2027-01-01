"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar as CalendarIcon,
  Clock,
  Flame,
  CheckCircle2,
} from "lucide-react";
import type { CalendarCategory, CalendarEvent } from "@/lib/calendar";

interface CalendarBoardProps {
  events: CalendarEvent[];
}

const CATEGORY_META: Record<
  CalendarCategory,
  { label: string; badgeClass: string }
> = {
  macro: {
    label: "거시 지표",
    badgeClass: "bg-accent-soft text-accent",
  },
  earnings: {
    label: "실적 발표",
    badgeClass: "bg-violet-50 text-violet-800",
  },
  policy: {
    label: "정책 · 규제",
    badgeClass: "bg-rose-50 text-rose-700",
  },
  bond: {
    label: "국채 · 유동성",
    badgeClass: "bg-amber-50 text-amber-900",
  },
  sector: {
    label: "섹터 이벤트",
    badgeClass: "bg-emerald-50 text-emerald-800",
  },
};

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function getTodayYmdKst(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

function diffDays(targetYmd: string, baseYmd: string): number {
  const t = new Date(`${targetYmd}T00:00:00Z`).getTime();
  const b = new Date(`${baseYmd}T00:00:00Z`).getTime();
  return Math.round((t - b) / (1000 * 60 * 60 * 24));
}

function formatDateLabel(ymd: string): { short: string; weekday: string; monthLabel: string } {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const weekday = WEEKDAYS[dt.getUTCDay()];
  return {
    short: `${String(m).padStart(2, "0")}.${String(d).padStart(2, "0")}`,
    weekday,
    monthLabel: `${y}년 ${m}월`,
  };
}

function DdayBadge({ diff }: { diff: number }) {
  if (diff < 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-muted">
        <CheckCircle2 className="h-3 w-3" />
        종료
      </span>
    );
  }
  if (diff === 0) {
    return (
      <span className="inline-flex items-center rounded-sm bg-accent px-2 py-0.5 text-[11px] font-semibold text-paper">
        오늘 · D-DAY
      </span>
    );
  }
  if (diff <= 3) {
    return (
      <span className="inline-flex items-center rounded-sm bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 tabular-nums">
        D-{diff}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-sm border border-hairline bg-paper px-2 py-0.5 text-[11px] font-medium text-muted tabular-nums">
      D-{diff}
    </span>
  );
}

export function CalendarBoard({ events }: CalendarBoardProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | CalendarCategory
  >("all");
  const [highOnly, setHighOnly] = useState(false);
  const [showPast, setShowPast] = useState(false);

  const today = useMemo(() => getTodayYmdKst(), []);

  // Next key high-importance event for the spotlight banner
  const nextSpotlight = useMemo(() => {
    return (
      events.find(
        (e) => e.importance === "high" && diffDays(e.date, today) >= 0
      ) ||
      events.find((e) => diffDays(e.date, today) >= 0) ||
      null
    );
  }, [events, today]);

  const { upcomingGroups, pastGroups } = useMemo(() => {
    const filtered = events.filter((e) => {
      if (selectedCategory !== "all" && e.category !== selectedCategory) {
        return false;
      }
      if (highOnly && e.importance !== "high") {
        return false;
      }
      return true;
    });

    const upcomingMap = new Map<string, CalendarEvent[]>();
    const pastMap = new Map<string, CalendarEvent[]>();

    for (const ev of filtered) {
      const diff = diffDays(ev.date, today);
      const targetMap = diff >= 0 ? upcomingMap : pastMap;
      if (!targetMap.has(ev.date)) targetMap.set(ev.date, []);
      targetMap.get(ev.date)!.push(ev);
    }

    const upcoming = Array.from(upcomingMap.entries()).sort(([a], [b]) =>
      a > b ? 1 : -1
    );
    const past = Array.from(pastMap.entries()).sort(([a], [b]) =>
      a < b ? 1 : -1
    );

    return { upcomingGroups: upcoming, pastGroups: past };
  }, [events, selectedCategory, highOnly, today]);

  return (
    <div className="space-y-8">
      {/* Next Major Event Spotlight */}
      {nextSpotlight && (
        <div className="rounded-sm border border-accent/30 bg-white p-5 shadow-[0_6px_24px_rgba(20,20,19,0.04)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-accent">
                <Flame className="h-3.5 w-3.5" />
                NEXT KEY EVENT
              </span>
              <DdayBadge diff={diffDays(nextSpotlight.date, today)} />
            </div>
            <span className="text-xs text-muted tabular-nums">
              {nextSpotlight.date} ({formatDateLabel(nextSpotlight.date).weekday})
              {nextSpotlight.timeKst ? ` · ${nextSpotlight.timeKst}` : ""}
            </span>
          </div>

          <h2 className="mt-3 text-lg font-bold tracking-tight text-ink sm:text-xl">
            {nextSpotlight.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {nextSpotlight.summary}
          </p>

          {nextSpotlight.reportSlug && (
            <div className="mt-4">
              <Link
                href={`/reports/${nextSpotlight.reportSlug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
              >
                <span>관련 핀셋 리포트 보기</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Filter Controls */}
      <div className="flex flex-col gap-3 border-b border-hairline pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: "all", label: "전체" },
              { key: "macro", label: "거시 지표" },
              { key: "earnings", label: "실적 발표" },
              { key: "policy", label: "정책 · 규제" },
              { key: "bond", label: "국채 · 유동성" },
              { key: "sector", label: "섹터 이벤트" },
            ] as const
          ).map((tab) => {
            const active = selectedCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedCategory(tab.key)}
                className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-ink text-paper"
                    : "border border-hairline bg-white text-muted hover:border-ink/40 hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHighOnly((v) => !v)}
            className={`rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors ${
              highOnly
                ? "border-accent bg-accent-soft text-accent"
                : "border-hairline bg-white text-muted hover:text-ink"
            }`}
          >
            핵심 일정만
          </button>
          <button
            type="button"
            onClick={() => setShowPast((v) => !v)}
            className={`rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors ${
              showPast
                ? "border-ink bg-paper text-ink"
                : "border-hairline bg-white text-muted hover:text-ink"
            }`}
          >
            지난 일정 ({pastGroups.reduce((acc, [, list]) => acc + list.length, 0)})
          </button>
        </div>
      </div>

      {/* Upcoming Schedule */}
      <section>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold tracking-tight text-ink">
            다가오는 주요 일정
          </h3>
          <span className="text-xs text-muted">
            한국 시간(KST) 기준 ·{" "}
            {upcomingGroups.reduce((acc, [, list]) => acc + list.length, 0)}건
          </span>
        </div>

        {upcomingGroups.length === 0 ? (
          <div className="mt-5 rounded-sm border border-dashed border-hairline bg-white p-8 text-center text-sm text-muted">
            선택한 조건에 해당하는 예정 일정이 없습니다.
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {upcomingGroups.map(([date, dayEvents]) => {
              const info = formatDateLabel(date);
              const diff = diffDays(date, today);
              return (
                <div
                  key={date}
                  className="grid gap-3 md:grid-cols-12 md:gap-6"
                >
                  {/* Date column */}
                  <div className="flex items-center gap-2.5 md:col-span-3 md:flex-col md:items-start md:gap-1.5 md:pt-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-lg font-bold tracking-tight text-ink tabular-nums">
                        {info.short}
                      </span>
                      <span className="text-xs font-medium text-muted">
                        ({info.weekday})
                      </span>
                    </div>
                    <DdayBadge diff={diff} />
                  </div>

                  {/* Events column */}
                  <div className="space-y-3 md:col-span-9">
                    {dayEvents.map((ev) => {
                      const cat = CATEGORY_META[ev.category];
                      return (
                        <div
                          key={ev.id}
                          className={`rounded-sm border bg-white p-4 sm:p-5 ${
                            ev.importance === "high"
                              ? "border-ink/25"
                              : "border-hairline"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              <span
                                className={`rounded-sm px-2 py-0.5 font-semibold ${cat.badgeClass}`}
                              >
                                {cat.label}
                              </span>
                              {ev.ticker && (
                                <span className="rounded-sm border border-hairline bg-paper px-1.5 py-0.5 font-semibold text-ink">
                                  {ev.ticker}
                                </span>
                              )}
                              {ev.isBig6 && (
                                <span className="rounded-sm border border-accent/30 bg-white px-1.5 py-0.5 font-semibold text-accent">
                                  12대 지표
                                </span>
                              )}
                              {ev.importance === "high" && !ev.isBig6 && (
                                <span className="rounded-sm bg-ink px-1.5 py-0.5 font-medium text-paper">
                                  핵심
                                </span>
                              )}
                              {ev.confirmed === false && (
                                <span className="rounded-sm border border-dashed border-hairline px-1.5 py-0.5 text-muted">
                                  일정 미확정
                                </span>
                              )}
                            </div>

                            {ev.timeKst && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-muted tabular-nums">
                                <Clock className="h-3 w-3" />
                                {ev.timeKst}
                              </span>
                            )}
                          </div>

                          <h4 className="mt-2.5 text-[15px] font-bold leading-snug text-ink sm:text-base">
                            {ev.title}
                          </h4>

                          <p className="mt-1.5 text-sm leading-relaxed text-muted">
                            {ev.summary}
                          </p>

                          {ev.result && (
                            <div className="mt-3 rounded-sm bg-paper px-3 py-2 text-xs font-medium text-ink tabular-nums">
                              발표 결과: {ev.result}
                            </div>
                          )}

                          {ev.reportSlug && (
                            <div className="mt-3 border-t border-hairline/70 pt-3">
                              <Link
                                href={`/reports/${ev.reportSlug}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                              >
                                <span>핀셋 분석 리포트 보기</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Past Events (expandable) */}
      {showPast && pastGroups.length > 0 && (
        <section className="border-t border-hairline pt-8">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-muted" />
            <h3 className="text-sm font-bold tracking-tight text-ink">
              지난 일정 · 발표 결과
            </h3>
          </div>

          <div className="mt-5 space-y-4">
            {pastGroups.map(([date, dayEvents]) => {
              const info = formatDateLabel(date);
              return (
                <div
                  key={date}
                  className="grid gap-3 md:grid-cols-12 md:gap-6"
                >
                  <div className="flex items-center gap-2 md:col-span-3 md:flex-col md:items-start md:pt-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-bold text-muted tabular-nums">
                        {info.short}
                      </span>
                      <span className="text-xs text-muted">({info.weekday})</span>
                    </div>
                    <DdayBadge diff={-1} />
                  </div>

                  <div className="space-y-3 md:col-span-9">
                    {dayEvents.map((ev) => {
                      const cat = CATEGORY_META[ev.category];
                      return (
                        <div
                          key={ev.id}
                          className="rounded-sm border border-hairline bg-paper/50 p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span
                              className={`rounded-sm px-2 py-0.5 font-semibold ${cat.badgeClass}`}
                            >
                              {cat.label}
                            </span>
                            {ev.isBig6 && (
                              <span className="rounded-sm border border-accent/30 bg-white px-1.5 py-0.5 font-semibold text-accent">
                                12대 지표
                              </span>
                            )}
                          </div>
                          <h4 className="mt-2 text-[15px] font-bold text-ink">
                            {ev.title}
                          </h4>
                          {ev.result && (
                            <p className="mt-1.5 rounded-sm border border-hairline bg-white px-3 py-2 text-xs font-semibold text-ink tabular-nums">
                              {ev.result}
                            </p>
                          )}
                          <p className="mt-2 text-xs leading-relaxed text-muted">
                            {ev.summary}
                          </p>
                          {ev.reportSlug && (
                            <div className="mt-3">
                              <Link
                                href={`/reports/${ev.reportSlug}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                              >
                                <span>핀셋 분석 리포트 보기</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
