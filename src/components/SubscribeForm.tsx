"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

interface SubscribeFormProps {
  compact?: boolean;
}

export function SubscribeForm({ compact = false }: SubscribeFormProps) {
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !agreed) return;
    setStatus("submitting");

    const endpoint = process.env.NEXT_PUBLIC_SUBSCRIBE_ENDPOINT;
    try {
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ email }),
        });
        if (!res.ok) throw new Error("subscribe_failed");
      }
      setStatus("done");
      setMessage("구독 신청이 접수되었습니다. 새 심층 리포트와 주간 브리핑 발행 시 메일로 보내드립니다.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("잠시 오류가 발생했습니다. 이메일 주소를 확인 후 다시 시도해 주세요.");
    }
  }

  return (
    <div
      id={compact ? undefined : "subscribe"}
      className={
        compact
          ? "rounded-sm border border-hairline bg-white p-6"
          : "rounded-sm border border-hairline bg-white p-8 sm:p-10"
      }
    >
      <div className="max-w-xl">
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-accent">
          PINCET BRIEFING
        </p>
        <h3 className="mt-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
          새 심층 리포트와 주간 전략 브리핑을 메일로 받아보세요
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          2~3만 자 심층 분석 핵심 요약과 10~18p 소장용 PDF 링크, 일요일 밤 미국 증시 주간
          시나리오를 가장 먼저 전달합니다.
        </p>

        {status === "done" ? (
          <div className="mt-6 flex items-start gap-3 rounded-sm border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <p>{message}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="flex-1 rounded-sm border border-hairline bg-paper px-4 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "submitting" || !agreed}
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-accent disabled:opacity-50"
              >
                <span>{status === "submitting" ? "등록 중..." : "무료 구독하기"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="h-3.5 w-3.5 rounded-sm border-hairline accent-ink"
              />
              <span>
                리포트 발행 알림 목적의 이메일 수집에 동의합니다. 언제든 1클릭으로 해지할 수
                있습니다.
              </span>
            </label>

            {status === "error" && (
              <p className="text-xs text-red-700">{message}</p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
