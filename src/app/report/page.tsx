"use client";

import { mockReport, type ReportData } from "@/lib/report-data";
import ConfettiBackground from "@/components/ConfettiBackground";
import Header from "@/components/Header";

const report: ReportData = mockReport;

function SectionCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={`rounded-[20px] border-[1.5px] border-fc-ink bg-white p-5 shadow-[4px_4px_0_#2d2a33] ${className}`}>
            {children}
        </div>
    );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <p className="mb-1 text-[13px] font-bold uppercase tracking-[0.08em] text-fc-subtle">
            {children}
        </p>
    );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
    return (
        <h2 className="mb-3 text-[18px] font-extrabold tracking-[-0.02em] text-fc-ink">
            {children}
        </h2>
    );
}

function Tag({ children, color = "bg-fc-paper" }: { children: React.ReactNode; color?: string }) {
    return (
        <span className={`inline-block rounded-full ${color} px-2.5 py-1 text-[11px] font-bold text-fc-ink`}>
            {children}
        </span>
    );
}

function Divider() {
    return <div className="my-4 border-b-[1.5px] border-fc-ink/8" />;
}

export default function ReportPage() {
    const r = report;

    return (
        <main className="min-h-[100dvh] bg-fc-paper text-fc-ink sm:px-4 sm:py-5">
            <section className="relative mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-fc-paper text-fc-ink sm:my-3 sm:rounded-[28px] sm:border-[1.5px] sm:border-fc-ink sm:shadow-[8px_8px_0_#2d2a33]"
                style={{
                    paddingBottom: "max(14px, env(safe-area-inset-bottom))",
                    paddingTop: "max(14px, env(safe-area-inset-top))",
                }}
            >
                <ConfettiBackground />
                <Header />

                {/* 1. Cover Summary */}
                <section className="relative z-10 px-6 pb-2 pt-2">
                    <SectionCard className="text-center">
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-fc-subtle">
                            Personal Style Report
                        </p>
                        <h1 className="mt-2 text-[clamp(24px,7vw,32px)] font-extrabold leading-[0.94] tracking-[-0.04em] text-fc-ink">
                            {r.cover_summary.headline}
                        </h1>
                        <p className="mt-3 text-[14px] font-bold text-fc-muted">
                            {r.cover_summary.subheadline}
                        </p>

                        <Divider />

                        <div className="flex items-center justify-center gap-6">
                            <div className="flex flex-col items-center">
                                <div className="relative h-16 w-16">
                                    <svg width="64" height="64" className="-rotate-90">
                                        <circle cx="32" cy="32" r="28" fill="none" stroke="#e5e0d0" strokeWidth="4" />
                                        <circle cx="32" cy="32" r="28" fill="none" stroke="#f6a5c8" strokeWidth="4"
                                            strokeDasharray={2 * Math.PI * 28}
                                            strokeDashoffset={2 * Math.PI * 28 * (1 - r.current_score / 100)}
                                            strokeLinecap="round" className="score-ring-animate"
                                            style={{ "--score-offset": 2 * Math.PI * 28 * (1 - r.current_score / 100) } as React.CSSProperties}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="text-lg font-extrabold text-fc-ink">{r.current_score}</span>
                                    </div>
                                </div>
                                <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-fc-subtle">Skor Saat Ini</span>
                            </div>
                            <div className="text-2xl text-fc-subtle">→</div>
                            <div className="flex flex-col items-center">
                                <div className="relative h-16 w-16">
                                    <svg width="64" height="64" className="-rotate-90">
                                        <circle cx="32" cy="32" r="28" fill="none" stroke="#e5e0d0" strokeWidth="4" />
                                        <circle cx="32" cy="32" r="28" fill="none" stroke="#d6e76d" strokeWidth="4"
                                            strokeDasharray={2 * Math.PI * 28}
                                            strokeDashoffset={2 * Math.PI * 28 * (1 - r.potential_score / 100)}
                                            strokeLinecap="round" className="score-ring-animate"
                                            style={{ "--score-offset": 2 * Math.PI * 28 * (1 - r.potential_score / 100) } as React.CSSProperties}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="text-lg font-extrabold text-fc-ink">{r.potential_score}</span>
                                    </div>
                                </div>
                                <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-fc-subtle">Potensi</span>
                            </div>
                        </div>

                        <div className="mt-4 rounded-[12px] bg-fc-pink/15 p-3">
                            <p className="text-[12px] font-bold text-fc-ink">
                                ✦ Archetype: <span className="text-fc-accent">{r.archetype}</span>
                            </p>
                            <p className="mt-1 text-[12px] text-fc-subtle">
                                Fitur terbaik: {r.cover_summary.best_feature}
                            </p>
                        </div>

                        <p className="mt-4 text-[13px] italic leading-[18px] text-fc-muted">
                            &ldquo;{r.cover_summary.short_quote}&rdquo;
                        </p>

                        <div className="mt-4">
                            <p className="mb-2 text-[12px] font-bold text-fc-subtle">Fokus perbaikan:</p>
                            <div className="flex flex-wrap justify-center gap-1.5">
                                {r.cover_summary.focus_areas.map((area) => (
                                    <Tag key={area}>{area}</Tag>
                                ))}
                            </div>
                        </div>
                    </SectionCard>
                </section>

                {/* 2. Style Map */}
                <section className="relative z-10 px-6 pb-2">
                    <SectionCard>
                        <SectionLabel>Style Map</SectionLabel>
                        <SectionTitle>{r.style_map.main_vibe}</SectionTitle>

                        <div className="space-y-3">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Visual Balance</p>
                                <p className="text-[14px] font-bold text-fc-ink">{r.style_map.visual_balance}</p>
                            </div>
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Contrast Direction</p>
                                <p className="text-[14px] font-bold text-fc-ink">{r.style_map.contrast_direction}</p>
                            </div>
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Best Feature</p>
                                <p className="text-[14px] font-bold text-fc-ink">{r.style_map.best_feature_detail}</p>
                            </div>
                        </div>

                        <Divider />

                        <div>
                            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Styling Focus</p>
                            <div className="flex flex-wrap gap-1.5">
                                {r.style_map.styling_focus.map((s) => <Tag key={s} color="bg-[#f8fbe7]">{s}</Tag>)}
                            </div>
                        </div>

                        <div className="mt-3">
                            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Hindari</p>
                            <div className="flex flex-wrap gap-1.5">
                                {r.style_map.avoid.map((s) => <Tag key={s} color="bg-[#fff2f8]">{s}</Tag>)}
                            </div>
                        </div>
                    </SectionCard>
                </section>

                {/* 3. Color Direction */}
                <section className="relative z-10 px-6 pb-2">
                    <SectionCard>
                        <SectionLabel>Color Direction</SectionLabel>
                        <SectionTitle>{r.color_direction.season_guess} — {r.color_direction.subtype}</SectionTitle>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-[12px] bg-[#fff7d9] p-3">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-fc-subtle">Undertone</p>
                                <p className="text-[13px] font-bold text-fc-ink">{r.color_direction.undertone_guess}</p>
                            </div>
                            <div className="rounded-[12px] bg-[#f4fbff] p-3">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-fc-subtle">Value</p>
                                <p className="text-[13px] font-bold text-fc-ink">{r.color_direction.value}</p>
                            </div>
                            <div className="rounded-[12px] bg-[#faf4ff] p-3">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-fc-subtle">Chroma</p>
                                <p className="text-[13px] font-bold text-fc-ink">{r.color_direction.chroma}</p>
                            </div>
                        </div>

                        <Divider />

                        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Best Colors</p>
                        <div className="flex flex-wrap gap-1.5">
                            {r.color_direction.best_colors.map((c) => <Tag key={c} color="bg-[#f8fbe7]">{c}</Tag>)}
                        </div>

                        <p className="mb-2 mt-3 text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Safe Neutrals</p>
                        <div className="flex flex-wrap gap-1.5">
                            {r.color_direction.safe_neutrals.map((c) => <Tag key={c}>{c}</Tag>)}
                        </div>

                        <p className="mb-2 mt-3 text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Avoid</p>
                        <div className="flex flex-wrap gap-1.5">
                            {r.color_direction.avoid_colors.map((c) => <Tag key={c} color="bg-[#fff2f8]">{c}</Tag>)}
                        </div>

                        <p className="mt-4 text-[13px] italic leading-[18px] text-fc-muted">
                            {r.color_direction.summary}
                        </p>
                    </SectionCard>
                </section>

                {/* 4. Makeup Direction */}
                <section className="relative z-10 px-6 pb-2">
                    <SectionCard>
                        <SectionLabel>Makeup Direction</SectionLabel>
                        <SectionTitle>Arah Makeup untuk Kamu</SectionTitle>

                        <div className="mb-4 rounded-[12px] bg-[#fff2f8] p-3">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Prinsip Utama</p>
                            <ul className="mt-1.5 space-y-1">
                                {r.makeup_direction.principles.map((p, i) => (
                                    <li key={i} className="flex items-start gap-1.5 text-[13px] font-bold text-fc-ink">
                                        <span className="mt-0.5 text-fc-accent">✦</span>
                                        {p}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {r.makeup_direction.daily_looks.map((look, i) => (
                            <div key={i} className="mb-3 rounded-[14px] border-[1.5px] border-fc-ink/10 p-4">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-[14px] font-extrabold text-fc-ink">{look.name}</h4>
                                    <span className="rounded-full bg-fc-paper px-2 py-0.5 text-[10px] font-bold text-fc-subtle">
                                        Look {i + 1}
                                    </span>
                                </div>
                                <p className="mt-1 text-[12px] text-fc-subtle">{look.goal}</p>
                                <div className="mt-2 flex flex-wrap gap-1">
                                    {look.works.map((w) => <Tag key={w} color="bg-[#fff7d9]">{w}</Tag>)}
                                </div>
                                <p className="mt-2 text-[12px] italic text-fc-muted">
                                    ✨ {look.final_impression}
                                </p>
                            </div>
                        ))}

                        <div className="mt-2 rounded-[12px] bg-[#fff2f8] p-3">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Hindari</p>
                            <ul className="mt-1.5 space-y-1">
                                {r.makeup_direction.avoid.map((a, i) => (
                                    <li key={i} className="flex items-start gap-1.5 text-[12px] text-fc-ink">
                                        <span className="text-red-400">✕</span>
                                        {a}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </SectionCard>
                </section>

                {/* 5. Hijab Styling */}
                {r.hijab_styling.relevant && (
                    <section className="relative z-10 px-6 pb-2">
                        <SectionCard>
                            <SectionLabel>Hijab Styling</SectionLabel>
                            <SectionTitle>Framing Wajah dengan Hijab</SectionTitle>

                            <div className="mb-3 rounded-[12px] bg-[#f4f8f1] p-3">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Prinsip</p>
                                <ul className="mt-1.5 space-y-1">
                                    {r.hijab_styling.principles.map((p, i) => (
                                        <li key={i} className="flex items-start gap-1.5 text-[13px] font-bold text-fc-ink">
                                            <span className="mt-0.5 text-green-600">✦</span>
                                            {p}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Near-Face Colors</p>
                            <div className="flex flex-wrap gap-1.5">
                                {r.hijab_styling.near_face_colors.map((c) => <Tag key={c} color="bg-[#f8fbe7]">{c}</Tag>)}
                            </div>

                            <p className="mb-2 mt-3 text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Safe Colors</p>
                            <div className="flex flex-wrap gap-1.5">
                                {r.hijab_styling.safe_colors.map((c) => <Tag key={c}>{c}</Tag>)}
                            </div>

                            <p className="mb-2 mt-3 text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Hindari</p>
                            <div className="flex flex-wrap gap-1.5">
                                {r.hijab_styling.avoid_colors.map((c) => <Tag key={c} color="bg-[#fff2f8]">{c}</Tag>)}
                            </div>

                            <Divider />

                            <div className="grid grid-cols-1 gap-3">
                                <div className="rounded-[12px] bg-[#f8fbe7] p-3">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-green-700">✓ Contoh Bagus</p>
                                    <ul className="mt-1.5 space-y-1">
                                        {r.hijab_styling.good_examples.map((e, i) => (
                                            <li key={i} className="text-[12px] text-fc-ink">{e}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="rounded-[12px] bg-[#fff2f8] p-3">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-red-500">✕ Hindari</p>
                                    <ul className="mt-1.5 space-y-1">
                                        {r.hijab_styling.avoid_examples.map((e, i) => (
                                            <li key={i} className="text-[12px] text-fc-ink">{e}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            <p className="mt-4 text-[13px] italic leading-[18px] text-fc-muted">
                                {r.hijab_styling.summary}
                            </p>
                        </SectionCard>
                    </section>
                )}

                {/* 6. Casual Wardrobe */}
                <section className="relative z-10 px-6 pb-2">
                    <SectionCard>
                        <SectionLabel>Casual Wardrobe</SectionLabel>
                        <SectionTitle>Inspiration Look Harian</SectionTitle>

                        <div className="mb-3 rounded-[12px] bg-[#faf4ff] p-3">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-fc-subtle">Prinsip Utama</p>
                            <ul className="mt-1.5 space-y-1">
                                {r.casual_wardrobe.principles.map((p, i) => (
                                    <li key={i} className="flex items-start gap-1.5 text-[13px] font-bold text-fc-ink">
                                        <span className="mt-0.5 text-purple-500">✦</span>
                                        {p}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="space-y-3">
                            {r.casual_wardrobe.looks.map((look, i) => (
                                <div key={i} className="rounded-[14px] border-[1.5px] border-fc-ink/10 p-4">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-[14px] font-extrabold text-fc-ink">{look.name}</h4>
                                    </div>
                                    <p className="text-[11px] text-fc-subtle">{look.occasion}</p>

                                    <div className="mt-2">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-fc-subtle">Key Items</p>
                                        <div className="mt-1 flex flex-wrap gap-1">
                                            {look.key_items.map((item) => <Tag key={item} color="bg-[#fff7d9]">{item}</Tag>)}
                                        </div>
                                    </div>

                                    <div className="mt-2">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-fc-subtle">Colors</p>
                                        <div className="mt-1 flex flex-wrap gap-1">
                                            {look.colors.map((c) => <Tag key={c}>{c}</Tag>)}
                                        </div>
                                    </div>

                                    <p className="mt-2 text-[12px] italic text-fc-muted">
                                        👗 {look.silhouette}
                                    </p>
                                    <p className="mt-1 text-[12px] font-bold text-fc-ink">
                                        ✨ {look.impression}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </SectionCard>
                </section>

                {/* 7. Product Recommendations — Affiliate Section */}
                <section className="relative z-10 px-6 pb-2">
                    <SectionCard className="border-fc-accent">
                        <SectionLabel>🛍️ Rekomendasi Produk</SectionLabel>
                        <SectionTitle>Produk yang Cocok untuk Kamu</SectionTitle>
                        <p className="mb-4 text-[12px] text-fc-subtle">
                            Rekomendasi ini dipilih berdasarkan analisis personal style kamu. Setiap pembelian melalui link di bawah mendukung facecard.click.
                        </p>

                        <div className="space-y-3">
                            {r.product_recommendations.map((product, i) => (
                                <a
                                    key={i}
                                    href={product.purchase_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block rounded-[14px] border-[1.5px] border-fc-ink/10 p-4 transition-all hover:border-fc-accent hover:shadow-[3px_3px_0_rgba(232,90,168,0.2)]"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <span className="rounded-full bg-fc-pink/20 px-2 py-0.5 text-[10px] font-bold text-fc-accent">
                                                {product.category}
                                            </span>
                                            <h4 className="mt-1.5 text-[14px] font-extrabold text-fc-ink">
                                                {product.product_name}
                                            </h4>
                                            <p className="mt-1 text-[12px] leading-[16px] text-fc-subtle">
                                                {product.reason_fit}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex items-center justify-between">
                                        <span className="text-[14px] font-extrabold text-fc-ink">
                                            {product.price_text}
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-fc-ink px-3 py-1.5 text-[11px] font-bold text-white">
                                            Beli
                                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M7 17 17 7M7 7h10v10" />
                                            </svg>
                                        </span>
                                    </div>
                                    <p className="mt-2 text-[10px] text-fc-subtle/60">
                                        *affiliate link — harga dapat berubah sewaktu-waktu
                                    </p>
                                </a>
                            ))}
                        </div>
                    </SectionCard>
                </section>

                {/* CTA to PDF */}
                <section className="relative z-10 mt-2 px-6 pb-8">
                    <a
                        href="/pdf"
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-fc-ink px-6 py-[15px] text-[16px] font-black text-white transition-transform active:scale-[0.96]"
                    >
                        Download PDF Lengkap
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                    </a>
                    <p className="mt-3 text-center text-[11px] text-fc-subtle">
                        PDF berisi laporan lengkap + rekomendasi produk
                    </p>
                </section>
            </section>
        </main>
    );
}