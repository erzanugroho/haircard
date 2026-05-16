import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "HairCard — AI Hairstyle Try-On",
  description:
    "Cari tahu gaya rambut yang paling cocok untukmu! Upload selfie, dapatkan rekomendasi hairstyle personal + AR virtual try-on.",
  keywords: [
    "hairstyle",
    "AI hairstyle",
    "virtual try-on",
    "hair recommendation",
    "gaya rambut",
    "potongan rambut",
    "face shape",
    "bentuk wajah",
    "hair analysis",
    "Indonesia",
  ],
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "https://haircard.facecard.click"),
  alternates: { canonical: "/" },
  openGraph: {
    title: "HairCard — AI Hairstyle Try-On",
    description:
      "Cari tahu gaya rambut yang paling cocok untukmu! Upload selfie, dapatkan rekomendasi hairstyle personal + AR virtual try-on.",
    type: "website",
    locale: "id_ID",
    siteName: "HairCard",
    url: "/",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "HairCard preview" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HairCard — AI Hairstyle Try-On",
    description:
      "Cari tahu gaya rambut yang paling cocok untukmu! Upload selfie, dapatkan rekomendasi hairstyle personal + AR virtual try-on.",
    images: ["/og-image.png"],
  },
  robots: "index, follow, max-image-preview:large",
  applicationName: "haircard",
  other: {
    "google-site-verification": process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || "",
  },
};

export const viewport: Viewport = {
  themeColor: "#faf6ec",
};

const FB_PIXEL_ID = process.env.NEXT_PUBLIC_FB_PIXEL_ID;
const TT_PIXEL_ID = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${bricolage.variable} h-full antialiased`}>
      <head>
        {FB_PIXEL_ID && (
          <Script id="fb-pixel" strategy="afterInteractive">{`
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(this,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
            n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
            document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init','${FB_PIXEL_ID}');fbq('track','PageView');
          `}</Script>
        )}
        {TT_PIXEL_ID && (
          <Script id="tt-pixel" strategy="afterInteractive">{`
            !function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
            ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"];
            ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
            for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
            ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};
            ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;
            ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=r;ttq._t=ttq._t||{};
            ttq._t[e+"_"+o]=1;
            var i=d.createElement("script");i.type="text/javascript";i.async=!0;i.src=r+"?sdkid="+e+"&lib="+t;
            var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(i,a)};
            ttq.load('${TT_PIXEL_ID}');ttq.page();
          }(window,document,'ttq');
          `}</Script>
        )}
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "HairCard",
            applicationCategory: "LifestyleApplication",
            description: "AI Hairstyle Try-On. Upload selfie, dapatkan rekomendasi gaya rambut personal + AR virtual try-on.",
            url: "https://haircard.facecard.click",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "19000", priceCurrency: "IDR" },
            publisher: { "@type": "Organization", name: "HairCard" },
          })}}
        />
        {children}
      </body>
    </html>
  );
}
