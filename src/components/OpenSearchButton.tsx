"use client";

import { ArrowRight } from "lucide-react";

export function OpenSearchButton({
  label = "전체 보기",
  className = "inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("pincet:open-search"))}
      className={className}
    >
      <span>{label}</span>
      <ArrowRight className="h-3.5 w-3.5" />
    </button>
  );
}
