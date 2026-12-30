import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCalendarEvents } from "@/lib/calendar";
import { CalendarBoard } from "@/components/CalendarBoard";

export const metadata: Metadata = {
  title: "주요 일정",
  description:
    "미국 증시 6대 거시지표(FOMC·CPI·PPI·PCE·NFP·GDP)와 정책·수출통제·국채 입찰·핵심 섹터 주요 분수령 캘린더.",
};

export default function CalendarPage() {
  const events = getCalendarEvents();

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>홈으로</span>
      </Link>

      <header className="mt-5 border-b border-hairline pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
          MARKET CALENDAR
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          주요 일정
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          미국 증시 6대 거시지표(FOMC·CPI·PPI·PCE·고용·GDP)뿐 아니라 국채 입찰,
          수출통제·정책 분수령, 핵심 섹터 이벤트까지 시장을 움직이는 체크포인트를
          한국 시간(KST) 기준으로 정리합니다.
        </p>
      </header>

      <div className="mt-8">
        <CalendarBoard events={events} />
      </div>
    </div>
  );
}
