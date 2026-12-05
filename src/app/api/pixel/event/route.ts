import { handlePixelEventRequest } from "@/lib/pixel/server";

import { pixelResponse } from "../pixel-response";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  return pixelResponse(await handlePixelEventRequest(request));
}

export async function POST(request: Request) {
  return pixelResponse(await handlePixelEventRequest(request));
}
