import type { Metadata } from "next";
import { QuestionFirstHome } from "@/components/discovery/question-first-home";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "BIZAITO | From AI to Business",
  description: "무엇을 도와드릴까요? AI를 실제 비즈니스 행동과 성장으로 연결하는 BIZAITO입니다.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "BIZAITO | From AI to Business",
    description: "AI를 실제 비즈니스 행동과 성장으로 연결합니다.",
    url: "/",
  },
};

async function Home() {
  const memberAccess = await getCurrentMemberAccess().catch(() => ({ status: "unauthenticated" as const }));
  const isAuthenticated = memberAccess.status !== "unauthenticated";

  if (isAuthenticated) redirect("/my");

  return <div className="min-w-0 flex-1 bg-white text-foreground"><QuestionFirstHome isAuthenticated={isAuthenticated} /></div>;
}

export default Home;
