"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import ConfettiBackground from "@/components/ConfettiBackground";
import Header from "@/components/Header";

type OrderStatus = "CREATED" | "PAYMENT_PENDING" | "PAID" | "PROCESSING" | "COMPLETED" | "EMAIL_SENT" | "FAILED";

const STEPS = [
  { key: "PAID", label: "Pembayaran diterima" },
  { key: "PROCESSING", label: "AI sedang menganalisis foto kamu" },
  { key: "COMPLETED", label: "Laporan PDF selesai disusun" },
  { key: "EMAIL_SENT", label: "Email terkirim" },
] as const;

function getStepIndex(status: OrderStatus): number {
  switch (status) {
    case "PAID": return 0;
    case "PROCESSING": return 1;
    case "COMPLETED": return 2;
    case "EMAIL_SENT": return 3;
    case "FAILED": return -1;
    default: return -1;
  }
}

function ThankYouContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get("order") || "";

  const [status, setStatus] = useState<OrderStatus>("PAID");
  const [email, setEmail] = useState("");
  const [reportToken, setReportToken] = useState<string | null>(null);
  const statusToken = searchParams.get("status") || "";

  const poll = useCallback(async () => {
      if (!orderId) return;
    try {
      const qs = statusToken ? `?token=${encodeURIComponent(statusToken)}` : "";
      const res = await fetch(`/api/orders/${orderId}/status${qs}`);
      if (!res.ok) return;
      const data = await res.json();
      setStatus(data.status);
      if (data.email) setEmail(data.email);
      if (data.reportToken) setReportToken(data.reportToken);
    } catch {
      /* silent */
    }
  }, [orderId, statusToken]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    poll();
    const interval = setInterval(poll, 5000);
    return () => clearInterval(interval);
  }, [poll]);

  const stepIndex = getStepIndex(status);
  const isDone = status === "EMAIL_SENT" || status === "COMPLETED";
  const error = status === "FAILED";

  return (
    <main className="min-h-[100dvh] bg-fc-paper text-fc-ink sm:px-4 sm:py-5">
      <section className="relative mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-fc-paper text-fc-ink sm:my-3 sm:rounded-[28px] sm:border-[1.5px] sm:border-fc-ink sm:shadow-[8px_8px_0_#2d2a33]"
        style={{ paddingBottom: "max(14px, env(safe-area-inset-bottom))", paddingTop: "max(14px, env(safe-area-inset-top))" }}
      >
        <ConfettiBackground />
        <Header />

        <section className="relative z-10 flex flex-1 flex-col items-center px-6 pt-8">
          {/* Icon */}
          <div className={`mb-6 grid h-20 w-20 place-items-center rounded-full ${error ? "bg-red-100" : isDone ? "bg-fc-lime/30" : "bg-fc-lime/30"}`}>
            <div className={`grid h-14 w-14 place-items-center rounded-full ${error ? "bg-red-200" : "bg-fc-lime"}`}>
              {error ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
              )}
            </div>
          </div>

          <h1 className="text-center text-[clamp(26px,7vw,34px)] font-extrabold leading-[0.94] tracking-[-0.05em]">
            {error ? "Terjadi Kesalahan" : isDone ? "Report Siap!" : "Pembayaran Berhasil!"}
          </h1>
          <p className="mt-3 max-w-[280px] text-center text-[14px] font-bold leading-[19px] text-fc-muted">
            {error
              ? "Maaf, terjadi masalah saat memproses report kamu. Tim kami akan menghubungi."
              : isDone
                ? "Laporan sudah dikirim ke email kamu."
                : "Laporan personal style kamu sedang diproses."}
          </p>

          {/* Order Card */}
          <div className="mt-8 w-full rounded-[18px] border-[1.5px] border-fc-ink bg-white p-5 shadow-[4px_4px_0_#2d2a33]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-fc-subtle">Order ID</span>
                <span className="text-[14px] font-extrabold text-fc-ink">{orderId || "—"}</span>
              </div>
              <div className="border-b-[1.5px] border-fc-ink/8" />
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-fc-subtle">Email</span>
                <span className="text-[14px] font-bold text-fc-ink">{email || "—"}</span>
              </div>
              <div className="border-b-[1.5px] border-fc-ink/8" />
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-fc-subtle">Status</span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold ${
                  error ? "bg-red-100 text-red-700" : isDone ? "bg-fc-lime/20 text-fc-ink" : "bg-fc-pink/20 text-fc-ink"
                }`}>
                  <span className={`h-2 w-2 rounded-full ${error ? "bg-red-500" : isDone ? "bg-fc-lime" : "bg-fc-pink animate-pulse"}`} />
                  {error ? "Gagal" : isDone ? "Selesai" : "Sedang Diproses"}
                </span>
              </div>
              {!isDone && !error && (
                <>
                  <div className="border-b-[1.5px] border-fc-ink/8" />
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-fc-subtle">Estimasi</span>
                    <span className="text-[14px] font-bold text-fc-ink">5–15 menit</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Progress Steps */}
          <div className="mt-6 w-full">
            <div className="space-y-3">
              {STEPS.map((step, i) => {
                const done = i <= stepIndex;
                const active = i === stepIndex + 1 && !isDone && !error;
                return (
                  <div key={step.key} className="flex items-center gap-3">
                    <div className={`grid h-7 w-7 flex-shrink-0 place-items-center rounded-full text-[12px] font-bold ${
                      done ? "bg-fc-lime text-fc-ink" : active ? "bg-fc-pink text-fc-ink animate-pulse" : "bg-fc-ink/10 text-fc-subtle"
                    }`}>
                      {done ? "✓" : active ? "⟳" : "○"}
                    </div>
                    <span className={`text-[13px] font-bold ${done || active ? "text-fc-ink" : "text-fc-subtle"}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CTA */}
          <div className="mt-auto w-full pb-8 pt-8 space-y-3">
            {isDone && reportToken && (
              <button
                onClick={() => router.push(`/report?token=${reportToken}`)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-fc-ink px-6 py-[15px] text-[15px] font-bold text-white transition-transform active:scale-[0.96]"
              >
                Lihat Report
              </button>
            )}
            <Link
              href="/"
              className="flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-fc-ink bg-white px-6 py-[13px] text-[15px] font-bold text-fc-ink transition-transform active:scale-[0.96]"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </section>
      </section>
    </main>
  );
}

export default function ThankYouPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[100dvh] items-center justify-center bg-fc-paper">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-fc-ink/20 border-t-fc-ink" />
      </div>
    }>
      <ThankYouContent />
    </Suspense>
  );
}
