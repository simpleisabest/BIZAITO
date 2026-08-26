import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";

import { Footer, Header } from "@/components/layout";
import { ChatbotLauncher } from "@/components/chat/chatbot-launcher";
import { GlobalSearch } from "@/components/search/global-search";
import { isActiveMember } from "@/lib/auth/member-status";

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
  const member = await isActiveMember();

  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Header
          actions={member ? (
            <Link
              className="interactive-button inline-flex min-h-10 items-center justify-center rounded-lg border border-primary bg-primary px-2 py-2 text-xs font-semibold text-white hover:border-primary-hover hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:px-4 sm:text-sm"
              href="/my"
            >
              MY BIZAITO
            </Link>
          ) : undefined}
        />
        <GlobalSearch />
        <main className="flex min-w-0 w-full flex-1 flex-col">{children}</main>
        <Footer />
        <ChatbotLauncher isMember={member} />
      </body>
    </html>
  );
}
