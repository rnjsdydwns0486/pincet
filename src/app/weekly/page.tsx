import { Suspense } from "react";
import type { Metadata } from "next";
import { getMonthlyReports, getWeeklyLibraryGroups } from "@/lib/reports";
import { PeriodicReportsBoard } from "@/components/PeriodicReportsBoard";

export const metadata: Metadata = {
  title: "정기 리포트",
  description:
    "월간 미국 증시 종합 리포트, 주차별 주간 리포트, 12대 핵심 거시 지표(FOMC·의사록·CPI·PPI·PCE·NFP·JOLTs·GDP·소매판매·ISM PMI·CB 소비자신뢰지수) 이벤트 분석 아카이브.",
  openGraph: {
    title: "정기 리포트 · 핀셋(Pincet)",
    description:
      "월간 종합·주간 미국 증시 전망·12대 핵심 거시 지표 이벤트 분석을 한곳에서 확인하세요.",
  },
};

export default function PeriodicReportsPage() {
  const monthlyReports = getMonthlyReports();
  const weeklyGroups = getWeeklyLibraryGroups();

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
          월간 미국 증시 종합 리포트, 매주 발행되는 주간 리포트, 그리고 12대 핵심 거시
          지표(FOMC 금리 결정·의사록, CPI·PPI·PCE, NFP·JOLTs, GDP·소매판매·ISM
          제조업/서비스업 PMI·CB 소비자신뢰지수) 이벤트 분석을 3개 탭으로 정리합니다.
        </p>

        <Suspense fallback={null}>
          <PeriodicReportsBoard
            monthlyReports={monthlyReports}
            weeklyGroups={weeklyGroups}
          />
        </Suspense>
      </div>
    </div>
  );
}
