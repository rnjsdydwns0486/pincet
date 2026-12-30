"use client";

import { useEffect, useState } from "react";
import { Download, List, X } from "lucide-react";
import type { TocHeading } from "@/lib/reports";

interface TableOfContentsProps {
  headings: TocHeading[];
  pdfPath?: string;
}

export function TableOfContents({ headings, pdfPath }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");
  const [progress, setProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function handleScroll() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
      }
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-90px 0px -70% 0px", threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  return (
    <>
      {/* Top reading progress bar */}
      <div className="fixed left-0 top-16 z-30 h-[2px] w-full bg-hairline/60">
        <div
          className="h-full bg-accent transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Desktop Sticky TOC */}
      <aside className="hidden h-full lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
            CONTENTS
          </p>
          <nav className="mt-3 space-y-1.5 border-l border-hairline pl-3.5">
            {headings.map((h) => {
              const isActive = activeId === h.id;
              return (
                <a
                  key={h.id}
                  href={`#${h.id}`}
                  className={`block text-xs leading-snug transition-colors ${
                    h.level === 3 ? "pl-3" : ""
                  } ${
                    isActive
                      ? "font-semibold text-accent"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {h.text}
                </a>
              );
            })}
          </nav>

          {pdfPath && (
            <div className="mt-6 border-t border-hairline pt-4">
              <a
                href={pdfPath}
                download
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm border border-ink bg-white px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                <Download className="h-3.5 w-3.5" />
                리포트 PDF 다운로드
              </a>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Floating TOC Button & Drawer */}
      {headings.length > 1 && (
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="목차 열기"
            className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-ink px-4 py-2.5 text-xs font-semibold text-paper shadow-lg transition-transform active:scale-95"
          >
            <List className="h-3.5 w-3.5" />
            <span>목차</span>
          </button>

          {mobileOpen && (
            <div
              className="fixed inset-0 z-50 flex items-end bg-ink/50 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            >
              <div
                className="max-h-[75vh] w-full overflow-y-auto rounded-t-md border-t border-hairline bg-white px-5 pb-7 pt-4 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-hairline pb-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                    CONTENTS
                  </p>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="목차 닫기"
                    className="rounded-sm p-1 text-muted hover:bg-paper hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="mt-3 space-y-2">
                  {headings.map((h) => {
                    const isActive = activeId === h.id;
                    return (
                      <a
                        key={h.id}
                        href={`#${h.id}`}
                        onClick={() => setMobileOpen(false)}
                        className={`block rounded-sm py-1.5 text-sm leading-snug transition-colors ${
                          h.level === 3 ? "pl-4 text-[13px]" : ""
                        } ${
                          isActive
                            ? "font-semibold text-accent"
                            : "text-ink/85 hover:text-ink"
                        }`}
                      >
                        {h.text}
                      </a>
                    );
                  })}
                </nav>

                {pdfPath && (
                  <div className="mt-5 border-t border-hairline pt-4">
                    <a
                      href={pdfPath}
                      download
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-medium text-paper"
                    >
                      <Download className="h-3.5 w-3.5" />
                      리포트 PDF 다운로드
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
