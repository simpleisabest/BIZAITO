import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { commandCenterStatus, getCommandCenterActor } from "@/lib/command-center/guard";

import { CommandCenterLogin } from "./login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "커맨드 센터",
  description: "대표님 전용 운영 콘솔 · Google 계정 인증",
  robots: { index: false, follow: false, noarchive: true, nocache: true },
};

function safeNext(value: string | string[] | undefined, fallback: string): string {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//") || candidate.includes("\\")) return fallback;
  if (candidate.startsWith("/command-center")) return fallback;
  return candidate;
}

export default async function CommandCenterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const status = commandCenterStatus();
  const { next } = await searchParams;
  const target = safeNext(next, "/command");
  const actor = await getCommandCenterActor();
  if (actor) redirect(target);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "32px 16px",
        background: "radial-gradient(120% 90% at 50% 0%, #12203a 0%, #0a1120 55%, #060a12 100%)",
        color: "#e8eefc",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: 430,
          border: "1px solid rgba(148,163,184,.22)",
          borderRadius: 22,
          background: "rgba(11,18,32,.86)",
          boxShadow: "0 30px 80px rgba(2,6,16,.55)",
          padding: "34px 28px 26px",
        }}
      >
        <p style={{ margin: 0, fontSize: 11, letterSpacing: ".22em", color: "#7dd3fc", fontWeight: 700 }}>
          COMMAND CENTER
        </p>
        <h1 style={{ margin: "10px 0 6px", fontSize: 27, lineHeight: 1.25, letterSpacing: "-.02em" }}>커맨드 센터</h1>
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.65, color: "#93a3bd" }}>
          대표님 한 분만 들어오는 운영 콘솔입니다. Google 로그인 하나로만 열 수 있고, 다른 계정은 모두 차단됩니다.
        </p>

        <div style={{ marginTop: 22 }}>
          {!status.configured ? (
            <div
              role="alert"
              style={{
                border: "1px solid rgba(251,191,36,.35)",
                background: "rgba(251,191,36,.08)",
                borderRadius: 14,
                padding: "14px 16px",
                fontSize: 12.5,
                lineHeight: 1.7,
                color: "#fde68a",
              }}
            >
              <strong style={{ display: "block", marginBottom: 4 }}>잠금 상태 — 서버 인증 설정이 없습니다</strong>
              설정이 끝날 때까지 어떤 요청도 허용되지 않습니다(기본 닫힘).
              <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                <li>COMMAND_CENTER_GOOGLE_CLIENT_ID</li>
                <li>COMMAND_CENTER_SESSION_SECRET (32자 이상)</li>
                <li>필요 시 CF_ACCESS_TEAM_DOMAIN / CF_ACCESS_AUD</li>
              </ul>
            </div>
          ) : !status.loginConfigured ? (
            <div
              role="alert"
              style={{
                border: "1px solid rgba(125,211,252,.3)",
                background: "rgba(125,211,252,.07)",
                borderRadius: 14,
                padding: "14px 16px",
                fontSize: 12.5,
                lineHeight: 1.7,
                color: "#bae6fd",
              }}
            >
              Cloudflare Access 인증만 사용할 수 있습니다. 이 화면에서 Google 버튼을 쓰려면
              COMMAND_CENTER_GOOGLE_CLIENT_ID 와 COMMAND_CENTER_SESSION_SECRET 을 설정해 주세요.
            </div>
          ) : (
            <CommandCenterLogin
              clientId={status.loginConfigured ? (process.env.COMMAND_CENTER_GOOGLE_CLIENT_ID ?? "") : ""}
              nextPath={target}
            />
          )}
        </div>

        <dl
          style={{
            marginTop: 24,
            paddingTop: 16,
            borderTop: "1px solid rgba(148,163,184,.16)",
            display: "grid",
            gridTemplateColumns: "auto 1fr",
            gap: "6px 14px",
            fontSize: 11.5,
            color: "#7f8ea8",
          }}
        >
          <dt style={{ fontWeight: 700 }}>허용 계정</dt>
          <dd style={{ margin: 0, color: "#a9b8d0" }}>{status.allowedEmail}</dd>
          <dt style={{ fontWeight: 700 }}>인증 수단</dt>
          <dd style={{ margin: 0, color: "#a9b8d0" }}>Google 로그인 (단일 계정 화이트리스트)</dd>
          <dt style={{ fontWeight: 700 }}>차단 기록</dt>
          <dd style={{ margin: 0, color: "#a9b8d0" }}>비밀번호·임시코드·데모 로그인 없음</dd>
        </dl>
      </section>
    </main>
  );
}
