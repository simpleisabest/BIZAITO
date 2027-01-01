import type { ReactNode } from "react";

import { ChongmunimFooter } from "@/components/chongmunim/footer";
import { ChongmunimHeader } from "@/components/chongmunim/header";

import "@/components/chongmunim/chongmunim.css";

/**
 * 「최고예요 총무님」(bizaito.com/chongmunim/) 껍데기.
 *  · 이 경로에서는 BIZAITO 공통 머리말·배너·푸터를 쓰지 않는다(route-aware-shell 이 걸러 낸다).
 *  · 머리말 표준: [로고 최고예요 총무님] · [언어] · [공유], 꼬리말 🌙/☀️ 밝기 전환.
 *  · 기존 BIZAITO 화면과 돌피니 오브(루트 레이아웃 스크립트)는 그대로 살아 있다.
 */
export default function ChongmunimLayout({ children }: { children: ReactNode }) {
  return (
    <div className="cm-page">
      <ChongmunimHeader />
      <main className="cm-main" id="cm-main">
        {children}
      </main>
      <ChongmunimFooter />
    </div>
  );
}
