import Link from "next/link";
import type { Metadata } from "next";
import { getAllReports } from "@/lib/reports";
import { ReportCard } from "@/components/ReportCard";

export const metadata: Metadata = {
  title: "거시 분석 · 심층 리서치",
  description:
    "미국 증시 연간 전략, 금리·실질금리·ERP 밸류에이션, 자본 사이클 거시 심층 분석 아카이브.",
  openGraph: {
    title: "거시 분석 · 심층 리서치 · 핀셋(Pincet)",
    description:
      "거시 유동성, 금리, 밸류에이션 감도, 섹터 로테이션 전략을 데이터로 검증하는 거시 심층 아카이브입니다.",
  },
};

export default function DeepMacroPage() {
  const allDeep = getAllReports().filter((r) => r.section === "deep");
  const reports = allDeep.filter((r) => r.deepType === "macro");
  const sectorCount = allDeep.filter((r) => r.deepType === "sector").length;
  const companyCount = allDeep.filter((r) => r.deepType === "company").length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-hairline pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
          DEEP RESEARCH · MACRO
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          거시 분석
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          미국 증시 연간 투자 전략, 금리·ERP 밸류에이션 감도, AI 설비투자 및 자본
          사이클의 거시적 분기점을 1차 데이터로 분석한 심층 리포트입니다.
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
            className="rounded-sm border border-hairline bg-white px-3.5 py-2 text-xs font-medium text-muted/80 transition-colors hover:border-ink/40 hover:text-ink"
          >
            {companyCount > 0 ? `기업 분석 (${companyCount})` : "기업 분석 (준비 중)"}
          </Link>
          <Link
            href="/deep/macro"
            className="rounded-sm bg-ink px-3.5 py-2 text-xs font-semibold text-paper"
          >
            거시 분석 ({reports.length})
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
