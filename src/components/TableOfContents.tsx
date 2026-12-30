"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import type { TocHeading } from "@/lib/reports";

interface TableOfContentsProps {
  headings: TocHeading[];
  pdfPath?: string;
}

export function TableOfContents({ headings, pdfPath }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");
  const [progress, setProgress] = useState(0);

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

      <aside className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted">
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
    </>
  );
}
