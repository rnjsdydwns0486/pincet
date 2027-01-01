import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://pincet-research.vercel.app"),
  title: {
    default: "핀셋(Pincet) · 병목과 숫자를 집어 읽다",
    template: "%s · 핀셋(Pincet)",
  },
  description:
    "시연의 환상을 걷어내고 1차 공시·물리적 제약·단위경제로 미국 주식과 딥테크 산업의 초과 마진 통제점을 검증하는 독립 리서치 아카이브.",
  openGraph: {
    title: "핀셋(Pincet) · 병목과 숫자를 집어 읽다",
    description: "미국 주식·딥테크 심층 리서치 & 정기 리포트 아카이브",
    type: "website",
    locale: "ko_KR",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "핀셋(Pincet) · 병목과 숫자를 집어 읽다",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "핀셋(Pincet) · 병목과 숫자를 집어 읽다",
    description: "미국 주식·딥테크 심층 리서치 & 정기 리포트 아카이브",
    images: ["/opengraph-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-paper font-sans text-ink">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
