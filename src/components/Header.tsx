import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="group flex items-baseline gap-2.5 tracking-tight"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-ink text-xs font-semibold text-paper transition-colors group-hover:bg-accent">
            P
          </span>
          <span className="text-lg font-bold text-ink">핀셋</span>
          <span className="hidden text-xs font-mono tracking-wider text-muted sm:inline">
            PINCET RESEARCH
          </span>
        </Link>

        <nav className="flex items-center gap-6 text-sm font-medium text-muted">
          <Link
            href="/#archive"
            className="transition-colors hover:text-ink"
          >
            리포트
          </Link>
          <Link
            href="/#principles"
            className="transition-colors hover:text-ink"
          >
            분석 관점
          </Link>
        </nav>
      </div>
    </header>
  );
}
