import { NextResponse } from "next/server";

export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const normalized = code.toUpperCase();
  const destination = new URL("/signup", request.url);
  if (!/^BIZ-[A-Z0-9]{8}$/.test(normalized)) return NextResponse.redirect(destination);
  const response = NextResponse.redirect(destination);
  response.cookies.set("bizaito_referral", normalized, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60*60*24*30, path: "/" });
  return response;
}
