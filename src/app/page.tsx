import Link from "next/link";
import { ArrowRight, FileText, Clock, ArrowUpRight } from "lucide-react";
import { getAllReports } from "@/lib/reports";
import { ReportCatalog } from "@/components/ReportCatalog";
import { SubscribeForm } from "@/components/SubscribeForm";

export default function HomePage() {
  const reports = getAllReports();
  const featured = reports.find((r) => r.featured) || reports[0];

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      {/* Editorial Hero — bzcase cadence + mobile-first featured report for Instagram visitors */}
      <section className="grid gap-10 border-b border-hairline py-14 sm:py-20 lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
            US EQUITY &amp; DEEP TECH RESEARCH
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-[1.18] tracking-tight text-ink sm:text-5xl">
            환상을 걷어내고,
            <br />
            병목과 숫자만 집어 읽다.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">
            핀셋(Pincet)은 미국 주식과 딥테크 산업을 1차 공시·공학 문헌·단위경제(TCO)로
            분해합니다. 화려한 시연 뒤에 숨은 물리적 한계와 초과 마진이 쌓이는 진짜 통제점을
            찾습니다.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="#archive"
              className="inline-flex items-center gap-2 rounded-sm bg-ink px-5 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent"
            >
              <span>리포트 보기</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#subscribe"
              className="inline-flex items-center gap-2 rounded-sm border border-hairline bg-white px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-ink"
            >
              <span>뉴스레터 구독</span>
            </Link>
          </div>
        </div>

        {/* Featured Latest Report Card — ideal for mobile Instagram link-in-bio */}
        {featured && (
          <div className="lg:col-span-5">
            <div className="rounded-sm border border-hairline bg-white p-6 shadow-[0_10px_30px_rgba(20,20,19,0.04)]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold uppercase tracking-wider text-accent">
                  LATEST ISSUE
                </span>
                <span className="font-mono text-muted tabular-nums">
                  {featured.date}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-sm bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                  [{featured.track}]
                </span>
                <span className="text-xs text-muted">{featured.sector}</span>
              </div>

              <Link
                href={`/reports/${featured.slug}`}
                className="group mt-3 block"
              >
                <h2 className="text-lg font-bold leading-snug tracking-tight text-ink group-hover:text-accent sm:text-xl">
                  {featured.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                  {featured.subtitle}
                </p>
              </Link>

              {featured.kpis && featured.kpis.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 rounded-sm bg-paper p-3.5">
                  {featured.kpis.slice(0, 2).map((kpi, i) => (
                    <div key={i}>
                      <p className="text-[11px] text-muted">{kpi.label}</p>
                      <p className="mt-0.5 font-mono text-xs font-semibold text-ink tabular-nums">
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/reports/${featured.slug}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-medium text-paper transition-colors hover:bg-accent"
                >
                  <span>풀버전 아티클 읽기</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                {featured.pdfPath && (
                  <a
                    href={featured.pdfPath}
                    download
                    className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-hairline bg-paper px-3.5 py-2.5 text-xs font-medium text-ink transition-colors hover:border-ink"
                  >
                    <FileText className="h-3.5 w-3.5 text-accent" />
                    <span>PDF</span>
                  </a>
                )}
              </div>

              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
                <Clock className="h-3 w-3" />
                <span>
                  약 {featured.readingTimeMin}분 분량 ·{" "}
                  {(featured.charCount / 10000).toFixed(1)}만 자 원문
                </span>
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Filterable Report Archive */}
      <ReportCatalog reports={reports} />

      {/* 3 Editorial Principles — bzcase style */}
      <section
        id="principles"
        className="border-t border-hairline py-16 sm:py-20"
      >
        <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
          METHODOLOGY
        </p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          핀셋의 분석 관점
        </h2>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          <div className="border-t border-ink pt-5">
            <p className="font-mono text-xs text-accent">01</p>
            <h3 className="mt-2 text-base font-bold text-ink">
              통념이 아니라 물리적 병목부터
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              미디어 헤드라인과 데모 영상 대신 SEC 공시, IFR·NASA·Epoch AI 같은 1차
              문헌에서 출발합니다. 기술이 양산으로 넘어갈 때 부딪히는 감속기·전력·방열·속도
              제약을 숫자로 분해합니다.
            </p>
          </div>

          <div className="border-t border-ink pt-5">
            <p className="font-mono text-xs text-accent">02</p>
            <h3 className="mt-2 text-base font-bold text-ink">
              초과 마진이 귀속되는 통제점
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              산업이 커진다고 완제품 조립사가 돈을 버는 것은 아닙니다. BOM 원가 구조와
              단위경제(TCO)를 뜯어내 실제로 65~75% 매출총이익률을 독점하는 밸류체인 병목
              레이어를 추적합니다.
            </p>
          </div>

          <div className="border-t border-ink pt-5">
            <p className="font-mono text-xs text-accent">03</p>
            <h3 className="mt-2 text-base font-bold text-ink">
              틀릴 수 있는 조건까지 숫자로
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              거시·전략 리포트에서는 막연한 낙관이나 비관을 배제합니다. Base·Bull·Bear
              확률 시나리오와 함께 기본 뷰가 즉시 폐기되는 무효화 트리거(Invalidation
              Trigger)를 사전에 못 박습니다.
            </p>
          </div>
        </div>
      </section>

      {/* Subscribe Section */}
      <section className="pb-20">
        <SubscribeForm />
      </section>
    </div>
  );
}
