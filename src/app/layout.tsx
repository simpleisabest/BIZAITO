import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { Footer, Header } from "@/components/layout";
import { RouteAwareShell } from "@/components/layout/route-aware-shell";
import { ChatbotLauncher } from "@/components/chat/chatbot-launcher";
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
  title: {
    default: "BIZAITO | AI를 비즈니스로",
    template: "%s | BIZAITO",
  },
  description:
    "AI 전문가, AI 도구, 뉴스, 교육과 프로젝트를 연결하는 AI 비즈니스 플랫폼 BIZAITO",
  applicationName: "BIZAITO",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const memberAccess = await getCurrentMemberAccess().catch(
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
        >
          {children}
        </RouteAwareShell>
      </body>
    </html>
  );
}
