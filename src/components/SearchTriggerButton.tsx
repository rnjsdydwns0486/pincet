"use client";

import { Search } from "lucide-react";

interface SearchTriggerButtonProps {
  className?: string;
}

export function SearchTriggerButton({ className = "" }: SearchTriggerButtonProps) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("pincet:open-search"))}
      className={className}
    >
      <span>리포트 검색</span>
      <Search className="h-3.5 w-3.5" />
    </button>
  );
}
