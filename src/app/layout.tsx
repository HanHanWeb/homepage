import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { JetBrains_Mono, Mona_Sans } from "next/font/google";
import "./globals.css";

import { LanguageProvider } from "@/components/language-provider";
import { FooterMascots } from "@/components/footer-mascots";
import { BackToTop } from "@/components/back-to-top";
import { CommandPalette } from "@/components/command-palette";
import { HomeNav } from "@/components/home-nav";
import { ThemeProvider } from "@/components/theme-provider";
import { SITE_URL } from "@/lib/site";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const monaSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

export const metadata: Metadata = {
  // Open Graph / Twitter 等相对链接以此为基准转成绝对地址
  metadataBase: new URL(SITE_URL),
  title: "Han — Student · Developer · Designer",
  description:
    "一名学生、开发者与设计师。目前主要探索 Web 开发与 AI 应用。",
  openGraph: {
    type: "website",
    siteName: "Han",
    locale: "zh_CN",
    url: "/",
    images: ["/icon.png"],
  },
  twitter: { card: "summary" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={`${jetbrainsMono.variable} ${monaSans.variable} h-full antialiased`}
    >
      <head>
        {/* IBM Plex Sans SC 中文默认字体（Light 300 / Regular 400 / Medium 500 / SemiBold 600，按 unicode-range 分片加载） */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/ibm-plex-sans-sc.css" as="style" />
        <link rel="stylesheet" href="/fonts/ibm-plex-sans-sc.css" />
        {/* 预加载常用标题字形，其余字形由完整字体按需提供。 */}
        <link
          rel="preload"
          href="/fonts/CorpSrcWinSong-titles.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <LanguageProvider>
            <HomeNav />
            {children}
            <BackToTop />
            <FooterMascots />
            <CommandPalette />
          </LanguageProvider>
        </ThemeProvider>
        {/* 51LA 网站统计（异步安装，不阻塞首屏渲染） */}
        <Script id="la-collect" strategy="afterInteractive">{`!function(p){"use strict";!function(t){var s=window,e=document,i=p,c="".concat("https:"===e.location.protocol?"https://":"http://","sdk.51.la/js-sdk-pro.min.js"),n=e.createElement("script"),r=e.getElementsByTagName("script")[0];n.type="text/javascript",n.setAttribute("charset","UTF-8"),n.async=!0,n.src=c,n.id="LA_COLLECT",i.d=n;var o=function(){s.LA.ids.push(i)};s.LA?s.LA.ids&&o():(s.LA=p,s.LA.ids=[],o()),r.parentNode.insertBefore(n,r)}()}({id:"LK9OFthiXdU6n1CZ",ck:"LK9OFthiXdU6n1CZ",autoTrack:true,hashMode:true});`}</Script>
      </body>
    </html>
  );
}
