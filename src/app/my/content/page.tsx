import { ContentWorkspace } from "@/components/my/content-workspace";
import { requireMemberSession } from "@/lib/member/member-center";

export default async function ContentPage() { await requireMemberSession("/my/content"); return <ContentWorkspace providerConfigured={Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL)} />; }
