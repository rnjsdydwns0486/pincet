"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Search,
  X,
  FileText,
  Clock,
  Menu,
  ArrowUpRight,
  Instagram,
} from "lucide-react";
import { formatReadingLength, type SearchableReport } from "@/lib/report-utils";

export function Header() {
  const pathname = usePathname();
  const [deepMenuOpen, setDeepMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileDeepOpen, setMobileDeepOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchableReports, setSearchableReports] = useState<SearchableReport[]>([]);
  const [searchLoaded, setSearchLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const hoverOpenedAtRef = useRef<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close menus on route change
  useEffect(() => {
    setDeepMenuOpen(false);
    setMobileMenuOpen(false);
    setMobileDeepOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Reset mobile accordion when drawer closes
  useEffect(() => {
    if (!mobileMenuOpen) setMobileDeepOpen(false);
  }, [mobileMenuOpen]);

  // Listen for custom open-search event (e.g. from homepage hero or archive button)
  useEffect(() => {
    function handleOpenSearch() {
      setSearchOpen(true);
    }
    window.addEventListener("pincet:open-search", handleOpenSearch);
    return () =>
      window.removeEventListener("pincet:open-search", handleOpenSearch);
  }, []);

  // Lazy-fetch search index when modal opens
  useEffect(() => {
    if (!searchOpen || searchLoaded) return;
    let active = true;
    fetch("/search-index.json")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: SearchableReport[]) => {
        if (active && Array.isArray(data)) {
          setSearchableReports(data);
          setSearchLoaded(true);
        }
      })
      .catch(() => {
        if (active) setSearchLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [searchOpen, searchLoaded]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDeepMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard shortcut Cmd/Ctrl+K to open search, ESC to close
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setDeepMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery("");
    }
  }, [searchOpen]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return searchableReports.slice(0, 6);
    const tokens = q.split(/\s+/).filter(Boolean);
    return searchableReports.filter((item) =>
      tokens.every((t) => item.searchText.includes(t))
    );
  }, [query, searchableReports]);

  const isDeepActive = pathname.startsWith("/deep");
  const isWeeklyActive =
    pathname.startsWith("/weekly") || pathname.startsWith("/outlook");
  const isCalendarActive = pathname.startsWith("/calendar");

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-hairline bg-paper/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          {/* Brand */}
          <Link
            href="/"
            className="group flex shrink-0 items-baseline gap-2 tracking-tight sm:gap-2.5"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-ink text-xs font-semibold text-paper transition-colors group-hover:bg-accent">
              P
            </span>
            <span className="text-lg font-bold text-ink">핀셋</span>
            <span className="text-[10px] tracking-wider text-muted sm:text-[11px]">
              PINCET RESEARCH
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-5 text-sm font-medium md:flex lg:gap-7">
            {/* Deep Research Dropdown */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => {
                if (!deepMenuOpen) {
                  hoverOpenedAtRef.current = Date.now();
                  setDeepMenuOpen(true);
                }
              }}
              onMouseLeave={() => setDeepMenuOpen(false)}
            >
              <button
                type="button"
                aria-expanded={deepMenuOpen}
                onClick={() => {
                  if (Date.now() - hoverOpenedAtRef.current < 350) {
                    setDeepMenuOpen(true);
                  } else {
                    setDeepMenuOpen((v) => !v);
                  }
                }}
                className={`inline-flex items-center gap-1 py-2 transition-colors ${
                  isDeepActive
                    ? "font-semibold text-accent"
                    : "text-muted hover:text-ink"
                }`}
              >
                <span>심층 리서치</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    deepMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {deepMenuOpen && (
                <div className="absolute left-0 top-full pt-1">
                  <div className="w-56 rounded-sm border border-hairline bg-white p-1.5 shadow-lg">
                    <Link
                      href="/deep/sector"
                      className={`block rounded-sm px-3 py-2.5 transition-colors hover:bg-paper ${
                        pathname === "/deep/sector" ? "bg-accent-soft/60" : ""
                      }`}
                    >
                      <p className="text-xs font-semibold text-ink">섹터 분석</p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        산업 총론 · 핵심 기술 병목 분석
                      </p>
                    </Link>
                    <Link
                      href="/deep/company"
                      className={`mt-0.5 block rounded-sm px-3 py-2.5 transition-colors hover:bg-paper ${
                        pathname === "/deep/company" ? "bg-accent-soft/60" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-ink">기업 분석</p>
                        <span className="rounded-sm bg-paper px-1.5 py-0.5 text-[10px] text-muted">
                          준비 중
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted">
                        개별 기업 공시 · 밸류에이션 심층
                      </p>
                    </Link>
                    <Link
                      href="/deep/macro"
                      className={`mt-0.5 block rounded-sm px-3 py-2.5 transition-colors hover:bg-paper ${
                        pathname === "/deep/macro" ? "bg-accent-soft/60" : ""
                      }`}
                    >
                      <p className="text-xs font-semibold text-ink">거시 분석</p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        미국 증시 · 금리 · 자본 사이클 전략
                      </p>
                    </Link>
                    <div className="my-1 border-t border-hairline" />
                    <Link
                      href="/deep"
                      className="block rounded-sm px-3 py-2 text-xs font-medium text-accent transition-colors hover:bg-paper"
                    >
                      심층 리서치 전체 보기 →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/weekly"
              className={`py-2 transition-colors ${
                isWeeklyActive
                  ? "font-semibold text-accent"
                  : "text-muted hover:text-ink"
              }`}
            >
              정기 리포트
            </Link>

            <Link
              href="/calendar"
              className={`py-2 transition-colors ${
                isCalendarActive
                  ? "font-semibold text-accent"
                  : "text-muted hover:text-ink"
              }`}
            >
              주요 일정
            </Link>
          </nav>

          {/* Right Actions: Instagram + Search + Mobile Menu */}
          <div className="flex items-center gap-2">
            <a
              href="https://www.instagram.com/pincet_research"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm border border-hairline bg-white px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent/50 hover:text-accent"
              aria-label="@pincet_research 인스타그램"
            >
              <Instagram className="h-3.5 w-3.5 text-accent" />
              <span className="hidden lg:inline">@pincet_research</span>
            </a>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-sm border border-hairline bg-white px-3 py-1.5 text-xs text-muted transition-colors hover:border-ink/40 hover:text-ink"
              aria-label="리포트 검색"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">리포트 검색</span>
              <kbd className="hidden rounded bg-paper px-1.5 py-0.5 font-mono text-[10px] text-muted/80 lg:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex items-center justify-center rounded-sm border border-hairline bg-white p-1.5 text-ink md:hidden"
              aria-label="메뉴 열기"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-hairline bg-white px-5 py-3 md:hidden">
            <nav className="divide-y divide-hairline/70 text-sm">
              {/* 1. 심층 리서치 (아코디언) */}
              <div className="py-1">
                <button
                  type="button"
                  aria-expanded={mobileDeepOpen}
                  onClick={() => setMobileDeepOpen((v) => !v)}
                  className={`flex w-full items-center justify-between py-2.5 text-left font-semibold transition-colors ${
                    isDeepActive ? "text-accent" : "text-ink"
                  }`}
                >
                  <span>심층 리서치</span>
                  <ChevronDown
                    className={`h-4 w-4 text-muted transition-transform ${
                      mobileDeepOpen ? "rotate-180 text-accent" : ""
                    }`}
                  />
                </button>

                {mobileDeepOpen && (
                  <div className="mb-2 ml-1 space-y-1 border-l-2 border-hairline pl-3.5 pt-1">
                    <Link
                      href="/deep/sector"
                      className={`block rounded-sm px-2.5 py-2 transition-colors hover:bg-paper ${
                        pathname === "/deep/sector" ? "bg-accent-soft/60" : ""
                      }`}
                    >
                      <p className="text-[13px] font-semibold text-ink">
                        섹터 분석
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        산업 총론 · 핵심 기술 병목 분석
                      </p>
                    </Link>
                    <Link
                      href="/deep/company"
                      className={`block rounded-sm px-2.5 py-2 transition-colors hover:bg-paper ${
                        pathname === "/deep/company" ? "bg-accent-soft/60" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-[13px] font-semibold text-ink">
                          기업 분석
                        </p>
                        <span className="rounded-sm bg-paper px-1.5 py-0.5 text-[10px] text-muted">
                          준비 중
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted">
                        개별 기업 공시 · 밸류에이션 심층
                      </p>
                    </Link>
                    <Link
                      href="/deep/macro"
                      className={`block rounded-sm px-2.5 py-2 transition-colors hover:bg-paper ${
                        pathname === "/deep/macro" ? "bg-accent-soft/60" : ""
                      }`}
                    >
                      <p className="text-[13px] font-semibold text-ink">
                        거시 분석
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        미국 증시 · 금리 · 자본 사이클 전략
                      </p>
                    </Link>
                    <Link
                      href="/deep"
                      className="block rounded-sm px-2.5 py-1.5 text-xs font-medium text-accent transition-colors hover:bg-paper"
                    >
                      심층 리서치 전체 보기 →
                    </Link>
                  </div>
                )}
              </div>

              {/* 2. 정기 리포트 */}
              <div className="py-1">
                <Link
                  href="/weekly"
                  className={`block py-2.5 font-semibold transition-colors ${
                    isWeeklyActive ? "text-accent" : "text-ink"
                  }`}
                >
                  정기 리포트
                </Link>
              </div>

              {/* 3. 주요 일정 */}
              <div className="py-1">
                <Link
                  href="/calendar"
                  className={`block py-2.5 font-semibold transition-colors ${
                    isCalendarActive ? "text-accent" : "text-ink"
                  }`}
                >
                  주요 일정
                </Link>
              </div>

              {/* 4. 인스타그램 */}
              <div className="py-2">
                <a
                  href="https://www.instagram.com/pincet_research"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 py-1 text-xs font-semibold text-accent"
                >
                  <Instagram className="h-4 w-4" />
                  <span>@pincet_research 인스타그램</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink/50 px-4 pt-16 backdrop-blur-sm sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-sm border border-hairline bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-hairline px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-muted" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="리포트 제목, 섹터(로보틱스·우주), 거시, 지표(PCE·GDP) 검색..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-muted/70 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-xs text-muted hover:text-ink"
                >
                  지우기
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-sm p-1 text-muted hover:bg-paper hover:text-ink"
                aria-label="닫기"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              <p className="px-2 pb-2 text-[11px] text-muted">
                {!searchLoaded
                  ? "검색 인덱스 불러오는 중..."
                  : query.trim()
                    ? `검색 결과 ${searchResults.length}건`
                    : `전체 리포트 (${searchableReports.length}건)`}
              </p>

              {searchLoaded && searchResults.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted">
                  &ldquo;{query}&rdquo;와 일치하는 리포트가 없습니다.
                </div>
              ) : (
                <ul className="space-y-1">
                  {searchResults.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/reports/${item.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="group flex items-start justify-between gap-3 rounded-sm px-3 py-3 transition-colors hover:bg-paper"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="rounded-sm bg-accent-soft px-1.5 py-0.5 font-semibold text-accent">
                              [{item.track}]
                            </span>
                            <span className="text-muted">{item.sector}</span>
                            {item.weekGroup && (
                              <span className="text-muted">
                                · {item.weekGroup}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 truncate text-sm font-semibold text-ink group-hover:text-accent">
                            {item.title}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                            {item.subtitle}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1 text-[11px] text-muted">
                          <span className="tabular-nums">{item.date}</span>
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-0.5">
                              <Clock className="h-3 w-3" />
                              {formatReadingLength(item)}
                            </span>
                            {item.hasPdf && (
                              <span className="inline-flex items-center gap-0.5 text-accent">
                                <FileText className="h-3 w-3" />
                                PDF
                              </span>
                            )}
                            <ArrowUpRight className="h-3.5 w-3.5 text-ink opacity-0 transition-opacity group-hover:opacity-100" />
                          </div>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
