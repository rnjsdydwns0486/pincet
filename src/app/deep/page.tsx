import Link from "next/link";
import type { Metadata } from "next";
import { getAllReports } from "@/lib/reports";
import { ReportCard } from "@/components/ReportCard";

export const metadata: Metadata = {
  title: "심층 리서치",
  description: "미국 주식·딥테크 섹터 분석 및 개별 기업 심층 리서치 아카이브",
};

export default function DeepAllPage() {
  const reports = getAllReports().filter((r) => r.section === "deep");
  const sectorCount = reports.filter((r) => r.deepType !== "company").length;
  const companyCount = reports.filter((r) => r.deepType === "company").length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-hairline pb-8">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
          DEEP RESEARCH
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          심층 리서치
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          1차 공시·공학 문헌·단위경제(TCO)로 산업의 물리적 병목과 기업의 초과 마진
          통제점을 끝까지 파고드는 장문 아티클과 기관급 PDF 아카이브입니다.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Link
            href="/deep"
            className="rounded-sm bg-ink px-3.5 py-2 text-xs font-semibold text-paper"
          >
            전체 ({reports.length})
          </Link>
          <Link
            href="/deep/sector"
            className="rounded-sm border border-hairline bg-white px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:border-ink/40 hover:text-ink"
          >
            섹터 분석 ({sectorCount})
          </Link>
          <Link
            href="/deep/company"
            className="rounded-sm border border-hairline bg-white px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:border-ink/40 hover:text-ink"
          >
            기업 분석 ({companyCount})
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
