import Link from "next/link";

import type { Locale } from "@/lib/i18n/config";

/**
 * 번역 준비 중 안내 배너.
 *
 * 아직 번역문이 없는 언어의 홈·서브페이지 상단에 그 언어로 짧게 알린다.
 * (기존 8개 언어 라우트가 한국어 원문을 그대로 보여 주는 것을 숨기지 않는다)
 */
const notices: Record<Exclude<Locale, "ko">, { message: string; language: string }> = {
  en: { message: "Translation in progress — this page is currently shown in Korean.", language: "English" },
  ja: { message: "翻訳準備中です。現在は韓国語で表示されています。", language: "日本語" },
  "zh-CN": { message: "翻译准备中 — 当前页面暂时以韩语显示。", language: "中文" },
  es: { message: "Traducción en preparación: esta página se muestra por ahora en coreano.", language: "Español" },
  de: { message: "Übersetzung in Vorbereitung – diese Seite wird derzeit auf Koreanisch angezeigt.", language: "Deutsch" },
  fr: { message: "Traduction en préparation — cette page s’affiche pour l’instant en coréen.", language: "Français" },
  vi: { message: "Đang chuẩn bị bản dịch — trang này hiện được hiển thị bằng tiếng Hàn.", language: "Tiếng Việt" },
};

export function TranslationNotice({ locale }: { locale: Locale }) {
  if (locale === "ko") return null;
  const notice = notices[locale];
  if (!notice) return null;

  return (
    <div className="border-b border-[#f0e2d6] bg-[#fff7ef]" lang={locale} role="status">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-[12px] leading-5 sm:px-6 lg:px-8">
        <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10.5px] font-black tracking-[0.08em] text-[#b64b00]">
          {notice.language.toUpperCase()}
        </span>
        <p className="min-w-0 text-[#8a5a2b]">{notice.message}</p>
        <Link className="ml-auto shrink-0 font-bold text-[#c2410c] underline underline-offset-2" href="/" lang="ko">
          한국어
        </Link>
      </div>
    </div>
  );
}
