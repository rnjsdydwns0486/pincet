import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Clock, Calendar, FileText, Instagram, ArrowUpRight } from "lucide-react";
import { formatReadingLength, getAllReports, getReportBySlug } from "@/lib/reports";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { PdfShowcaseCard } from "@/components/PdfShowcaseCard";
import { TableOfContents } from "@/components/TableOfContents";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const reports = getAllReports();
  return reports.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const report = getReportBySlug(slug);
  if (!report) return { title: "리포트를 찾을 수 없습니다" };

  return {
    title: report.title,
    description: report.subtitle,
    openGraph: {
      title: `${report.title} · 핀셋(Pincet)`,
      description: report.subtitle,
      type: "article",
    },
  };
}

export default async function ReportPage({ params }: PageProps) {
  const { slug } = await params;
  const report = getReportBySlug(slug);
  if (!report) notFound();

  const allReports = getAllReports();
  const related = allReports
    .filter((r) => r.slug !== report.slug)
    .slice(0, 2);

  const backHref =
    report.section === "weekly"
      ? report.weeklyType === "monthly"
        ? "/weekly?tab=monthly"
        : report.weeklyType === "event"
          ? "/weekly?tab=event"
          : "/weekly?tab=weekly"
      : report.deepType === "company"
        ? "/deep/company"
        : report.deepType === "macro"
          ? "/deep/macro"
          : "/deep/sector";

  const backLabel =
    report.section === "weekly"
      ? report.weeklyType === "monthly"
        ? "정기 리포트 · 월간"
        : report.weeklyType === "event"
          ? "정기 리포트 · 이벤트"
          : "정기 리포트 · 주간"
      : report.deepType === "company"
        ? "심층 리서치 · 기업 분석"
        : report.deepType === "macro"
          ? "심층 리서치 · 거시 분석"
          : "심층 리서치 · 섹터 분석";

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Back link */}
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{backLabel}</span>
      </Link>

      {/* Report Header */}
      <header className="mt-6 border-b border-hairline pb-8">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span
            className={`rounded-sm px-2.5 py-0.5 font-semibold ${
              report.section === "deep"
                ? "bg-accent-soft text-accent"
                : report.weeklyType === "monthly"
                  ? "bg-amber-50 text-amber-900"
                  : "bg-stone-100 text-stone-700"
            }`}
          >
            [{report.track}]
          </span>
          <span className="font-medium text-muted">{report.sector}</span>
          {report.weekGroup && (
            <span className="rounded-sm border border-hairline bg-white px-2 py-0.5 text-[11px] text-ink">
              {report.weekGroup}
            </span>
          )}
          <span className="text-hairline">|</span>
          <span className="inline-flex items-center gap-1 text-muted tabular-nums">
            <Calendar className="h-3.5 w-3.5" />
            발행 {report.date}
          </span>
          {report.asOf && (
            <span className="text-muted tabular-nums">
              · 데이터 기준 {report.asOf}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-muted tabular-nums">
            <Clock className="h-3.5 w-3.5" />
            {formatReadingLength(report)}
          </span>
        </div>

        <h1 className="mt-4 max-w-4xl text-2xl font-bold leading-[1.28] tracking-tight text-ink sm:text-4xl">
          {report.title}
        </h1>

        {report.subtitle && (
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
            {report.subtitle}
          </p>
        )}

        {/* KPI Strip */}
        {report.kpis && report.kpis.length > 0 && (
          <div className="mt-7 grid grid-cols-2 gap-2.5 lg:grid-cols-5">
            {report.kpis.map((kpi, idx) => (
              <div
                key={idx}
                className="rounded-sm border border-hairline bg-white px-3.5 py-2.5 sm:px-4 sm:py-3"
              >
                <p className="text-[11px] font-medium leading-snug text-muted">
                  {kpi.label}
                </p>
                <p className="mt-1 text-xs font-semibold leading-snug text-ink tabular-nums sm:text-sm">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>
        )}
      </header>

      {/* Executive Summary Box (if present in frontmatter) */}
      {report.executiveSummary && report.executiveSummary.length > 0 && (
        <section className="mt-8 rounded-sm border border-hairline bg-white p-5 sm:p-6">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
            EXECUTIVE SUMMARY
          </p>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink/90">
            {report.executiveSummary.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Dual-Asset Institutional PDF Showcase */}
      {report.pdfPath && (
        <PdfShowcaseCard
          pdfPath={report.pdfPath}
          title={report.title}
          pdfLabel={report.pdfLabel}
          defaultOpen={
            report.section === "weekly" || report.track === "월간 전망"
          }
        />
      )}

      {/* 2-Column Body + Sticky TOC */}
      <div className="mt-10 grid gap-12 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-9">
          {report.section === "deep" && (
            <div className="mb-6 flex items-center gap-2 border-b border-ink pb-3">
              <p className="text-xs font-semibold tracking-tight text-accent">
                아티클 전문
              </p>
              <span className="text-xs text-muted tabular-nums">
                · {formatReadingLength(report)}
              </span>
            </div>
          )}
          <MarkdownRenderer content={report.content} slug={report.slug} />

          {/* Instagram Community CTA Banner */}
          <div className="mt-14 flex flex-col justify-between gap-4 rounded-sm border border-accent/25 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                PINCET ON INSTAGRAM
              </p>
              <p className="mt-1 text-sm font-bold text-ink">
                새 리포트 발행 알림과 핵심 요약 카드를 @pincet_research에서 받아보세요
              </p>
            </div>
            <a
              href="https://www.instagram.com/pincet_research"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-medium text-paper transition-colors hover:bg-accent"
            >
              <Instagram className="h-3.5 w-3.5" />
              <span>@pincet_research 바로가기</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-3">
          <TableOfContents headings={report.headings} pdfPath={report.pdfPath} />
        </div>
      </div>

      {/* Related Reports */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-hairline pb-8 pt-12">
          <p className="text-[11px] uppercase tracking-widest text-muted">
            READ NEXT
          </p>
          <h2 className="mt-1.5 text-xl font-bold text-ink">다른 리포트 보기</h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/reports/${item.slug}`}
                className="group rounded-sm border border-hairline bg-white p-5 transition-colors hover:border-ink/40"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-accent">
                    [{item.track}] {item.sector}
                  </span>
                  <span className="text-muted">{item.date}</span>
                </div>
                <h3 className="mt-2.5 text-base font-bold text-ink group-hover:text-accent">
                  {item.title}
                </h3>
                <div className="mt-3 flex items-center gap-3 text-xs text-muted">
                  <span>약 {item.readingTimeMin}분</span>
                  {item.pdfPath && (
                    <span className="inline-flex items-center gap-1 text-accent">
                      <FileText className="h-3 w-3" />
                      PDF 포함
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
