import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Anton, Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-condensed",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Ahmad Dafanda",
    template: "%s | Ahmad Dafanda",
  },
  description:
    "Portofolio pribadi Ahmad Dafanda Abdullah | Mahasiswa S1 Teknologi Informasi Universitas Amikom Purwokerto, web developer, IoT engineer, dan Ketua Umum Senat Mahasiswa 2026.",
  keywords: [
    "Ahmad Dafanda Abdullah",
    "Portofolio",
    "Web Developer",
    "IoT Engineer",
    "Amikom Purwokerto",
    "Teknologi Informasi",
    "Personal Branding",
  ],
  authors: [{ name: "Ahmad Dafanda Abdullah" }],
  openGraph: {
    title: "Ahmad Dafanda Abdullah | Web Developer & IoT Engineer",
    description:
      "Mahasiswa Teknologi Informasi, web developer, IoT engineer, dan Ketua Umum Senat Mahasiswa 2026 di Universitas Amikom Purwokerto.",
    url: "https://ahdaverse.vercel.app",
    siteName: "AHDAVERSE",
    type: "website",
    locale: "id_ID",
    images: [
      {
        url: "https://ahdaverse.vercel.app/images/og-image.png",
        width: 1200,
        height: 630,
        alt: "Ahmad Dafanda Abdullah | Web Developer & IoT Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ahmad Dafanda Abdullah | Web Developer & IoT Engineer",
    description:
      "Portofolio pribadi Ahmad Dafanda Abdullah, Mahasiswa Teknologi Informasi Universitas Amikom Purwokerto.",
    images: ["https://ahdaverse.vercel.app/images/og-image.png"],
  },
};

/**
 * A phone with "Desktop site / Request Desktop Website" turned on sends a
 * desktop User-Agent. In that case we serve a fixed desktop width in the
 * viewport meta so the phone renders the full desktop composition scaled to
 * fit its screen. Real desktop browsers ignore the viewport `width` (they use
 * their own window width), so desktop layout is completely unchanged; normal
 * mobile UAs keep `width=device-width` and stay responsive as before.
 */
export async function generateViewport(): Promise<Viewport> {
  const h = await headers();
  const ua = h.get("user-agent") || "";
  const isMobileUA = /Mobi|Android|iPhone|iPad|iPod|Windows Phone|Mobile/i.test(ua);
  return {
    themeColor: "#FAFAF8",
    ...(isMobileUA
      ? { width: "device-width", initialScale: 1 }
      : { width: 1440, initialScale: 1 }),
  };
}

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: "Ahmad Dafanda Abdullah",
    alternateName: "Ahmaddaff",
    jobTitle: "Web Developer & IoT Engineer",
    description:
      "Web Developer & IoT Engineer (Smart Spirometry), Universitas Amikom Purwokerto. Ketua Umum Senat Mahasiswa 2026.",
    url: "https://ahdaverse.vercel.app",
    image: "https://ahdaverse.vercel.app/images/og-image.png",
    sameAs: [
      "https://github.com/Ahmaddaff",
      "https://github.com/Ahmaddaff/smart-spirometry-web",
      "https://github.com/Ahmaddaff/spiro-rakyat-web",
      "https://www.linkedin.com/in/ahmad-dafanda-abdullah-687564443?utm_source=share_via&utm_content=profile&utm_medium=member_android",
      "https://www.instagram.com/siamatcuyy",
      "https://aboutdafanda.vercel.app",
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${anton.variable} ${inter.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
