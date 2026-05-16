"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Caveat } from "next/font/google";
import { mockReport, type ReportData } from "@/lib/report-data";

const caveat = Caveat({ subsets: ["latin"], weight: ["400", "600", "700"], display: "swap" });

const notebookCSS = `
@media print { .no-print { display: none !important; } @page { margin: 16mm; } }
.nb-page {
  background-color: #faf6ec;
  background-image:
    repeating-linear-gradient(180deg, transparent 0, transparent 31px, rgba(196,122,158,0.07) 32px),
    linear-gradient(90deg, transparent 0, transparent 38px, rgba(201,160,176,0.35) 38.5px, transparent 39px);
}
.nb-tape {
  position: absolute; height: 16px; pointer-events: none;
  background: repeating-linear-gradient(45deg, rgba(255,255,255,0.55), rgba(255,255,255,0.55) 4px, rgba(255,255,255,0.25) 4px, rgba(255,255,255,0.25) 8px);
  box-shadow: 0 1px 2px rgba(45,42,51,0.08);
}
`;

function PDFSection({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div style={{ marginBottom: "32px", breakInside: "avoid" }}>
            <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#2d2a33", marginBottom: "16px", borderBottom: "2px dashed rgba(196,122,158,0.35)", paddingBottom: "8px", letterSpacing: "-0.02em" }}>{title}</h2>
            {children}
        </div>
    );
}

function Label({ children }: { children: React.ReactNode }) {
    return <p className={caveat.className} style={{ fontSize: "14px", fontWeight: 600, color: "#7d7489", marginBottom: "4px" }}>{children}</p>;
}

function Value({ children }: { children: React.ReactNode }) {
    return <p style={{ fontSize: "14px", fontWeight: 700, color: "#2d2a33", lineHeight: "1.4" }}>{children}</p>;
}

function TagPill({ children, bg = "rgba(255,255,255,0.8)" }: { children: React.ReactNode; bg?: string }) {
    return <span style={{ display: "inline-block", borderRadius: "999px", border: "1px dashed rgba(45,42,51,0.2)", backgroundColor: bg, padding: "4px 10px", fontSize: "11px", fontWeight: 700, color: "#2d2a33", marginRight: "4px", marginBottom: "4px" }}>{children}</span>;
}


function PDFContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const [r, setReport] = useState<ReportData>(mockReport);

    useEffect(() => {
        if (token) {
            fetch(`/api/reports/${token}`)
                .then((res) => res.json())
                .then((data) => { if (data.success) setReport(data.data.report as ReportData); })
                .catch(() => {});
        }
    }, [token]);

    return (
        <div className="nb-page" style={{ fontFamily: '"Bricolage Grotesque", "Arial Rounded MT Bold", system-ui, sans-serif', color: "#2d2a33", minHeight: "100vh" }}>
            <style dangerouslySetInnerHTML={{ __html: notebookCSS }} />
            <div style={{ maxWidth: "800px", margin: "0 auto", padding: "40px 32px 40px 48px" }}>
            {/* Print Button */}
            <div className="no-print" style={{ marginBottom: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <a href={token ? `/report?token=${token}` : "/report"} style={{ fontSize: "13px", fontWeight: 700, color: "#7d7489", textDecoration: "none" }}>← Kembali ke Report</a>
                <button onClick={() => window.print()} style={{ display: "flex", alignItems: "center", gap: "8px", borderRadius: "999px", backgroundColor: "#2d2a33", color: "#fff", padding: "12px 24px", fontSize: "14px", fontWeight: 800, border: "none", cursor: "pointer" }}>🖨️ Cetak / Simpan PDF</button>
            </div>

            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: "40px", borderBottom: "2px dashed rgba(196,122,158,0.35)", paddingBottom: "32px", position: "relative" }}>
                <span className={caveat.className} style={{ position: "absolute", left: 0, top: 4, fontSize: "20px", color: "#c47a9e", opacity: 0.6 }}>♡</span>
                <span className={caveat.className} style={{ position: "absolute", right: 0, top: 8, fontSize: "18px", color: "#b8dce6", opacity: 0.6 }}>✦</span>
                <p className={caveat.className} style={{ fontSize: "16px", color: "#c47a9e", marginBottom: "8px" }}>Personal Style Report ✿</p>
                <h1 style={{ fontSize: "32px", fontWeight: 800, lineHeight: 0.94, letterSpacing: "-0.04em", color: "#2d2a33", marginBottom: "12px" }}>{r.cover_summary.headline}</h1>
                <p style={{ fontSize: "16px", fontWeight: 700, color: "#3a323f", marginBottom: "20px" }}>{r.cover_summary.subheadline}</p>
                <div style={{ display: "flex", justifyContent: "center", gap: "32px", alignItems: "center" }}>
                    <div style={{ textAlign: "center" }}>
                        <div style={{ width: "80px", height: "80px", borderRadius: "50%", border: "3px dashed #c47a9e", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px", background: "rgba(232,196,216,0.12)" }}>
                            <span style={{ fontSize: "28px", fontWeight: 800 }}>{r.current_score}</span>
                        </div>
                        <Label>Skor Saat Ini</Label>
                    </div>
                    <span className={caveat.className} style={{ fontSize: "24px", color: "#7d7489" }}>→</span>
                    <div style={{ textAlign: "center" }}>
                        <div style={{ width: "80px", height: "80px", borderRadius: "50%", border: "3px dashed #c4e0d0", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px", background: "rgba(196,224,208,0.12)" }}>
                            <span style={{ fontSize: "28px", fontWeight: 800 }}>{r.potential_score}</span>
                        </div>
                        <Label>Potensi</Label>
                    </div>
                </div>
                <div style={{ marginTop: "20px", backgroundColor: "rgba(232,196,216,0.15)", borderRadius: "12px", padding: "16px", border: "1.5px dashed rgba(196,122,158,0.3)", position: "relative" }}>
                    <span className="nb-tape" style={{ width: 56, backgroundColor: "#d8cfe8", transform: "rotate(-5deg)", top: -8, left: 20 }} />
                    <p style={{ fontSize: "14px", fontWeight: 700 }}>✦ Archetype: <span style={{ color: "#c47a9e" }}>{r.archetype}</span></p>
                    <p style={{ fontSize: "13px", color: "#5c5765", marginTop: "4px" }}>Fitur terbaik: {r.cover_summary.best_feature}</p>
                </div>
                <p className={caveat.className} style={{ fontSize: "16px", fontStyle: "italic", color: "#5a5164", marginTop: "16px", lineHeight: 1.5 }}>&ldquo;{r.cover_summary.short_quote}&rdquo;</p>
            </div>


            {/* Style Map */}
            <PDFSection title="Style Map">
                <div style={{ marginBottom: "16px" }}><Label>Main Vibe</Label><Value>{r.style_map.main_vibe}</Value></div>
                <div style={{ marginBottom: "16px" }}><Label>Visual Balance</Label><Value>{r.style_map.visual_balance}</Value></div>
                <div style={{ marginBottom: "16px" }}><Label>Contrast Direction</Label><Value>{r.style_map.contrast_direction}</Value></div>
                <div style={{ marginBottom: "16px" }}><Label>Best Feature</Label><Value>{r.style_map.best_feature_detail}</Value></div>
                <div style={{ marginBottom: "12px" }}><Label>Styling Focus</Label><div>{r.style_map.styling_focus.map((s) => <TagPill key={s} bg="#f8fbe7">{s}</TagPill>)}</div></div>
                <div><Label>Hindari</Label><div>{r.style_map.avoid.map((s) => <TagPill key={s} bg="#fff2f8">{s}</TagPill>)}</div></div>
            </PDFSection>

            {/* Color Direction */}
            <PDFSection title={`Color Direction — ${r.color_direction.season_guess}`}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "20px" }}>
                    <div style={{ backgroundColor: "rgba(248,251,236,0.6)", borderRadius: "10px", padding: "12px", border: "1px dashed rgba(45,42,51,0.1)" }}><Label>Undertone</Label><Value>{r.color_direction.undertone_guess}</Value></div>
                    <div style={{ backgroundColor: "rgba(184,220,230,0.15)", borderRadius: "10px", padding: "12px", border: "1px dashed rgba(45,42,51,0.1)" }}><Label>Value</Label><Value>{r.color_direction.value}</Value></div>
                    <div style={{ backgroundColor: "rgba(216,207,232,0.2)", borderRadius: "10px", padding: "12px", border: "1px dashed rgba(45,42,51,0.1)" }}><Label>Chroma</Label><Value>{r.color_direction.chroma}</Value></div>
                </div>
                <div style={{ marginBottom: "12px" }}><Label>Best Colors</Label><div>{r.color_direction.best_colors.map((c) => <TagPill key={c} bg="#f8fbe7">{c}</TagPill>)}</div></div>
                <div style={{ marginBottom: "12px" }}><Label>Safe Neutrals</Label><div>{r.color_direction.safe_neutrals.map((c) => <TagPill key={c}>{c}</TagPill>)}</div></div>
                <div style={{ marginBottom: "12px" }}><Label>Hindari</Label><div>{r.color_direction.avoid_colors.map((c) => <TagPill key={c} bg="#fff2f8">{c}</TagPill>)}</div></div>
                <p className={caveat.className} style={{ fontSize: "15px", fontStyle: "italic", color: "#5a5164", marginTop: "8px" }}>{r.color_direction.summary}</p>
            </PDFSection>

            {/* Makeup Direction */}
            <PDFSection title="Makeup Direction">
                <div style={{ backgroundColor: "rgba(232,196,216,0.12)", borderRadius: "12px", padding: "16px", marginBottom: "20px", border: "1.5px dashed rgba(196,122,158,0.25)" }}>
                    <Label>Prinsip Utama</Label>
                    <ul style={{ marginTop: "8px", paddingLeft: 0, listStyle: "none" }}>
                        {r.makeup_direction.principles.map((p, i) => <li key={i} style={{ fontSize: "13px", fontWeight: 700, marginBottom: "6px" }}>✦ {p}</li>)}
                    </ul>
                </div>
                {r.makeup_direction.daily_looks.map((look, i) => (
                    <div key={i} style={{ border: "1.5px dashed rgba(45,42,51,0.12)", borderRadius: "14px", padding: "16px", marginBottom: "12px", background: "rgba(255,255,255,0.6)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <h4 style={{ fontSize: "15px", fontWeight: 800 }}>{look.name}</h4>
                            <span className={caveat.className} style={{ fontSize: "14px", color: "#c47a9e" }}>Look {i + 1}</span>
                        </div>
                        <p style={{ fontSize: "12px", color: "#5c5765", marginTop: "4px" }}>{look.goal}</p>
                        <div style={{ marginTop: "8px" }}>{look.works.map((w) => <TagPill key={w} bg="#fff7d9">{w}</TagPill>)}</div>
                        <p className={caveat.className} style={{ fontSize: "14px", fontStyle: "italic", color: "#5a5164", marginTop: "8px" }}>✨ {look.final_impression}</p>
                    </div>
                ))}
                <div style={{ backgroundColor: "rgba(232,196,216,0.12)", borderRadius: "12px", padding: "16px", marginTop: "12px", border: "1.5px dashed rgba(196,122,158,0.25)" }}>
                    <Label>Hindari</Label>
                    <ul style={{ marginTop: "8px", paddingLeft: 0, listStyle: "none" }}>
                        {r.makeup_direction.avoid.map((a, i) => <li key={i} style={{ fontSize: "12px", marginBottom: "4px" }}><span style={{ color: "#ef4444" }}>✕</span> {a}</li>)}
                    </ul>
                </div>
            </PDFSection>


            {/* Hijab Styling */}
            {r.hijab_styling.relevant && (
                <PDFSection title="Hijab Styling">
                    <div style={{ backgroundColor: "rgba(196,224,208,0.15)", borderRadius: "12px", padding: "16px", marginBottom: "16px", border: "1.5px dashed rgba(196,224,208,0.4)" }}>
                        <Label>Prinsip</Label>
                        <ul style={{ marginTop: "8px", paddingLeft: 0, listStyle: "none" }}>
                            {r.hijab_styling.principles.map((p, i) => <li key={i} style={{ fontSize: "13px", fontWeight: 700, marginBottom: "6px" }}>✦ {p}</li>)}
                        </ul>
                    </div>
                    <div style={{ marginBottom: "12px" }}><Label>Near-Face Colors</Label><div>{r.hijab_styling.near_face_colors.map((c) => <TagPill key={c} bg="#f8fbe7">{c}</TagPill>)}</div></div>
                    <div style={{ marginBottom: "12px" }}><Label>Safe Colors</Label><div>{r.hijab_styling.safe_colors.map((c) => <TagPill key={c}>{c}</TagPill>)}</div></div>
                    <div style={{ marginBottom: "12px" }}><Label>Hindari</Label><div>{r.hijab_styling.avoid_colors.map((c) => <TagPill key={c} bg="#fff2f8">{c}</TagPill>)}</div></div>
                    <p className={caveat.className} style={{ fontSize: "15px", fontStyle: "italic", color: "#5a5164", marginTop: "12px" }}>{r.hijab_styling.summary}</p>
                </PDFSection>
            )}

            {/* Casual Wardrobe */}
            <PDFSection title="Casual Wardrobe">
                <div style={{ backgroundColor: "rgba(216,207,232,0.15)", borderRadius: "12px", padding: "16px", marginBottom: "16px", border: "1.5px dashed rgba(216,207,232,0.4)" }}>
                    <Label>Prinsip Utama</Label>
                    <ul style={{ marginTop: "8px", paddingLeft: 0, listStyle: "none" }}>
                        {r.casual_wardrobe.principles.map((p, i) => <li key={i} style={{ fontSize: "13px", fontWeight: 700, marginBottom: "6px" }}>✦ {p}</li>)}
                    </ul>
                </div>
                {r.casual_wardrobe.looks.map((look, i) => (
                    <div key={i} style={{ border: "1.5px dashed rgba(45,42,51,0.12)", borderRadius: "14px", padding: "16px", marginBottom: "12px", background: "rgba(255,255,255,0.6)" }}>
                        <h4 style={{ fontSize: "15px", fontWeight: 800 }}>{look.name}</h4>
                        <p style={{ fontSize: "11px", color: "#5c5765" }}>{look.occasion}</p>
                        <div style={{ marginTop: "8px" }}><Label>Key Items</Label><div>{look.key_items.map((item) => <TagPill key={item} bg="#fff7d9">{item}</TagPill>)}</div></div>
                        <div style={{ marginTop: "8px" }}><Label>Colors</Label><div>{look.colors.map((c) => <TagPill key={c}>{c}</TagPill>)}</div></div>
                        <p style={{ fontSize: "12px", fontStyle: "italic", color: "#3a323f", marginTop: "8px" }}>👗 {look.silhouette}</p>
                        <p className={caveat.className} style={{ fontSize: "14px", fontWeight: 700, marginTop: "4px", color: "#c47a9e" }}>✨ {look.impression}</p>
                    </div>
                ))}
            </PDFSection>

            {/* Product Recommendations */}
            <PDFSection title="🛍️ Rekomendasi Produk untuk Kamu">
                <div style={{ backgroundColor: "rgba(240,212,192,0.2)", borderRadius: "14px", padding: "16px", marginBottom: "20px", border: "1.5px dashed rgba(196,122,158,0.35)" }}>
                    <p style={{ fontSize: "13px", fontWeight: 700, color: "#c47a9e", marginBottom: "4px" }}>✦ Rekomendasi Personal</p>
                    <p style={{ fontSize: "12px", color: "#5c5765", lineHeight: 1.5 }}>Produk-produk ini dipilih berdasarkan analisis warna, undertone, dan personal style kamu.</p>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    {r.product_recommendations.map((product, i) => (
                        <a key={i} href={product.purchase_url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", color: "inherit", border: "1.5px dashed rgba(45,42,51,0.15)", borderRadius: "14px", padding: "16px", breakInside: "avoid", display: "block", cursor: "pointer", background: "rgba(255,255,255,0.6)" }}>
                            <span style={{ display: "inline-block", backgroundColor: "rgba(232,196,216,0.2)", borderRadius: "999px", border: "1px dashed rgba(196,122,158,0.3)", padding: "2px 8px", fontSize: "10px", fontWeight: 700, color: "#c47a9e", marginBottom: "8px" }}>{product.category}</span>
                            <h4 style={{ fontSize: "13px", fontWeight: 800, color: "#2d2a33", marginBottom: "6px", lineHeight: 1.3 }}>{product.product_name}</h4>
                            <p style={{ fontSize: "11px", color: "#5c5765", lineHeight: 1.4, marginBottom: "8px" }}>{product.reason_fit}</p>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontSize: "14px", fontWeight: 800, color: "#2d2a33" }}>{product.price_text}</span>
                                <span className={caveat.className} style={{ fontSize: "14px", fontWeight: 700, color: "#c47a9e" }}>Beli →</span>
                            </div>
                        </a>
                    ))}
                </div>
                <div style={{ marginTop: "16px", backgroundColor: "rgba(248,251,236,0.6)", borderRadius: "12px", padding: "12px", textAlign: "center" as const, border: "1px dashed rgba(45,42,51,0.1)" }}>
                    <p style={{ fontSize: "11px", fontWeight: 700, color: "#5c5765" }}>💡 Tip: Beli produk yang sesuai dengan best color dan undertone kamu untuk hasil maksimal!</p>
                </div>
            </PDFSection>

            {/* Footer */}
            <div style={{ borderTop: "2px dashed rgba(196,122,158,0.35)", paddingTop: "24px", textAlign: "center", marginTop: "20px" }}>
                <p className={caveat.className} style={{ fontSize: "18px", color: "#c47a9e", marginBottom: "8px" }}>✿ catatan untuk {r.user_name} ✿</p>
                <p style={{ fontSize: "11px", color: "#5c5765", lineHeight: 1.6 }}>
                    Laporan ini dibuat oleh <strong>facecard.click</strong> — AI Personal Style Report<br />
                    {r.user_name} • {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                </p>
                <p style={{ fontSize: "10px", color: "#9b9293", marginTop: "8px" }}>Laporan ini bersifat rekomendasi personal dan bukan nasihat medis profesional.</p>
            </div>
            </div>
        </div>
    );
}

export default function PDFPage() {
    return (
        <Suspense fallback={<div style={{ padding: "40px", textAlign: "center" }}>Loading report...</div>}>
            <PDFContent />
        </Suspense>
    );
}
