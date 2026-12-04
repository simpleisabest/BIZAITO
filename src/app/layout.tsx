import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";

import { Footer, Header } from "@/components/layout";
import { RouteAwareShell } from "@/components/layout/route-aware-shell";
import { ChatbotLauncher } from "@/components/chat/chatbot-launcher";
import { ConsultFab } from "@/components/consult/consult-fab";
import { GlobalSearch } from "@/components/search/global-search";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://bizaito.com"),
  title: {
    default: "BIZAITO | AI 전문 채널 · SaaS 마켓",
    template: "%s | BIZAITO",
  },
  description:
    "AI 뉴스와 전문가, 검증된 SaaS를 한곳에서. BIZAITO는 AI 전문 채널이자 전문가가 SaaS를 등록하고 판매하는 AI 비즈니스 마켓입니다.",
  keywords: [
    "BIZAITO",
    "비자이토",
    "AI 뉴스",
    "AI SaaS 마켓",
    "AI 전문가",
    "SaaS 입점",
    "AI 바이브 코딩",
  ],
  applicationName: "BIZAITO",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "BIZAITO", title: "BIZAITO | AI Business Platform", description: "BIZAITO AI Business Platform" },
  twitter: { card: "summary_large_image", title: "BIZAITO | AI Business Platform", description: "BIZAITO AI Business Platform" },
  icons: { icon: "/icons/bizaito-favicon.svg" },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const isLocalAdminPreview =
    (await headers()).get("x-bizaito-local-admin-preview") === "1";
  const memberAccess = isLocalAdminPreview
    ? { status: "unauthenticated" as const }
    : await getCurrentMemberAccess().catch(
        () => ({ status: "unauthenticated" as const }),
      );
  const isAuthenticated = memberAccess.status !== "unauthenticated";
  const isActiveMember = memberAccess.status === "active";

  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <RouteAwareShell
          header={<Header initialIsAuthenticated={isAuthenticated} />}
          search={<GlobalSearch />}
          footer={<Footer />}
          assistant={<ChatbotLauncher isMember={isActiveMember} />}
          consult={<ConsultFab />}
        >
          {children}
        </RouteAwareShell>
      </body>
    </html>
  );
}
