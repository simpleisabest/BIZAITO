/**
 * 강의 타이머 (/timer/) 글 내용 — 화면(컴포넌트)과 구조화 데이터(JSON-LD)가 같은 문장을 쓰도록 한 곳에 모은다.
 *  · 질문형 제목 + 40자 이상 직답(공백 제외) → AEO 통과 기준.
 *  · 단계(HowTo) · 비교표(table) · 안쪽 링크(이어 보기)를 함께 둔다.
 */

export type TimerFaq = { q: string; a: string };

export const TIMER_FAQ: readonly TimerFaq[] = [
  {
    q: "설치해야 하나요?",
    a: "아니요. 주소만 열면 설치 없이 브라우저 안에서 바로 시작됩니다. 앱 설치나 회원가입, 로그인도 필요하지 않습니다.",
  },
  {
    q: "인터넷이 끊겨도 괜찮을까요?",
    a: "괜찮습니다. 한 번 열어 둔 화면은 인터넷 연결이 끊겨도 그대로 동작합니다. 시간은 이 기기 안에서만 세기 때문입니다.",
  },
  {
    q: "강당 뒷줄까지 보이나요?",
    a: "네. 숫자와 안내문을 크게 띄우는 전체 화면을 제공합니다. 화면 켜짐 유지가 켜지면 강의 중에도 화면이 꺼지지 않습니다.",
  },
] as const;

export const TIMER_HOWTO = {
  name: "강의 타이머 사용법",
  description: "설치 없이 브라우저에서 강의 타이머를 켜고 강당 스크린에 띄우는 세 단계.",
  steps: [
    {
      name: "시간을 고릅니다",
      text: "강의 50분, 휴식 10분, Q&A 15분, 스피치 3분 중 하나를 누르거나 분·초를 직접 넣습니다.",
    },
    {
      name: "시작을 누릅니다",
      text: "남은 시간이 5분이 되면 앰버, 1분이 되면 로즈로 바뀝니다. 00:00에는 차임과 진동이 울립니다.",
    },
    {
      name: "화면 가득 띄웁니다",
      text: "전체 화면을 켜면 강당 스크린에 그대로 나옵니다. 진행 중에는 화면이 꺼지지 않도록 붙잡아 둡니다.",
    },
  ],
} as const;

export const TIMER_TABLE = {
  title: "상황별 추천 시간",
  columns: ["상황", "추천 시간", "이럴 때"],
  rows: [
    ["강의", "50분", "한 차시 수업을 처음부터 끝까지 진행할 때"],
    ["휴식", "10분", "쉬는 시간이 끝나는 시각을 알려 줄 때"],
    ["Q&A", "15분", "질문을 받고 강의를 마무리할 때"],
    ["스피치", "3분", "짧은 발표·피치·낭독을 할 때"],
  ],
} as const;

export type TimerRelatedLink = { href: string; label: string; note: string };

export const TIMER_RELATED: Readonly<Record<"bizaito" | "momoslide", readonly TimerRelatedLink[]>> = {
  bizaito: [
    { href: "/tools", label: "BIZAITO 도구 모음", note: "업무에 바로 쓰는 도구를 한곳에서" },
    { href: "/studio", label: "AI 스튜디오", note: "전자책과 콘텐츠를 만드는 화면" },
    { href: "/seo-audit", label: "홈페이지 진단", note: "주소만 넣고 검색 점수 확인" },
  ],
  momoslide: [
    { href: "/studio/", label: "강사 스튜디오", note: "양방향 슬라이드를 만드는 화면" },
    { href: "/s/", label: "수강생 입장 화면", note: "QR 하나로 1초 입장" },
    { href: "/pricing/", label: "플랜 안내", note: "강의 규모에 맞는 플랜 비교" },
  ],
};
