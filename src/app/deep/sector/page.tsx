import Link from "next/link";
import type { Metadata } from "next";
import { getAllReports } from "@/lib/reports";
import { ReportCard } from "@/components/ReportCard";

export const metadata: Metadata = {
  title: "섹터 분석 · 심층 리서치",
  description: "딥테크·미국 주식 섹터 총론 및 핵심 기술 병목 심층 분석 아카이브.",
  openGraph: {
    title: "섹터 분석 · 심층 리서치 · 핀셋(Pincet)",
    description:
      "로보틱스·우주·AI 인프라 등 핵심 딥테크 산업의 구조적 전환을 [총론]과 [기술] 트랙으로 분해합니다.",
  },
};

export default function DeepSectorPage() {
  const allDeep = getAllReports().filter((r) => r.section === "deep");
  const reports = allDeep.filter((r) => r.deepType === "sector");
  const companyCount = allDeep.filter((r) => r.deepType === "company").length;
  const macroCount = allDeep.filter((r) => r.deepType === "macro").length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-hairline pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
          DEEP RESEARCH · SECTOR
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          섹터 분석
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          로보틱스·우주·AI 인프라 등 핵심 딥테크 산업의 구조적 전환을 [총론]과
          [기술] 트랙으로 분해한 심층 리포트와 PDF 원문입니다.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Link
            href="/deep"
            className="rounded-sm border border-hairline bg-white px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:border-ink/40 hover:text-ink"
          >
            전체 ({allDeep.length})
          </Link>
          <Link
            href="/deep/sector"
            className="rounded-sm bg-ink px-3.5 py-2 text-xs font-semibold text-paper"
          >
            섹터 분석 ({reports.length})
          </Link>
          <Link
            href="/deep/company"
            className="rounded-sm border border-hairline bg-white px-3.5 py-2 text-xs font-medium text-muted/80 transition-colors hover:border-ink/40 hover:text-ink"
          >
            {companyCount > 0 ? `기업 분석 (${companyCount})` : "기업 분석 (준비 중)"}
          </Link>
          <Link
            href="/deep/macro"
            className="rounded-sm border border-hairline bg-white px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:border-ink/40 hover:text-ink"
          >
            거시 분석 ({macroCount})
          </Link>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reports.map((report) => (
          <ReportCard key={report.slug} report={report} />
        ))}
      </div>
    </div>
  );
}
