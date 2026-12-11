"use client";

import { useCallback, useState } from "react";

import { ShareQrDialog } from "@/components/share/qr-panel";
import { apply1218 } from "@/config/apply-1218";

/**
 * 12/18 사전 약정 페이지의 공유 장치.
 *
 * - 상단 바의 공유 버튼은 스크롤해도 화면 위에 고정된다(모바일에서 폼을 내려도 바로 공유).
 * - 공유 주소는 항상 이 페이지(`https://www.bizaito.com/apply-1218`)로 고정한다.
 *   하위 경로가 아니라 서비스 루트 주소를 공유하라는 2026-12-10 지시를 그대로 따른다.
 * - QR은 빌드 시 만들어 둔 정적 PNG라 외부 API 호출이 없다.
 */

async function copyPlainText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 권한이 없거나 http 환경이면 임시 입력창으로 복사한다(마크다운 기호 없는 순수 텍스트).
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "true");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
    return true;
  } catch {
    return false;
  }
}

export const SHARE_TEXT = `업종에 맞는 홈페이지를 3개월 동안 0원으로 써 보실 수 있습니다. 제작비·서버비 0원, 3개월 뒤 원치 않으시면 위약금 없이 종료됩니다. 12월 18일 모임 참석자 중 업종별 선착순 10명.\n${apply1218.url}`;

export function Apply1218ShareBar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="sticky top-0 z-40 border-b border-[#eef1f6] bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[760px] items-center gap-2 px-4 py-2.5">
          <span className="text-[13.5px] font-black tracking-tight text-[#101828]">BIZAITO</span>
          <span className="rounded-full bg-[#eef4ff] px-2 py-0.5 text-[11px] font-black tracking-tight text-[#1b56d6]">
            12.18 사전 약정
          </span>
          <button
            aria-haspopup="dialog"
            className="ml-auto flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#d5dce7] bg-white px-3 text-[13px] font-bold text-[#18243a] hover:bg-[#f7f9fd]"
            onClick={() => setOpen(true)}
            type="button"
          >
            <svg
              aria-hidden="true"
              fill="none"
              height="16"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.9"
              viewBox="0 0 24 24"
              width="16"
            >
              <path d="M8.1 10.9l7.8-4.2" />
              <path d="M8.1 13.1l7.8 4.2" />
              <circle cx="5.4" cy="12" fill="currentColor" r="2.7" stroke="none" />
              <circle cx="18.4" cy="5.6" fill="currentColor" r="2.7" stroke="none" />
              <circle cx="18.4" cy="18.4" fill="currentColor" r="2.7" stroke="none" />
            </svg>
            공유
          </button>
        </div>
      </div>
      <ShareQrDialog locale="ko" onClose={() => setOpen(false)} open={open} />
    </>
  );
}

export function Apply1218QrCard() {
  const [copied, setCopied] = useState(false);
  const copyLink = useCallback(async () => {
    if (!(await copyPlainText(apply1218.url))) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }, []);

  return (
    <div className="rounded-3xl border border-[#e3e8f2] bg-[#f7f9fd] p-5">
      <p className="text-[15px] font-black tracking-tight text-[#101828]">현장에서 바로 접수</p>
      <p className="mt-1 text-[12.5px] leading-5 text-[#5b6779]">
        휴대폰 카메라로 QR을 비추면 이 접수 페이지가 열립니다. 옆자리 사장님께도 그대로 보여
        주세요.
      </p>
      <div className="mt-3 flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={`${apply1218.url} QR 코드`}
          className="size-[104px] shrink-0 rounded-xl border border-[#e3e8f2] bg-white p-1.5"
          height={104}
          src="/brand/share/qr-apply-1218.png"
          width={104}
        />
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-bold tracking-[0.04em] text-[#8290a8]">접수 주소</p>
          <p className="mt-0.5 break-all text-[12.5px] font-bold leading-5 text-[#123a8c]">
            {apply1218.url}
          </p>
        </div>
      </div>
      <button
        className="mt-3 flex min-h-[46px] w-full items-center justify-center rounded-xl border border-[#d5dce7] bg-white text-[13.5px] font-bold text-[#123a8c] hover:bg-[#f4f7ff]"
        onClick={copyLink}
        type="button"
      >
        {copied ? "주소를 복사했습니다 ✓" : "접수 페이지 주소 복사"}
      </button>
    </div>
  );
}
