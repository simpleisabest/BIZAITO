/**
 * BIZAITO DATA RADAR 수집 허용 목록(allowlist).
 *
 * 여기 적힌 출처만 수집한다. 새 출처는 robots.txt·이용약관·라이선스를 확인한 뒤 추가한다.
 * - 인증키가 필요한 API, 유료 API, 로그인 뒤 화면은 쓰지 않는다. (비용 0원 원칙)
 * - 목록 응답의 제목·기관·기간 같은 사실 정보만 읽고 본문·첨부는 내려받지 않는다.
 * - 수집한 항목은 항상 원문 URL로 연결하고, 화면에 출처와 수집 시각을 표시한다.
 */

export type RadarSourceConfig = Readonly<{
  id: string;
  name: string;
  operator: string;
  /** 사람이 읽는 출처 화면 주소. */
  url: string;
  /** 수집기가 실제로 요청하는 주소. `{page}`는 1부터 시작하는 페이지 번호다. */
  feedUrl: string;
  kind: "rss" | "html";
  /** html 목록형 출처에서 읽을 페이지 수. */
  pages?: number;
  licence: string;
  usage: string;
  note: string;
}>;

export const radarSources: readonly RadarSourceConfig[] = [
  {
    feedUrl: "https://www.bizinfo.go.kr/sii/siia/selectSIIA200View.do?cpage={page}",
    id: "bizinfo-grant",
    kind: "html",
    licence: "정부·지자체 공개 공고(사실 정보). 본문·첨부는 복제하지 않음",
    name: "기업마당 지원사업 공고",
    note: "중앙부처·지자체·유관기관 지원사업 공고를 한 목록에서 확인합니다. robots.txt가 이 목록 경로를 허용합니다.",
    operator: "중소벤처기업부 · 중소기업유통센터",
    pages: 4,
    url: "https://www.bizinfo.go.kr/sii/siia/selectSIIA200View.do",
    usage: "공고명, 분야, 신청기간, 소관기관만 요약하고 신청은 원문에서 합니다",
  },
  {
    feedUrl: "https://mss.go.kr/rss/smba/board/310.do",
    id: "mss-biz",
    kind: "rss",
    licence: "중소벤처기업부 공개 RSS. 제목·링크·발행일만 사용",
    name: "중소벤처기업부 사업공고",
    note: "부처가 직접 배포하는 RSS입니다. 공고 제목과 원문 링크만 읽습니다.",
    operator: "중소벤처기업부",
    url: "https://www.mss.go.kr/site/smba/ex/bbs/List.do?cbIdx=310",
    usage: "제목과 발행일만 요약하고 원문 링크로 연결합니다",
  },
  {
    feedUrl: "https://mss.go.kr/rss/smba/board/86.do",
    id: "mss-press",
    kind: "rss",
    licence: "중소벤처기업부 공개 RSS. 제목·링크·발행일만 사용",
    name: "중소벤처기업부 보도자료",
    note: "지원제도 변경·신설 발표를 빠르게 확인하는 피드입니다. 본문은 복제하지 않습니다.",
    operator: "중소벤처기업부",
    url: "https://www.mss.go.kr/site/smba/ex/bbs/List.do?cbIdx=86",
    usage: "제목과 발행일만 요약하고 원문 링크로 연결합니다",
  },
] as const;

/**
 * 검토했지만 수집하지 않은 출처. 화면 '수집 기준'에 이유와 함께 공개한다.
 */
export const excludedSources: readonly { name: string; reason: string }[] = [
  {
    name: "K-Startup 사업공고",
    reason: "robots.txt가 사업공고 목록 경로(/bizpbanc-*.do)를 수집 금지로 지정해 제외했습니다.",
  },
  {
    name: "소상공인24 공고 조회",
    reason: "화면이 스크립트로 그려지고 공고 목록 API가 공개 피드로 열려 있지 않아, 원문 링크만 안내합니다.",
  },
  {
    name: "공공데이터포털 오픈API",
    reason: "인증키가 필요한 API는 '비용 0원·키 없이' 원칙에 맞지 않아 자동 수집 대상에서 뺐습니다.",
  },
];
