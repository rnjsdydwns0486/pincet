import Link from "next/link";
import { ArrowLeft, Compass, Search } from "lucide-react";
import { OpenSearchButton } from "@/components/OpenSearchButton";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center sm:px-8 sm:py-32">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">
        404 · PAGE NOT FOUND
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        요청하신 페이지를 찾을 수 없습니다
      </h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
        주소가 변경되었거나 삭제된 리포트일 수 있습니다. 홈으로 돌아가거나 리포트
        검색을 이용해 주세요.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-medium text-paper transition-colors hover:bg-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>홈으로 돌아가기</span>
        </Link>
        <Link
          href="/weekly"
          className="inline-flex items-center gap-1.5 rounded-sm border border-hairline bg-white px-4 py-2.5 text-xs font-medium text-ink transition-colors hover:border-ink"
        >
          <Compass className="h-3.5 w-3.5 text-accent" />
          <span>정기 리포트 보기</span>
        </Link>
        <OpenSearchButton
          label="리포트 검색 열기"
          className="inline-flex items-center gap-1.5 rounded-sm border border-hairline bg-white px-4 py-2.5 text-xs font-medium text-ink transition-colors hover:border-ink"
        />
      </div>
    </div>
  );
}
