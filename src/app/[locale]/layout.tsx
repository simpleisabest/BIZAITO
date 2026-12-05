import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import { TranslationNotice } from "@/components/layout/translation-notice";
import { normalizeLocale } from "@/lib/i18n/config";

/**
 * 언어별 라우트(/ja, /en …) 공통 레이아웃.
 * 번역이 아직 없는 페이지에는 해당 언어로 '번역 준비 중' 배너를 먼저 보여 준다.
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  if (!locale) notFound();

  return (
    <div lang={locale}>
      <TranslationNotice locale={locale} />
      {children}
    </div>
  );
}
