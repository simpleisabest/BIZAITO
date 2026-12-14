import "server-only";

import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

import { checkAccessKey, findSessionMember, type BankKeyRecord, type BankMember } from "./store";

/**
 * 비밀 프롬프트 뱅크 쿠키.
 *
 * - bank_member: 회원 로그인 세션 토큰(D1 세션과 대조). 30일.
 * - bank_vault: 자료실 입장 코드. 코드 자체를 담되 httpOnly라 스크립트에서 읽히지 않는다.
 * - 둘 다 sameSite=lax, path=/ 이고 HTTPS에서만 secure.
 */
export const MEMBER_COOKIE = "bank_member";
export const VAULT_COOKIE = "bank_vault";

const MEMBER_MAX_AGE = 30 * 24 * 60 * 60;
const VAULT_MAX_AGE = 60 * 24 * 60 * 60;

/** HTTPS 요청에서만 secure 쿠키를 쓴다(로컬 http 프리뷰 QA를 막지 않기 위해). */
export function isSecureRequest(request: Request): boolean {
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function setMemberCookie(response: NextResponse, token: string, secure: boolean): void {
  response.cookies.set(MEMBER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: MEMBER_MAX_AGE,
  });
}

export function clearMemberCookie(response: NextResponse, secure: boolean): void {
  response.cookies.set(MEMBER_COOKIE, "", { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: 0 });
}

export function setVaultCookie(response: NextResponse, code: string, secure: boolean): void {
  response.cookies.set(VAULT_COOKIE, code, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/bank",
    maxAge: VAULT_MAX_AGE,
  });
}

export function clearVaultCookie(response: NextResponse, secure: boolean): void {
  response.cookies.set(VAULT_COOKIE, "", { httpOnly: true, sameSite: "lax", secure, path: "/bank", maxAge: 0 });
}

/** 서버 컴포넌트에서 현재 로그인 회원. */
export async function getCurrentBankMember(): Promise<BankMember | null> {
  const store = await cookies();
  const token = store.get(MEMBER_COOKIE)?.value;
  if (!token) return null;
  return findSessionMember(token);
}

/** 서버 컴포넌트에서 자료실 입장 코드 검증. */
export async function getVaultAccess(): Promise<BankKeyRecord | null> {
  const store = await cookies();
  const code = store.get(VAULT_COOKIE)?.value;
  if (!code) return null;
  const result = await checkAccessKey(code);
  return result.ok ? result.key : null;
}
