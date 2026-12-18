"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { shareTextFor } from "@/lib/i18n/share-copy";

/**
 * 공유 창 — 2026-12-15 대표님 지시(#90870)로 네이티브 공유 우선 + 소셜 탭 방식으로 개편.
 *
 * - 스마트폰(navigator.share 지원)은 `ShareButton`이 시스템 공유창을 바로 띄운다(이 창을 거치지 않는다).
 * - 이 창은 PC·미지원 브라우저에서만 뜬다:
 *   주소 + 원터치 `링크 복사` → 카카오톡·X·페이스북·네이버·밴드·텔레그램 바로 공유.
 * - QR은 스마트폰 공유에 필요 없으므로 **데스크톱에서만, 접힌 토글**(`QR 코드 보기`)로 작게 둔다.
 * - 공유 주소는 서비스 루트 기준(대표님 확정: 항상 하위 경로가 아니라 서비스 메인).
 * - 복사 문구는 마크다운 기호 없는 순수 텍스트(한 문장 + 주소).
 */
export function resolveShareTarget(): { url: string; qrSrc: string; path: string } {
  const origin = typeof window === "undefined" ? "https://www.bizaito.com" : window.location.origin;
  const pathname = typeof window === "undefined" ? "/" : window.location.pathname;
  // 2026-12-10 대표님 확정: seo.bizaito.com 은 무료 진단 도구의 독립 주소다.
  // 그 주소에서는 화면이 몇 층에 있든 항상 https://seo.bizaito.com (루트)을 공유한다.
  const host = typeof window === "undefined" ? "" : window.location.hostname.toLowerCase();
  if (host === "seo.bizaito.com") {
    // 2026-12-15 대표님 지시(#91708): 이 주소의 공유 문구는 진단기 본래 문구여야 한다.
    // path 를 "/" 로 두면 shareMessage 가 비자이토 기본(영업) 문구로 떨어져, 진단기를 공유한
    // 사람에게 세일즈맨365 소개가 나갔다. path 를 진단기 표식으로 넘겨 문구를 분리한다.
    return { path: "/seo-audit", url: "https://seo.bizaito.com", qrSrc: "/brand/share/qr-seo-bizaito.png" };
  }
  const isSalesman = pathname === "/salesman365" || pathname.startsWith("/salesman365/");
  // 무료 진단(/seo-audit)은 그 도구 자체를 공유해야 의미가 있다.
  const isSeoAudit = pathname === "/seo-audit" || pathname.startsWith("/seo-audit/");
  // 비밀 프롬프트 뱅크(/bank)는 그 페이지 자체를 공유한다.
  const isBank = pathname === "/bank" || pathname.startsWith("/bank/");
  // 기업·프랜차이즈 상담(/enterprise)은 그 제안 페이지 자체를 공유해야 의미가 있다.
  const isEnterprise = pathname === "/enterprise" || pathname.startsWith("/enterprise/");
  // 12/18 사전 약정 접수(/apply-1218)는 그 접수 화면 자체를 공유해야 의미가 있다.
  // 2026-12-12: 모임 현장에서 링크를 돌려야 하므로 QR도 이 주소 전용 PNG를 쓴다.
  const isApply1218 = pathname === "/apply-1218" || pathname.startsWith("/apply-1218/");
  if (isApply1218) {
    return {
      path: "/apply-1218",
      url: "https://www.bizaito.com/apply-1218",
      qrSrc: "/brand/share/qr-apply-1218.png",
    };
  }
  if (isEnterprise) {
    return {
      path: "/enterprise",
      url: `${origin}/enterprise`,
      qrSrc: "/brand/share/qr-enterprise.png",
    };
  }
  if (isBank) {
    return { path: "/bank", url: `${origin}/bank`, qrSrc: "/brand/share/qr-bank.png" };
  }
  if (isSeoAudit) {
    return { path: "/seo-audit", url: `${origin}/seo-audit`, qrSrc: "/brand/share/qr-seo-audit.png" };
  }
  // 2026-12-14: 100% 자동수익 랜딩(/autorevenue)은 그 신청 페이지 자체를 공유해야 의미가 있다.
  // 블로그 글 하단 배너로도 쓰므로, 받은 사람이 바로 신청 화면으로 오게 한다.
  const isAutorevenue = pathname === "/autorevenue" || pathname.startsWith("/autorevenue/");
  if (isAutorevenue) {
    return {
      path: "/autorevenue",
      url: `${origin}/autorevenue`,
      qrSrc: "/brand/share/qr-autorevenue.png",
    };
  }
  return {
    path: isSalesman ? "/salesman365" : "/",
    url: `${origin}${isSalesman ? "/salesman365" : "/"}`,
    qrSrc: isSalesman ? "/brand/share/qr-salesman365.png" : "/brand/share/qr-bizaito.png",
  };
}

/** 공유 문구 — 주소는 빼고 한 문장만. (주소는 네이티브 공유의 url·소셜 링크가 따로 넘긴다) */
export function shareMessage(target: { path: string }, lang: string): string {
  if (target.path === "/seo-audit") {
    return "우리 홈페이지가 구글·네이버·AI 검색에 왜 안 뜨는지, 주소만 넣으면 무료로 5초 만에 점수와 진단표를 보여 줍니다.";
  }
  if (target.path === "/enterprise") {
    return "본사 1곳과 지점 100곳을 검색에 세우는 B2B AI 영업 패키지입니다. 지점 전용 페이지·자동 블로그·전 세계 언어·상담 DB까지 한 번에.";
  }
  if (target.path === "/apply-1218") {
    return "업종에 맞는 홈페이지를 3개월 동안 0원으로 써 보실 수 있습니다. 제작비·서버비 0원, 3개월 뒤 원치 않으시면 위약금 없이 종료됩니다. 12월 18일 모임 참석자 중 업종별 선착순 10명.";
  }
  if (target.path === "/autorevenue") {
    return "직원 없이 24시간 365일 돌아가는 수익형 블로그입니다. 매일 새 글이 쌓여 1년에 7,000편 이상이 검색 자산이 됩니다.";
  }
  if (target.path.startsWith("/store")) {
    return "1인 사업자에게 필요한 전자책·세팅·AI 도구를 모았습니다. 무료는 바로 써 보고, 유료는 결제하면 바로 받습니다.";
  }
  return shareTextFor(lang || "ko");
}

type SocialTarget = {
  id: string;
  label: string;
  glyph: string;
  tone: string;
  href?: string;
};

/** 소셜 바로 공유 — 앱 키가 필요 없는 공식 공유 주소만 쓴다. */
function socialTargets(url: string, message: string): SocialTarget[] {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(message);
  return [
    // 카카오톡은 앱 키(JavaScript 키)가 있어야 SDK 공유가 열린다. 키 없이 되는 척하지 않고,
    // 문구를 복사해 카카오톡에 붙여넣는 길을 안내한다(아래 clickSocial).
    { id: "kakao", label: "카카오톡", glyph: "💬", tone: "bg-[#FEE500] text-[#3c1e1e]" },
    { id: "x", label: "X", glyph: "𝕏", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}`, tone: "bg-[#0f1419] text-white" },
    {
      id: "facebook",
      label: "페이스북",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      glyph: "f",
      tone: "bg-[#1877F2] text-white",
    },
    {
      id: "naver",
      label: "네이버",
      href: `https://blog.naver.com/openapi/share?url=${u}&title=${t}`,
      glyph: "N",
      tone: "bg-[#03C75A] text-white",
    },
    {
      id: "band",
      label: "밴드",
      href: `https://band.us/plugin/share?url=${u}&body=${t}`,
      glyph: "B",
      tone: "bg-[#00C73C] text-white",
    },
    {
      id: "telegram",
      label: "텔레그램",
      href: `https://t.me/share/url?url=${u}&text=${t}`,
      glyph: "✈",
      tone: "bg-[#229ED9] text-white",
    },
  ];
}

function legacyCopy(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(area);
  }
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    legacyCopy(text);
  }
}

export function ShareQrDialog(props: {
  open: boolean;
  onClose: () => void;
  locale?: string;
  /** `QR 코드로 열기` 버튼에서 열 때는 접힌 QR을 펼쳐서 연다. */
  qrOpen?: boolean;
}) {
  // 닫혀 있으면 아무 것도 그리지 않고, 열릴 때마다 새로 붙여 상태(복사 표시·QR 접힘)를 초기화한다.
  if (!props.open) return null;
  return <ShareDialogBody {...props} />;
}

function ShareDialogBody({
  onClose,
  locale = "ko",
  qrOpen: qrOpenOnStart = false,
}: {
  onClose: () => void;
  locale?: string;
  qrOpen?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [kakaoHint, setKakaoHint] = useState(false);
  const [qrOpen, setQrOpen] = useState(qrOpenOnStart);
  // 상단바처럼 backdrop-filter 가 있는 요소 안에서 그리면 position:fixed 가 그 요소 기준이 되어
  // 창이 화면 밖으로 밀린다(2026-12-14 /autorevenue 에서 확인). body 로 옮겨 화면 기준으로 띄운다.
  // 이 창은 버튼을 눌러 열 때만 그려지므로(SSR에서는 open=false) 곧바로 portal을 써도 안전하다.
  // 창이 열릴 때마다(렌더 시점) 현재 주소 기준으로 계산한다.
  // SSR에서는 닫혀 있어 아예 그려지지 않으므로 값이 어긋나지 않는다.
  const target = resolveShareTarget();
  const lang = (typeof document !== "undefined" ? document.documentElement.lang : "") || locale;
  const message = shareMessage(target, lang);
  const socials = useMemo(() => socialTargets(target.url, message), [target.url, message]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const copy = useCallback(async () => {
    await writeClipboard(`${message}\n${target.url}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, [message, target.url]);

  const clickSocial = useCallback(
    async (social: SocialTarget) => {
      if (social.href) return;
      // 카카오톡(앱 키 없이 SDK를 부르지 않는다): 문구를 복사해 두고 붙여넣기만 하게 한다.
      await writeClipboard(`${message}\n${target.url}`);
      setKakaoHint(true);
      window.setTimeout(() => setKakaoHint(false), 4000);
    },
    [message, target.url],
  );

  const dialog = (
    <div className="fixed inset-0 z-[95] flex items-end justify-center sm:items-center">
      <button
        aria-label="공유 창 닫기"
        className="absolute inset-0 cursor-default bg-black/50"
        onClick={onClose}
        type="button"
      />
      <div
        aria-labelledby="share-qr-title"
        aria-modal="true"
        className="share-sheet relative w-full max-w-[420px] rounded-t-[24px] bg-white px-5 pb-6 pt-5 shadow-2xl sm:rounded-[24px]"
        role="dialog"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[17px] font-black tracking-tight text-[#18243a]" id="share-qr-title">
            공유하기
          </h2>
          <button
            aria-label="닫기"
            className="grid size-9 place-items-center rounded-full text-[#697386] hover:bg-[#f1f5f9]"
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              ✕
            </span>
          </button>
        </div>

        {/* 위: 주소 + 원터치 복사 */}
        <div className="mt-4 flex items-stretch gap-2">
          <p className="flex min-h-[52px] min-w-0 flex-1 items-center rounded-2xl border border-[#e6eaf0] bg-[#fbfcfe] px-3.5 text-[13px] font-bold text-[#123a8c]">
            <span className="truncate">{target.url}</span>
          </p>
          <button
            className={`shrink-0 rounded-2xl px-4 text-[14px] font-black text-white transition ${
              copied ? "bg-[#15803d]" : "bg-[#18243a] hover:bg-black"
            }`}
            onClick={copy}
            type="button"
          >
            {copied ? "복사됨 ✓" : "링크 복사"}
          </button>
        </div>

        {/* 가운데: 소셜 바로 공유 */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {socials.map((social) =>
            social.href ? (
              <a
                className="flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#e6eaf0] bg-white px-2 py-2.5 transition hover:border-[#c9d4e4] hover:bg-[#f7f9fc]"
                href={social.href}
                key={social.id}
                onClick={onClose}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span
                  aria-hidden="true"
                  className={`grid size-9 place-items-center rounded-full text-[15px] font-black ${social.tone}`}
                >
                  {social.glyph}
                </span>
                <span className="text-[12px] font-bold text-[#33415c]">{social.label}</span>
              </a>
            ) : (
              <button
                className="flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#e6eaf0] bg-white px-2 py-2.5 transition hover:border-[#c9d4e4] hover:bg-[#f7f9fc]"
                key={social.id}
                onClick={() => void clickSocial(social)}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className={`grid size-9 place-items-center rounded-full text-[15px] font-black ${social.tone}`}
                >
                  {social.glyph}
                </span>
                <span className="text-[12px] font-bold text-[#33415c]">{social.label}</span>
              </button>
            ),
          )}
        </div>

        <p aria-live="polite" className="mt-2 min-h-[18px] text-center text-[11.5px] leading-5 text-[#8290a8]">
          {kakaoHint ? "복사했습니다. 카카오톡 채팅창에 붙여넣으면 됩니다." : "누르면 바로 공유 창이 열립니다."}
        </p>

        {/* 아래: QR — 데스크톱에서만, 접힌 채로 */}
        <details
          className="mt-1 hidden sm:block"
          onToggle={(event) => setQrOpen((event.currentTarget as HTMLDetailsElement).open)}
          open={qrOpen}
        >
          <summary className="cursor-pointer list-none text-center text-[11.5px] font-semibold text-[#8290a8] underline underline-offset-2">
            QR 코드 보기
          </summary>
          <div className="mt-2 flex items-center justify-center gap-3 rounded-2xl border border-[#e6eaf0] bg-[#fbfcfe] px-3 py-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={`${target.url} QR 코드`} className="size-[104px]" height={104} src={target.qrSrc} width={104} />
            <div className="min-w-0">
              <p className="text-[11.5px] font-bold leading-5 text-[#5b6779]">
                휴대폰으로 넘길 때만 쓰세요.
              </p>
              <a
                className="mt-1 inline-flex text-[11.5px] font-black text-[#123a8c] underline underline-offset-2"
                download={`bizaito-qr-${target.path === "/" ? "main" : target.path.replaceAll("/", "")}.png`}
                href={target.qrSrc}
              >
                QR 저장
              </a>
            </div>
          </div>
        </details>
      </div>
    </div>
  );

  return createPortal(dialog, document.body);
}

/** 퍼널 결과·신청 완료 화면에서 쓰는 ‘QR로 열기’ 버튼. */
export function ShareQrTrigger({
  className = "",
  label = "QR 코드로 휴대폰에서 열기",
}: {
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className={
          className ||
          "flex min-h-[60px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#d5dce7] bg-white px-5 py-3.5 text-[15.5px] font-bold text-[#123a8c] hover:bg-[#f4f7ff]"
        }
        onClick={() => setOpen(true)}
        type="button"
      >
        <span aria-hidden="true">▦</span>
        {label}
      </button>
      <ShareQrDialog onClose={() => setOpen(false)} open={open} qrOpen />
    </>
  );
}
