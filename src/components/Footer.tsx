import Link from "next/link";
import { Instagram, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-ink">핀셋</span>
            <span className="text-xs text-muted">PINCET</span>
          </div>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-muted">
            미국 주식과 딥테크 산업의 물리적 병목, 단위경제, 거시 신용 사이클을 1차
            공시와 데이터로 검증합니다. 본 아카이브의 모든 콘텐츠는 정보 제공 목적이며
            특정 종목의 매수·매도 권유가 아닙니다.
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 text-xs text-muted sm:items-end">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/deep/sector" className="hover:text-ink">
              섹터 분석
            </Link>
            <Link href="/deep/company" className="hover:text-ink">
              기업 분석
            </Link>
            <Link href="/deep/macro" className="hover:text-ink">
              거시 분석
            </Link>
            <Link href="/weekly" className="hover:text-ink">
              정기 리포트
            </Link>
            <Link href="/calendar" className="hover:text-ink">
              주요 일정
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://www.instagram.com/pincet_research"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
            >
              <Instagram className="h-3.5 w-3.5" />
              <span>@pincet_research</span>
            </a>
            <a
              href="mailto:rnjsdydwns0486@gmail.com"
              className="inline-flex items-center gap-1.5 hover:text-ink"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>이메일 문의</span>
            </a>
          </div>
          <p className="text-[11px]">© 2026 Pincet Research.</p>
        </div>
      </div>
    </footer>
  );
}
