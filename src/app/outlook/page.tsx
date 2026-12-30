import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Compass } from "lucide-react";
import { getAllReports } from "@/lib/reports";
import { ReportCard } from "@/components/ReportCard";

export const metadata: Metadata = {
  title: "시장 전망",
  description: "연간·월간 미국 증시 전망 및 지금 주목해야 할 핵심 섹터 전망 리포트 아카이브",
};

export default function MarketOutlookPage() {
  const reports = getAllReports().filter((r) => r.section === "outlook");

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-hairline pb-8">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent">
          MARKET OUTLOOK
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          시장 전망
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          연간·월간 미국 증시 전망과 현 시점 주목해야 할 핵심 섹터·테마의 중장기 방향성을
          거시 데이터와 자본 사이클로 짚어냅니다.
        </p>
      </div>

      {reports.length > 0 ? (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <ReportCard key={report.slug} report={report} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-sm border border-hairline bg-white p-10 text-center sm:p-14">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-sm bg-accent-soft text-accent">
            <Compass className="h-5 w-5" />
          </div>
          <p className="mt-4 font-mono text-xs uppercase tracking-widest text-accent">
            UPCOMING OUTLOOK
          </p>
          <h2 className="mt-2 text-xl font-bold text-ink">
            2027년 미국 증시 전망 리포트를 집필 중입니다
          </h2>
          <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-muted">
            연간·월간 증시 전망과 현 시점 주목해야 할 핵심 섹터 전망 리포트가 이곳에
            순차적으로 발행됩니다.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/weekly"
              className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-medium text-paper transition-colors hover:bg-accent"
            >
              <span>주간 · 이벤트 도서관 보기</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/deep/sector"
              className="inline-flex items-center gap-1.5 rounded-sm border border-hairline bg-paper px-4 py-2.5 text-xs font-medium text-ink transition-colors hover:border-ink"
            >
              <span>심층 섹터 분석 보기</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
