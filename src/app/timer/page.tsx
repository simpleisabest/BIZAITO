import type { Metadata } from "next";

import { InstructorTimer } from "@/components/timer/instructor-timer";
import { TIMER_FAQ, TIMER_HOWTO } from "@/components/timer/timer-content";
import "@/components/timer/instructor-timer.css";

/**
 * `/timer` — 무설치 강의 타이머 (2027-01-01 대표님 확정 #265833 · #265842 · #265861).
 *
 *  · 정적 도구 화면 — 서버 호출 없이 브라우저 안에서만 시간을 센다(서버비 $0 · 오프라인 단독 구동).
 *  · 라이트 순백 #FFFFFF · 다크 소프트 슬레이트 #1E2433 · 헤더/푸터/돌피니 오브는 사이트 공통 껍데기 그대로.
 */

const SITE_URL = "https://www.bizaito.com";
const PAGE_URL = `${SITE_URL}/timer`;

const PAGE_TITLE = "강의 타이머 — 무설치 발표 타이머";
const PAGE_DESCRIPTION =
  "강의·휴식·Q&A·스피치 시간을 초대형 숫자와 원형 진행 링으로 보여 주는 강의 타이머. 설치 없이 브라우저에서 바로 켜고, 인터넷이 끊겨도 멈추지 않습니다.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: ["강의 타이머", "발표 타이머", "스피치 타이머", "무설치 타이머", "전체 화면 타이머", "Q&A 타이머"],
  alternates: { canonical: "/timer" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: PAGE_URL,
    siteName: "BIZAITO",
    title: `${PAGE_TITLE} | BIZAITO`,
    description: PAGE_DESCRIPTION,
    images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO 강의 타이머" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} | BIZAITO`,
    description: PAGE_DESCRIPTION,
    images: ["/brand/og-bizaito.png"],
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "강의 타이머",
    url: PAGE_URL,
    description: PAGE_DESCRIPTION,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "모든 웹 브라우저",
    inLanguage: "ko-KR",
    browserRequirements: "자바스크립트가 켜진 최신 웹 브라우저",
    publisher: {
      "@type": "Organization",
      name: "비자이토(BIZAITO)",
      url: SITE_URL,
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: TIMER_HOWTO.name,
    description: TIMER_HOWTO.description,
    totalTime: "PT1M",
    step: TIMER_HOWTO.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
      url: `${PAGE_URL}#itm-guide-title`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: TIMER_FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "강의 타이머", item: PAGE_URL },
    ],
  },
];

export default function TimerPage() {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c") }}
        type="application/ld+json"
      />
      <InstructorTimer brand="bizaito" />
    </>
  );
}
