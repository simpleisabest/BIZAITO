/**
 * 전 사이트 통합 상단 배너(TOP BANNER) 계약.
 *
 * 비자이토가 한 곳에서 배너를 정하고, 패밀리 사이트들이
 * `GET https://www.bizaito.com/api/top-banner` 하나로 읽어 간다.
 * 배너는 광고이므로 `sponsorType`으로 자체 홍보(self)와 외부 유료 스폰서(external)를
 * 구분하고, 외부 스폰서는 화면에서 `AD` 표기와 `rel="sponsored"`를 붙인다.
 *
 * 문구는 화면에 그대로 나가므로 컴포넌트에는 한국어/영어 문자열을 하드코딩하지 않고
 * 전부 이 응답에서 받는다. 그래야 영어권 사이트에서 한국어가 새지 않는다.
 */

export type TopBannerSponsorType = "self" | "external";

export type TopBannerLocale = "ko" | "en";

export type TopBannerTranslation = Readonly<{
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
}>;

export type TopBanner = Readonly<{
  /** 배너 식별자. 닫기(세션 유지) 판단에 쓴다. */
  id: string;
  /** 지금 게시 중인가. 기간이 지났거나 꺼져 있으면 false. */
  active: boolean;
  /** 배지 문구. 예: NEW, 지원금, AD */
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
  bgColor: string;
  textColor: string;
  sponsorType: TopBannerSponsorType;
  /** ISO 8601. null이면 제한 없음. */
  startsAt: string | null;
  endsAt: string | null;
  /** 영어 화면용 문구. 없으면 기본 문구를 그대로 쓴다. */
  translations?: Readonly<Partial<Record<TopBannerLocale, TopBannerTranslation>>>;
}>;

/** 띠배너 자체의 화면 문구(닫기·광고 표기). */
export type TopBannerLabels = Readonly<{
  close: string;
  ad: string;
  fallbackCta: string;
}>;

export type TopBannerSlot = Readonly<{
  slot: string;
  enabled: boolean;
  banner: TopBanner;
  /** 꺼져 있거나 기간이 지났을 때 기본 로테이션을 대신 보여 줄지. */
  rotationEnabled: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
}>;

export type TopBannerPayload = Readonly<{
  ok: true;
  slotLabel: string;
  generatedAt: string;
  /** d1 = 커맨드 센터에서 저장한 값, default = 코드 기본값 */
  source: "d1" | "default";
  lang: TopBannerLocale;
  /** 지금 화면에 띄울 배너. null이면 띄우지 않는다. */
  active: TopBanner | null;
  /** 기본 로테이션(대표님 주력 서비스) */
  rotation: readonly TopBanner[];
  /** 로테이션에서 고른 순번. 직접 지정 배너가 게시 중이면 null. */
  rotationIndex: number | null;
  labels: TopBannerLabels;
}>;

/** 커맨드 센터 저장 입력(검증 전 원본). */
export type TopBannerInput = Readonly<{
  enabled: boolean;
  rotationEnabled: boolean;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
  bgColor: string;
  textColor: string;
  sponsorType: TopBannerSponsorType;
  startsAt: string | null;
  endsAt: string | null;
}>;

export type TopBannerValidation =
  | Readonly<{ ok: true; value: TopBannerInput; warnings: readonly string[] }>
  | Readonly<{ ok: false; errors: readonly string[] }>;
