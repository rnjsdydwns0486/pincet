import type { Metadata } from "next";
import { getAllReports } from "@/lib/reports";
import { ReportCard } from "@/components/ReportCard";

export const metadata: Metadata = {
  title: "전체 리포트 아카이브",
  description:
    "핀셋(Pincet)이 발행한 심층 리서치, 월간·주간 정기 리포트, 12대 핵심 거시 지표 이벤트 분석 전체 아카이브.",
  openGraph: {
    title: "전체 리포트 아카이브 · 핀셋(Pincet)",
    description:
      "미국 주식·딥테크 심층 리서치 및 정기 리포트 전체 목록을 한눈에 확인하세요.",
  },
};

export default function AllReportsPage() {
  const reports = getAllReports();

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-hairline pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
          ALL REPORTS
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          전체 리포트 아카이브
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          핀셋(Pincet)이 발행한 전체 {reports.length}편의 리포트를 최신 발행일 순으로
          확인할 수 있습니다.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reports.map((report) => (
          <ReportCard key={report.slug} report={report} />
        ))}
      </div>
    </div>
  );
}
