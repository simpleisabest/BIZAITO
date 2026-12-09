import type { TopBanner, TopBannerInput, TopBannerLabels, TopBannerLocale, TopBannerSlot } from "./types";

/**
 * 기본 로테이션 — 대표님 주력 서비스 5곳.
 *
 * 커맨드 센터에서 배너를 끄거나 게시 기간이 아니어도, 패밀리 사이트 상단이
 * 비어 보이지 않게 이 중 하루 하나를 돌려서 보여 준다.
 * (`rotationEnabled`가 꺼져 있으면 아예 띄우지 않는다.)
 */
export const TOP_BANNER_SLOT = "top";

export const topBannerLabels: Readonly<Record<TopBannerLocale, TopBannerLabels>> = {
  ko: { close: "배너 닫기", ad: "AD", fallbackCta: "자세히 보기" },
  en: { close: "Close banner", ad: "AD", fallbackCta: "Learn more" },
};

export const defaultRotation: readonly TopBanner[] = [
  {
    id: "neora-opening",
    active: true,
    badge: "NEW",
    title: "니오라 전용몰, 3분이면 내 쇼핑몰",
    subtitle: "결제하면 바로 열립니다 · 사업자 전용",
    ctaLabel: "전용몰 개설",
    href: "https://www.bizaito.com/neora",
    bgColor: "#101B3C",
    textColor: "#FFFFFF",
    sponsorType: "self",
    startsAt: null,
    endsAt: null,
    translations: {
      en: {
        badge: "NEW",
        title: "Your own Neora shop in 3 minutes",
        subtitle: "Opens right after payment · For business owners",
        ctaLabel: "Open my shop",
      },
    },
  },
  {
    id: "sajumaster-report",
    active: true,
    badge: "사주",
    title: "사주마스터 — 만세력 100장 리포트",
    subtitle: "사주·궁합·오늘의 운세 무료로 확인",
    ctaLabel: "무료로 보기",
    href: "https://sajumaster.club",
    bgColor: "#3B2456",
    textColor: "#FFFFFF",
    sponsorType: "self",
    startsAt: null,
    endsAt: null,
    translations: {
      en: {
        badge: "SAJU",
        title: "Saju Master — a 100-page reading",
        subtitle: "Check your chart, compatibility and today's fortune free",
        ctaLabel: "Read free",
      },
    },
  },
  {
    id: "challenzia-play",
    active: true,
    badge: "인기",
    title: "챌린지아 — 매일 3분 두뇌 게임",
    subtitle: "친구와 대결하고 랭킹에 도전",
    ctaLabel: "지금 플레이",
    href: "https://play.bizaito.com",
    bgColor: "#D9502B",
    textColor: "#FFFFFF",
    sponsorType: "self",
    startsAt: null,
    endsAt: null,
    translations: {
      en: {
        badge: "TOP",
        title: "Challengia — a 3-minute brain game daily",
        subtitle: "Challenge friends and climb the ranking",
        ctaLabel: "Play now",
      },
    },
  },
  {
    id: "funding365-match",
    active: true,
    badge: "지원금",
    title: "지원금365 — 받을 수 있는 지원금 찾기",
    subtitle: "내 조건에 맞는 공고만 골라 드립니다",
    ctaLabel: "내 지원금 찾기",
    href: "https://fund.bizaito.com",
    bgColor: "#0F5F63",
    textColor: "#FFFFFF",
    sponsorType: "self",
    startsAt: null,
    endsAt: null,
    translations: {
      en: {
        badge: "GRANT",
        title: "Funding365 — find the grants you qualify for",
        subtitle: "Only the programs that match your conditions",
        ctaLabel: "Find my grants",
      },
    },
  },
  {
    id: "ohmyrental-total",
    active: true,
    badge: "렌탈",
    title: "오마이렌탈 — 렌탈 총액 그대로 비교",
    subtitle: "제휴카드 할인 없는 실제 납입액",
    ctaLabel: "총액 비교하기",
    href: "https://rental.bizaito.com",
    bgColor: "#1D3E8F",
    textColor: "#FFFFFF",
    sponsorType: "self",
    startsAt: null,
    endsAt: null,
    translations: {
      en: {
        badge: "RENTAL",
        title: "OhMyRental — compare the real total cost",
        subtitle: "Actual payments, without credit-card discount tricks",
        ctaLabel: "Compare totals",
      },
    },
  },
];

/** 커맨드 센터에서 아직 저장한 값이 없을 때의 기본 슬롯. */
export const defaultBannerInput: TopBannerInput = {
  enabled: true,
  rotationEnabled: true,
  badge: "NEW",
  title: "니오라 전용몰, 3분이면 내 쇼핑몰",
  subtitle: "결제하면 바로 열립니다 · 사업자 전용",
  ctaLabel: "전용몰 개설",
  href: "https://www.bizaito.com/neora",
  bgColor: "#101B3C",
  textColor: "#FFFFFF",
  sponsorType: "self",
  startsAt: null,
  endsAt: null,
};

export const defaultSlot: TopBannerSlot = {
  slot: TOP_BANNER_SLOT,
  enabled: true,
  rotationEnabled: true,
  banner: {
    id: "custom",
    active: true,
    badge: defaultBannerInput.badge,
    title: defaultBannerInput.title,
    subtitle: defaultBannerInput.subtitle,
    ctaLabel: defaultBannerInput.ctaLabel,
    href: defaultBannerInput.href,
    bgColor: defaultBannerInput.bgColor,
    textColor: defaultBannerInput.textColor,
    sponsorType: defaultBannerInput.sponsorType,
    startsAt: null,
    endsAt: null,
  },
  updatedAt: null,
  updatedBy: null,
};
