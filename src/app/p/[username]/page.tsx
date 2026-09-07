import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const BRAND_DESCRIPTION = "AI와 비즈니스 도구, 전문가와 기회를 연결하는 BIZAITO 회원 프로필입니다.";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const supabase = await createClient();
  const data = await findPublicProfile(supabase, username);
  if (!data) return { title: "BIZAITO 프로필" };
  const name = data.display_name || data.username || "회원";
  return { title: `${name} | BIZAITO`, description: data.bio || BRAND_DESCRIPTION, openGraph: { title: `${name} | BIZAITO`, description: data.bio || BRAND_DESCRIPTION, url: `https://www.bizaito.com/p/${data.username}`, type: "profile" }, twitter: { card: "summary", title: `${name} | BIZAITO`, description: data.bio || BRAND_DESCRIPTION } };
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const supabase = await createClient();
  const profile = await findPublicProfile(supabase, username);
  if (!profile) notFound();
  return <main className="mx-auto max-w-2xl px-5 py-12"><div className="rounded-3xl border border-border bg-white p-7 shadow-sm"><p className="text-sm font-bold text-primary">BIZAITO · 공식 프로필</p><h1 className="mt-4 text-3xl font-bold">{profile.display_name || profile.username}</h1>{profile.bio && <p className="mt-3 whitespace-pre-wrap text-text-secondary">{profile.bio}</p>}<div className="mt-8 rounded-2xl bg-surface-subtle p-5"><p className="font-bold">BIZAITO</p><p className="mt-2 text-sm text-text-secondary">{BRAND_DESCRIPTION}</p><a href="https://www.bizaito.com" className="mt-4 inline-block font-bold text-primary">BIZAITO 더 알아보기 →</a></div><p className="mt-6 text-xs text-text-secondary">이 프로필은 BIZAITO 공식 도메인에서 제공됩니다.</p></div></main>;
}

async function findPublicProfile(supabase: Awaited<ReturnType<typeof createClient>>, slug: string) {
  const { data: byUsername } = await supabase.from("profiles").select("display_name, username, bio").eq("username", slug.toLowerCase()).eq("account_status", "active").maybeSingle();
  if (byUsername) return byUsername;
  const { data: byReferral } = await supabase.rpc("get_public_profile_by_referral", { code_value: slug });
  return byReferral?.[0] ?? null;
}
