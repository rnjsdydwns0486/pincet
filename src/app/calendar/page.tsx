import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCalendarEvents } from "@/lib/calendar";
import { CalendarBoard } from "@/components/CalendarBoard";

export const metadata: Metadata = {
  title: "주요 일정",
  description:
    "미국 증시 12대 핵심 거시 지표(FOMC·의사록·CPI·PPI·PCE·NFP·JOLTs·GDP·소매판매·ISM PMI·CB 소비자신뢰지수)와 실적·국채 입찰·정책 분수령 주요 일정.",
  openGraph: {
    title: "주요 일정 · 핀셋(Pincet)",
    description:
      "미국 증시 12대 핵심 거시 지표, 빅테크 실적 발표, 국채 입찰, 정책 분수령을 KST 기준으로 정리합니다.",
  },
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
          KEY SCHEDULE · 주요 일정
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          주요 일정
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          미국 증시 12대 핵심 거시 지표(FOMC·의사록·CPI·PPI·PCE·고용·JOLTs·GDP·소매판매·ISM
          PMI·CB 소비자신뢰지수), 주요 기업 실적 발표, 국채 입찰, 수출통제·정책
          분수령까지 시장을 움직이는 체크포인트를 한국 시간(KST) 기준으로 정리합니다.
        </p>
      </header>

      <div className="mt-8">
        <CalendarBoard events={events} />
      </div>
    </div>
  );
}
