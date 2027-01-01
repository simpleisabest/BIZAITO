import Link from "next/link";

import { ThemeToggle } from "@/components/layout/theme-toggle";

import { CM_DISCLAIMER } from "./content";

/**
 * 「최고예요 총무님」 꼬리말 — 약관·안내 링크, 면책 고지 1줄, 🌙/☀️ 밝기 전환.
 * 밝기 전환은 BIZAITO 공통 토글 그대로 쓴다(고른 값은 사이트 전체와 함께 기억된다).
 */
export function ChongmunimFooter() {
  return (
    <footer className="cm-footer">
      <div className="cm-footer__inner">
        <div className="cm-footer__brand">
          <strong>최고예요 총무님</strong>
          <span>Powered by BIZAITO</span>
        </div>
        <nav aria-label="최고예요 총무님 안내 링크" className="cm-footer__links">
          <Link href="/chongmunim">체험 대시보드</Link>
          <Link href="/chongmunim/series">5종 비교</Link>
          <Link href="/chongmunim/pricing">요금 안내</Link>
          <Link href="/terms">이용약관</Link>
          <Link href="/privacy">개인정보 처리방침</Link>
        </nav>
        <p className="cm-footer__disclaimer">{CM_DISCLAIMER}</p>
        <div className="cm-footer__bottom">
          <div className="cm-footer__meta">
            <span>© 2027 비자이토(BIZAITO)</span>
            <span>Support: support@bizaito.com</span>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
