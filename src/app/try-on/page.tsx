"use client";

/**
 * HairCard — AR Virtual Try-On Page
 *
 * Client-side face mesh detection with hairstyle overlay.
 * Uses MediaPipe Face Mesh for real-time preview.
 */

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { Caveat } from "next/font/google";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

interface Hairstyle {
  id: string;
  name: string;
  slug: string;
  category: string;
  overlayUrl: string;
  thumbnailUrl: string;
}

// Mock hairstyles for demo (will be fetched from API later)
const MOCK_HAIRSTYLES: Hairstyle[] = [
  { id: "1", name: "Pixie Cut", slug: "pixie-cut", category: "short", overlayUrl: "/hairstyles/pixie-cut.svg", thumbnailUrl: "/hairstyles/pixie-cut-thumb.png" },
  { id: "2", name: "Bob Prancis", slug: "french-bob", category: "short", overlayUrl: "/hairstyles/french-bob.svg", thumbnailUrl: "/hairstyles/french-bob-thumb.png" },
  { id: "3", name: "Bob Layer", slug: "bob-layer", category: "short", overlayUrl: "/hairstyles/bob-layer.svg", thumbnailUrl: "/hairstyles/bob-layer-thumb.png" },
  { id: "4", name: "Lob", slug: "lob", category: "medium", overlayUrl: "/hairstyles/lob.svg", thumbnailUrl: "/hairstyles/lob-thumb.png" },
  { id: "5", name: "Layer Panjang", slug: "long-layers", category: "long", overlayUrl: "/hairstyles/long-layers.svg", thumbnailUrl: "/hairstyles/long-layers-thumb.png" },
  { id: "6", name: "Curtain Bangs", slug: "curtain-bangs", category: "long", overlayUrl: "/hairstyles/curtain-bangs.svg", thumbnailUrl: "/hairstyles/curtain-bangs-thumb.png" },
];

type Mode = "upload" | "camera" | "preview";

export default function TryOnPage() {
  const [mode, setMode] = useState<Mode>("upload");
  const [selectedHairstyle, setSelectedHairstyle] = useState<Hairstyle | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Handle file upload
  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setCapturedImage(reader.result as string);
      setMode("preview");
      // Simulate face detection
      setTimeout(() => setFaceDetected(true), 500);
    };
    reader.readAsDataURL(file);
  }, []);

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setMode("camera");
    } catch (err) {
      console.error("Camera access denied:", err);
      alert("Tidak bisa akses kamera. Coba upload foto aja ya!");
    }
  }, []);

  // Capture from camera
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Mirror the image
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setCapturedImage(dataUrl);
    setMode("preview");

    // Stop camera
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    // Simulate face detection
    setTimeout(() => setFaceDetected(true), 500);
  }, []);

  // Reset
  const handleReset = useCallback(() => {
    setCapturedImage(null);
    setSelectedHairstyle(null);
    setFaceDetected(false);
    setMode("upload");
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <main className="min-h-[100dvh] bg-[#faf6ec] text-[#2d2a33]">
      <div className="mx-auto max-w-[430px] min-h-[100dvh] flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-[20px] font-extrabold tracking-[-0.04em]">
            <span className="grid h-7 w-7 place-items-center rounded-[9px] border-[1.5px] border-[#2d2a33] bg-[#e8c4d8]">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="fill-[#2d2a33] stroke-[#2d2a33]">
                <path d="M6 3v12" /><path d="M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /><path d="M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /><path d="M15 6a9 9 0 0 0-9 9" /><path d="M12 12l4 4" /><circle cx="18" cy="18" r="3" fill="none" />
              </svg>
            </span>
            <span>Hair<span className="text-[#c47a9e]">Card</span></span>
          </Link>
          <span className={`${caveat.className} text-[16px] text-[#c47a9e]`} style={{ transform: "rotate(-3deg)", display: "inline-block" }}>
            AR Try-On ✿
          </span>
        </header>

        {/* Main content */}
        <div className="flex-1 flex flex-col px-6 pb-6">
          {/* Title */}
          <div className="mb-4">
            <h1 className="text-[clamp(24px,7vw,32px)] font-extrabold leading-[1] tracking-[-0.04em]">
              Coba gaya rambut
            </h1>
            <p className={`${caveat.className} mt-1 text-[18px] text-[#c47a9e`} style={{ transform: "rotate(-1deg)" }}>
              virtual mirror ✿
            </p>
          </div>

          {/* Preview area */}
          <div className="relative flex-1 min-h-[300px] rounded-[20px] border-[1.5px] border-[#2d2a33] bg-white overflow-hidden shadow-[4px_4px_0_#2d2a33]">
            {/* Upload mode */}
            {mode === "upload" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
                <div className="text-[64px] mb-4 opacity-30">🤳</div>
                <p className="text-[16px] font-bold text-center mb-6">
                  Upload selfie atau buka kamera
                </p>

                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />

                <div className="flex flex-col gap-3 w-full max-w-[240px]">
                  <button onClick={() => fileInputRef.current?.click()} className="flex items-center justify-center gap-2 rounded-full bg-[#2d2a33] px-6 py-3 text-[14px] font-extrabold text-white active:scale-[0.96]">
                    📷 Pilih foto
                  </button>
                  <button onClick={startCamera} className="flex items-center justify-center gap-2 rounded-full border-[1.5px] border-[#2d2a33] bg-white px-6 py-3 text-[14px] font-extrabold text-[#2d2a33] active:scale-[0.96]">
                    🎥 Buka kamera
                  </button>
                </div>
              </div>
            )}

            {/* Camera mode */}
            {mode === "camera" && (
              <>
                <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" style={{ transform: "scaleX(-1)" }} autoPlay playsInline muted />
                <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                  <button onClick={capturePhoto} className="w-16 h-16 rounded-full bg-white border-4 border-[#2d2a33] shadow-[2px_2px_0_#2d2a33] active:scale-90 transition-transform">
                    <div className="w-12 h-12 rounded-full bg-[#c47a9e] mx-auto" />
                  </button>
                </div>
                <canvas ref={canvasRef} className="hidden" />
              </>
            )}

            {/* Preview mode */}
            {mode === "preview" && capturedImage && (
              <div className="relative w-full h-full">
                <img src={capturedImage} alt="Selfie" className="w-full h-full object-cover" />

                {/* Hairstyle overlay */}
                {selectedHairstyle && faceDetected && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    {/* TODO: Real AR overlay with MediaPipe */}
                    <div className="absolute top-0 left-0 right-0 flex justify-center pt-4">
                      <div className="bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 border-[1.5px] border-[#2d2a33] shadow-[2px_2px_0_#2d2a33]">
                        <span className="text-[14px] font-bold">{selectedHairstyle.name}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Face detection indicator */}
                <div className="absolute top-4 left-4">
                  <div className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold ${faceDetected ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                    <span className={`w-2 h-2 rounded-full ${faceDetected ? "bg-green-500" : "bg-yellow-500 animate-pulse"}`} />
                    {faceDetected ? "Wajah terdeteksi" : "Mendeteksi..."}
                  </div>
                </div>

                {/* Reset button */}
                <button onClick={handleReset} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/90 border-[1.5px] border-[#2d2a33] flex items-center justify-center text-[14px]">
                  ✕
                </button>
              </div>
            )}
          </div>

          {/* Hairstyle selector */}
          {mode === "preview" && (
            <div className="mt-4">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#7d7489] mb-2">
                Pilih gaya rambut
              </p>
              <div className="flex gap-3 overflow-x-auto pb-2 -mx-2 px-2">
                {MOCK_HAIRSTYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setSelectedHairstyle(style)}
                    className={`flex-shrink-0 flex flex-col items-center gap-1.5 p-3 rounded-[14px] border-[1.5px] transition-all min-w-[80px] ${
                      selectedHairstyle?.id === style.id
                        ? "border-[#c47a9e] bg-[#e8c4d8]/20 shadow-[2px_2px_0_rgba(196,122,158,0.3)]"
                        : "border-[#2d2a33]/15 bg-white hover:border-[#2d2a33]/35"
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#e8c4d8]/40 to-[#d8cfe8]/40 flex items-center justify-center text-[20px]">
                      ✂️
                    </div>
                    <span className="text-[10px] font-bold text-center leading-tight">{style.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          {mode === "preview" && selectedHairstyle && faceDetected && (
            <div className="mt-4 flex flex-col gap-2">
              <button className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2d2a33] px-6 py-[14px] text-[15px] font-extrabold text-white active:scale-[0.96]">
                Simpan hasil AR
                <span className={`${caveat.className} text-[18px] text-[#e8c4d8]`} style={{ transform: "rotate(-3deg)" }}>♡</span>
              </button>
              <Link href="/" className="flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#2d2a33] bg-white px-6 py-[14px] text-[15px] font-extrabold text-[#2d2a33] active:scale-[0.96]">
                Lihat rekomendasi lengkap
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
