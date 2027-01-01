"use client";

import { useEffect, useState } from "react";
import { FileText, Download, Eye, EyeOff, ExternalLink } from "lucide-react";

interface PdfShowcaseCardProps {
  pdfPath: string;
  title: string;
  pdfLabel?: string;
  defaultOpen?: boolean;
}

export function PdfShowcaseCard({
  pdfPath,
  title,
  pdfLabel,
  defaultOpen = false,
}: PdfShowcaseCardProps) {
  const [showViewer, setShowViewer] = useState(false);

  useEffect(() => {
    if (defaultOpen && window.innerWidth >= 768) {
      setShowViewer(true);
    }
  }, [defaultOpen]);

  return (
    <div className="my-8 rounded-sm border border-accent/25 bg-white shadow-sm">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-accent text-paper">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-tight text-accent">
              PDF REPORT EDITION
            </p>
            <h3 className="mt-0.5 text-sm font-bold text-ink sm:text-base">
              {pdfLabel || `${title} — 심층 리포트 원문 PDF`}
            </h3>
            <p className="mt-1 text-xs text-muted">
              차트·재무 비교표·참고문헌이 별도 조판된 소장용 심층 리포트 원문 파일입니다.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          <button
            type="button"
            onClick={() => setShowViewer((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-hairline bg-paper px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-ink"
          >
            {showViewer ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                미리보기 닫기
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                PDF 바로 보기
              </>
            )}
          </button>

          <a
            href={pdfPath}
            download
            className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-medium text-paper transition-colors hover:bg-accent"
          >
            <Download className="h-3.5 w-3.5" />
            PDF 다운로드
          </a>
        </div>
      </div>

      {showViewer && (
        <div className="border-t border-hairline bg-stone-100 p-3">
          <div className="mb-2 flex items-center justify-between px-1 text-xs text-muted">
            <span>내장 PDF 뷰어</span>
            <a
              href={pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              새 탭에서 크게 열기
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <iframe
            src={pdfPath}
            title={`${title} PDF`}
            className="h-[72vh] w-full rounded-sm border border-hairline bg-white"
          />
        </div>
      )}
    </div>
  );
}
