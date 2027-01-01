import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getAllReports } from "@/lib/reports";
import { ReportCard } from "@/components/ReportCard";

export const metadata: Metadata = {
  title: "기업 분석 · 심층 리서치",
  description: "미국 개별 기업 SEC 공시·단위경제·밸류에이션 심층 분석 아카이브.",
  openGraph: {
    title: "기업 분석 · 심층 리서치 · 핀셋(Pincet)",
    description:
      "섹터 밸류체인에서 초과 마진을 포획하는 핵심 상장사의 SEC 공시·현금흐름·밸류에이션을 검증합니다.",
  },
};

export default function DeepCompanyPage() {
  const allDeep = getAllReports().filter((r) => r.section === "deep");
  const reports = allDeep.filter((r) => r.deepType === "company");
  const sectorCount = allDeep.filter((r) => r.deepType === "sector").length;
  const macroCount = allDeep.filter((r) => r.deepType === "macro").length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-hairline pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
          DEEP RESEARCH · COMPANY
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          기업 분석
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          섹터 밸류체인에서 초과 마진을 포획하는 핵심 상장사의 SEC 공시·현금흐름·단위경제·밸류에이션을
          집중 검증합니다.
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
            className="rounded-sm border border-hairline bg-white px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:border-ink/40 hover:text-ink"
          >
            섹터 분석 ({sectorCount})
          </Link>
          <Link
            href="/deep/company"
            className="rounded-sm bg-ink px-3.5 py-2 text-xs font-semibold text-paper"
          >
            {reports.length > 0 ? `기업 분석 (${reports.length})` : "기업 분석 (준비 중)"}
          </Link>
          <Link
            href="/deep/macro"
            className="rounded-sm border border-hairline bg-white px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:border-ink/40 hover:text-ink"
          >
            거시 분석 ({macroCount})
          </Link>
        </div>
      </div>

      {reports.length > 0 ? (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <ReportCard key={report.slug} report={report} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-sm border border-hairline bg-white p-10 text-center sm:p-14">
          <p className="text-xs uppercase tracking-widest text-accent">
            IN PREPARATION
          </p>
          <h2 className="mt-2 text-xl font-bold text-ink">
            첫 번째 개별 기업 심층 리포트를 준비 중입니다
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted">
            현재 섹터 총론·기술 리포트에서 도출한 핵심 통제점 기업들을 대상으로 공시
            및 밸류에이션 검증을 진행하고 있습니다.
          </p>
          <Link
            href="/deep/sector"
            className="mt-6 inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-medium text-paper transition-colors hover:bg-accent"
          >
            <span>섹터 분석 먼저 보기</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
