"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import ConfettiBackground from "@/components/ConfettiBackground";
import Header from "@/components/Header";
import { clearSelfieDraft, loadSelfieDraft } from "@/lib/checkout-draft";

const COMPARISON = [
    { feature: "Skor hairstyle", desc: "Skor sekarang dan potensi gaya rambut kamu.", free: true, premium: true },
    { feature: "Analisis bentuk wajah", desc: "Deteksi bentuk wajah dan fitur terbaik.", free: false, premium: true },
    { feature: "4 rekomendasi hairstyle", desc: "Gaya rambut yang paling cocok untuk kamu.", free: false, premium: true },
    { feature: "AR Virtual Try-On", desc: "Coba gaya rambut secara virtual di foto kamu.", free: false, premium: true },
    { feature: "Styling tips + product recs", desc: "Tips styling dan rekomendasi produk perawatan.", free: false, premium: true },
];

function CheckoutContent() {
    const searchParams = useSearchParams();
    const [name, setName] = useState(() => searchParams.get("name") ?? "");
    const [email, setEmail] = useState("");
    const [selectedPackage] = useState("premium");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [selfiePreview, setSelfiePreview] = useState<string | null>(null);

    const [quizAnswers, setQuizAnswers] = useState<Record<string, unknown> | null>(null);
    const [selfieFile, setSelfieFile] = useState<File | null>(null);

    useEffect(() => {
        let cancelled = false;
        let objectUrl: string | null = null;

        const loadCheckoutDraft = async () => {
            try {
                const stored = sessionStorage.getItem("haircard_quiz");
                if (stored) setQuizAnswers(JSON.parse(stored));
            } catch (error) {
                console.warn("Unable to load quiz answers for checkout", error);
            }

            const draftFile = await loadSelfieDraft().catch((error) => {
                console.warn("Unable to load IndexedDB selfie draft", error);
                return null;
            });
            if (cancelled) return;

            if (draftFile) {
                objectUrl = URL.createObjectURL(draftFile);
                setSelfieFile(draftFile);
                setSelfiePreview(objectUrl);
                return;
            }

            try {
                const selfieData = sessionStorage.getItem("haircard_selfie");
                const selfieMime = sessionStorage.getItem("haircard_selfie_mime");
                if (selfieData && selfieMime) {
                    const byteString = atob(selfieData);
                    const ab = new ArrayBuffer(byteString.length);
                    const ia = new Uint8Array(ab);
                    for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
                    const file = new File([ab], "selfie.jpg", { type: selfieMime });
                    setSelfieFile(file);
                    setSelfiePreview(`data:${selfieMime};base64,${selfieData}`);
                }
            } catch (error) {
                console.warn("Unable to load legacy selfie draft", error);
            }
        };

        loadCheckoutDraft().catch((error) => {
            console.error("Unable to load checkout draft", error);
        });

        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [searchParams]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        if (!selfieFile) {
            setError("Selfie tidak ditemukan. Silakan kembali dan upload ulang.");
            setIsLoading(false);
            return;
        }

        try {
            const formData = new FormData();
            formData.append("full_name", name);
            formData.append("email", email);
            formData.append("package_name", selectedPackage);
            formData.append("selfie", selfieFile);
            if (quizAnswers) {
                formData.append("quiz_answers", JSON.stringify(quizAnswers));
            }

            const res = await fetch("/api/orders/create", { method: "POST", body: formData });
            const data = await res.json();

            if (!res.ok || !data.success) {
                setError(data.error || "Gagal membuat order");
                setIsLoading(false);
                return;
            }

            await clearSelfieDraft().catch(() => undefined);
            try {
                sessionStorage.removeItem("haircard_selfie");
                sessionStorage.removeItem("haircard_selfie_mime");
            } catch {
                // Best-effort cleanup
            }
            window.location.href = data.data.checkout_url;
        } catch {
            setError("Terjadi kesalahan. Coba lagi.");
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-[100dvh] bg-hc-paper text-hc-ink sm:px-4 sm:py-5">
            <section className="relative mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-hc-paper text-hc-ink sm:my-3 sm:rounded-[28px] sm:border-[1.5px] sm:border-hc-ink sm:shadow-[8px_8px_0_#2d2a33]" style={{ paddingBottom: "max(14px, env(safe-area-inset-bottom))", paddingTop: "max(14px, env(safe-area-inset-top))" }}>
                <ConfettiBackground />
                <Header />

                <div className="relative z-10 px-6 pb-2">
                    <Link href="/" className="inline-flex items-center gap-1 text-[13px] font-bold text-hc-subtle">← Kembali</Link>
                </div>

                <section className="relative z-10 px-6 pb-4">
                    <h1 className="text-[clamp(24px,6.5vw,30px)] font-extrabold leading-[1.05] tracking-[-0.04em] text-hc-ink">
                        Dapatkan laporan hairstyle personal
                    </h1>
                    <p className="pt-2 text-[13px] font-bold leading-[18px] text-hc-muted">
                        Analisis bentuk wajah + 4 rekomendasi gaya rambut + AR virtual try-on + styling tips.
                    </p>
                </section>

                <div className="relative z-10 flex-1 px-6">
                    {/* Report Preview Mockup */}
                    <div className="mb-5 rounded-[16px] border-[1.5px] border-hc-ink/15 bg-white p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <p className="text-[11px] font-bold text-hc-subtle tracking-wide">HairCard</p>
                                <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-hc-subtle/60">HAIRSTYLE REPORT PREVIEW</p>
                            </div>
                            <span className="grid h-6 w-6 place-items-center rounded-full bg-hc-ink text-[9px] font-black text-white">01</span>
                        </div>

                        <div className="flex gap-3 mb-3">
                            {selfiePreview ? (
                                <Image src={selfiePreview} alt="Preview" width={64} height={80} unoptimized className="h-20 w-16 rounded-[8px] object-cover" />
                            ) : (
                                <div className="h-20 w-16 rounded-[8px] bg-hc-ink/10" />
                            )}
                            <div className="flex-1">
                                <p className="text-[16px] font-extrabold leading-tight text-hc-ink">Kamu,<br/>Versi terbaikmu.</p>
                                <div className="mt-2 space-y-1.5">
                                    <div className="h-2 w-full rounded bg-hc-ink/10" />
                                    <div className="h-2 w-3/4 rounded bg-hc-ink/10" />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2 mb-2">
                            <div className="h-2 flex-1 rounded bg-hc-ink/8" />
                            <div className="h-2 flex-1 rounded bg-hc-ink/8" />
                        </div>
                        <div className="h-2 w-full rounded bg-hc-ink/8 mb-3" />

                        <div className="grid grid-cols-3 gap-2">
                            <div className="aspect-square rounded-[8px] bg-hc-ink/8" />
                            <div className="aspect-square rounded-[8px] bg-hc-ink/8" />
                            <div className="aspect-square rounded-[8px] bg-hc-ink/8" />
                        </div>
                    </div>

                    {/* Comparison Table */}
                    <div className="mb-5">
                        <div className="grid grid-cols-[1fr_52px_52px] items-center gap-x-2 border-b-[1.5px] border-hc-ink/10 pb-2 mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-hc-subtle">Yang kebuka</span>
                            <span className="text-center text-[10px] font-bold uppercase tracking-[0.1em] text-hc-subtle">Gratis</span>
                            <span className="text-center text-[10px] font-bold uppercase tracking-[0.1em] text-hc-subtle">Premium</span>
                        </div>

                        {COMPARISON.map((row) => (
                            <div key={row.feature} className="grid grid-cols-[1fr_52px_52px] items-center gap-x-2 border-b-[1px] border-hc-ink/6 py-3">
                                <div>
                                    <p className="text-[13px] font-extrabold text-hc-ink leading-tight">{row.feature}</p>
                                    <p className="text-[11px] font-bold text-hc-subtle leading-tight mt-0.5">{row.desc}</p>
                                </div>
                                <div className="flex justify-center">
                                    {row.free ? (
                                        <span className="grid h-6 w-6 place-items-center rounded-full bg-hc-lime text-[11px]">✓</span>
                                    ) : (
                                        <span className="grid h-6 w-6 place-items-center rounded-full bg-hc-ink/8 text-[11px] text-hc-subtle">✕</span>
                                    )}
                                </div>
                                <div className="flex justify-center">
                                    <span className="grid h-6 w-6 place-items-center rounded-full bg-hc-lime text-[11px]">✓</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        {/* Name */}
                        <div className="mb-4">
                            <label className="mb-1.5 block text-[13px] font-bold uppercase tracking-[0.08em] text-hc-subtle">Nama Lengkap</label>
                            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Masukkan nama kamu" required
                                className="w-full rounded-[12px] border-[1.5px] border-hc-ink/15 bg-white px-4 py-3 text-[15px] font-bold text-hc-ink placeholder:text-hc-subtle/50 focus:border-hc-ink focus:outline-none focus:shadow-[3px_3px_0_#2d2a33]" />
                        </div>

                        {/* Email */}
                        <div className="mb-5">
                            <label className="mb-1.5 block text-[13px] font-bold uppercase tracking-[0.08em] text-hc-subtle">Email</label>
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@kamu.com" required
                                className="w-full rounded-[12px] border-[1.5px] border-hc-ink/15 bg-white px-4 py-3 text-[15px] font-bold text-hc-ink placeholder:text-hc-subtle/50 focus:border-hc-ink focus:outline-none focus:shadow-[3px_3px_0_#2d2a33]" />
                            <p className="mt-1.5 text-[11px] text-hc-subtle">Laporan hairstyle akan dikirim ke email ini.</p>
                        </div>

                        {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-[13px] font-bold text-red-600">{error}</p>}

                        {/* Price + Submit */}
                        <div className="mb-3 flex items-center justify-between">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-hc-subtle">Total</p>
                                <p className="text-[22px] font-extrabold text-hc-ink">Rp 19.000</p>
                            </div>
                            <span className="rounded-full bg-hc-pink/30 px-3 py-1 text-[10px] font-extrabold text-hc-ink">HAIRSTYLE</span>
                        </div>

                        <button type="submit" disabled={isLoading || !name || !email || !selfieFile}
                            className="flex w-full items-center justify-center gap-2 rounded-full bg-hc-ink px-6 py-[15px] text-[16px] font-black text-white transition-transform active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50">
                            {isLoading ? (<><span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />Memproses...</>) : (<>Bayar &amp; Dapatkan Laporan</>)}
                        </button>

                        <div className="mt-4 flex items-center justify-center gap-1.5 pb-8">
                            <span className="text-[11px] font-bold text-hc-subtle">🔒 Pembayaran aman via Xendit</span>
                        </div>
                    </form>
                </div>
            </section>
        </main>
    );
}

export default function CheckoutPage() {
    return (
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-hc-paper"><div className="h-8 w-8 animate-spin rounded-full border-2 border-hc-ink/20 border-t-hc-ink" /></div>}>
            <CheckoutContent />
        </Suspense>
    );
}
