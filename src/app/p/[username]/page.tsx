import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { company } from "@/config/company";
import { decodePreview, type EbookPreviewPayload } from "@/lib/studio/ebook";
import { createClient } from "@/lib/supabase/server";

const BRAND_DESCRIPTION = "AI와 비즈니스 도구, 전문가와 기회를 연결하는 BIZAITO 회원 프로필입니다.";

type PageProps = {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ preview?: string | string[] }>;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const preview = decodePreview(firstValue((await searchParams).preview));
  const data = await safeFindPublicProfile(username);

  if (!data && preview) {
    return {
      title: `${preview.t} (미리보기)`,
      description: preview.s || `${preview.a}의 전자책 미리보기입니다.`,
      robots: { index: false, follow: false },
    };
  }

  if (!data) return { title: "BIZAITO 프로필" };
  const name = data.display_name || data.username || "회원";
  return {
    title: `${name} | BIZAITO`,
    description: data.bio || BRAND_DESCRIPTION,
    openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }], 
      title: `${name} | BIZAITO`,
      description: data.bio || BRAND_DESCRIPTION,
      url: `https://www.bizaito.com/p/${data.username}`,
      type: "profile",
    },
    twitter: { card: "summary", title: `${name} | BIZAITO`, description: data.bio || BRAND_DESCRIPTION },
  };
}

export default async function PublicProfilePage({ params, searchParams }: PageProps) {
  const { username } = await params;
  const preview = decodePreview(firstValue((await searchParams).preview));
  const profile = await safeFindPublicProfile(username);

  if (!profile) {
    if (preview) return <EbookPreviewPage preview={preview} slug={username} />;
    notFound();
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-12">
      <div className="rounded-3xl border border-border bg-white p-7 shadow-sm">
        <p className="text-sm font-bold text-primary">BIZAITO · 공식 프로필</p>
        <h1 className="mt-4 text-3xl font-bold">{profile.display_name || profile.username}</h1>
        {profile.bio && <p className="mt-3 whitespace-pre-wrap text-text-secondary">{profile.bio}</p>}
        <div className="mt-8 rounded-2xl bg-surface-subtle p-5">
          <p className="font-bold">BIZAITO</p>
          <p className="mt-2 text-sm text-text-secondary">{BRAND_DESCRIPTION}</p>
          <a className="mt-4 inline-block font-bold text-primary" href="https://bizaito.com">
            BIZAITO 더 알아보기 →
          </a>
        </div>
        <p className="mt-6 text-xs text-text-secondary">이 프로필은 BIZAITO 공식 도메인에서 제공됩니다.</p>
      </div>
    </main>
  );
}

function EbookPreviewPage({ preview, slug }: { preview: EbookPreviewPayload; slug: string }) {
  return (
    <main className="min-w-0 bg-[linear-gradient(180deg,#eef2ff_0%,#ffffff_28%)] pb-16">
      <div className="mx-auto w-full max-w-3xl px-5 pt-6">
        <div className="rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-xs font-semibold leading-5 text-warning">
          미리보기입니다. 이 페이지는 아직 공개되지 않았고, 검색에도 노출되지 않습니다. 공개 주소는{" "}
          <code className="rounded bg-white/70 px-1">bizaito.com/p/{slug}</code> 로 열릴 예정입니다.
        </div>

        <article className="mt-5 overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
          <div className="bg-[linear-gradient(150deg,#123a8c_0%,#315dff_45%,#7a42e8_78%,#ff7a18_115%)] px-7 py-10 text-white sm:px-10 sm:py-14">
            <p className="text-[10px] font-black tracking-[0.26em] text-white/70">
              {preview.k.toUpperCase().slice(0, 30) || "BIZAITO EBOOK"}
            </p>
            <h1 className="mt-6 text-3xl font-black leading-tight sm:text-4xl">{preview.t}</h1>
            {preview.s ? (
              <p className="mt-3 max-w-xl text-sm font-semibold leading-6 text-white/85">{preview.s}</p>
            ) : null}
            <p className="mt-8 text-sm font-bold">{preview.a}</p>
          </div>

          <div className="px-6 py-7 sm:px-9">
            {preview.p ? (
              <p className="rounded-xl bg-surface-subtle px-4 py-3 text-sm font-semibold leading-6 text-foreground">
                “{preview.p}”
              </p>
            ) : null}

            <h2 className="mt-7 text-lg font-bold text-foreground">목차</h2>
            <ol className="mt-3 space-y-1.5">
              {preview.c.map((chapter) => (
                <li className="flex gap-3 border-b border-border pb-1.5 text-sm" key={chapter.n}>
                  <span className="w-5 shrink-0 font-black text-primary">{chapter.n}</span>
                  <span className="text-text-secondary">{chapter.t}</span>
                </li>
              ))}
            </ol>

            {preview.x ? (
              <>
                <h2 className="mt-7 text-lg font-bold text-foreground">본문 미리보기</h2>
                <p className="mt-2 text-sm leading-7 text-text-secondary">{preview.x}…</p>
              </>
            ) : null}

            <div className="mt-8 flex flex-col gap-2 rounded-2xl border border-border bg-surface-subtle p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold text-foreground">구매·다운로드</p>
                <p className="mt-1 text-xs leading-5 text-text-muted">
                  출판이 완료되면 이 페이지에서 바로 구매할 수 있습니다. 결제 기능은 준비 중입니다.
                </p>
              </div>
              <Link
                className="interactive-button inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
                href="/studio/ebook"
              >
                내 전자책 만들기
              </Link>
            </div>
          </div>
        </article>

        <p className="mt-6 text-center text-xs leading-5 text-text-muted">
          {company.legalName} · {company.representative} · {company.email}
        </p>
      </div>
    </main>
  );
}

async function safeFindPublicProfile(slug: string) {
  try {
    const supabase = await createClient();
    return await findPublicProfile(supabase, slug);
  } catch {
    return null;
  }
}

async function findPublicProfile(
  supabase: Awaited<ReturnType<typeof createClient>>,
  slug: string,
) {
  const { data: byUsername } = await supabase
    .from("profiles")
    .select("display_name, username, bio")
    .eq("username", slug.toLowerCase())
    .eq("account_status", "active")
    .maybeSingle();
  if (byUsername) return byUsername;
  const { data: byReferral } = await supabase.rpc("get_public_profile_by_referral", {
    code_value: slug,
  });
  return byReferral?.[0] ?? null;
}
