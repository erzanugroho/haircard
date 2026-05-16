"use client";

const confettiSymbols = [
    { char: "✦", color: "#e8c4d8", size: 28, left: "8%", top: "5%", rotate: -14, opacity: 1 },
    { char: "○", color: "#d4deb8", size: 18, left: "34%", top: "6%", rotate: 8, opacity: 0.75 },
    { char: "✓", color: "#2d2a33", size: 24, left: "74%", top: "4%", rotate: 12, opacity: 0.6 },
    { char: "★", color: "#b8dce6", size: 30, left: "87%", top: "13%", rotate: -8, opacity: 1 },
    { char: "✧", color: "#2d2a33", size: 24, left: "12%", top: "22%", rotate: 19, opacity: 0.35 },
    { char: "●", color: "#d8cfe8", size: 13, left: "62%", top: "20%", rotate: 0, opacity: 0.55 },
    { char: "○", color: "#2d2a33", size: 22, left: "32%", top: "27%", rotate: -12, opacity: 0.18 },
    { char: "♡", color: "#e8c4d8", size: 26, left: "82%", top: "28%", rotate: 10, opacity: 1 },
    { char: "●", color: "#d4deb8", size: 12, left: "18%", top: "32%", rotate: 0, opacity: 0.55 },
    { char: "✓", color: "#f0d4c0", size: 31, left: "7%", top: "39%", rotate: -12, opacity: 1 },
    { char: "○", color: "#c9a0b0", size: 20, left: "91%", top: "39%", rotate: 18, opacity: 0.6 },
    { char: "✦", color: "#2d2a33", size: 22, left: "87%", top: "46%", rotate: -20, opacity: 0.35 },
    { char: "◌", color: "#c4e0d0", size: 24, left: "28%", top: "52%", rotate: -8, opacity: 0.5 },
    { char: "★", color: "#e8c4d8", size: 24, left: "11%", top: "58%", rotate: 9, opacity: 1 },
    { char: "●", color: "#2d2a33", size: 14, left: "78%", top: "58%", rotate: 0, opacity: 0.18 },
    { char: "✧", color: "#2d2a33", size: 26, left: "76%", top: "64%", rotate: 16, opacity: 0.3 },
    { char: "○", color: "#b8dce6", size: 18, left: "7%", top: "69%", rotate: -10, opacity: 0.55 },
    { char: "♡", color: "#d4deb8", size: 25, left: "20%", top: "77%", rotate: -9, opacity: 1 },
    { char: "✧", color: "#d8cfe8", size: 23, left: "91%", top: "83%", rotate: 22, opacity: 0.7 },
    { char: "★", color: "#2d2a33", size: 21, left: "39%", top: "14%", rotate: -16, opacity: 0.3 },
    { char: "○", color: "#f0d4c0", size: 21, left: "68%", top: "88%", rotate: 11, opacity: 0.5 },
    { char: "◌", color: "#2d2a33", size: 28, left: "49%", top: "82%", rotate: -8, opacity: 0.18 },
];

export default function ConfettiBackground() {
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
            <div className="confetti-drift absolute inset-0 opacity-75">
                {confettiSymbols.map((item, i) => (
                    <span
                        key={i}
                        className="absolute select-none font-black leading-none"
                        style={{
                            color: item.color,
                            fontSize: item.size,
                            left: item.left,
                            top: item.top,
                            opacity: item.opacity,
                            transform: `rotate(${item.rotate}deg)`,
                        }}
                    >
                        {item.char}
                    </span>
                ))}
            </div>
        </div>
    );
}