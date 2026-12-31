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
    id: "dolpini-launch",
    active: true,
    badge: "NEW",
    title: "돌피니 — 24시간 언제나 함께하는 안내봇",
    subtitle: "안내봇 + 메신저 — 이름·업종 한 줄이면 내 사이트 전용 안내봇이 완성됩니다",
    ctaLabel: "dolpini.com",
    href: "https://dolpini.com",
    bgColor: "#0F5F9C",
    textColor: "#FFFFFF",
    sponsorType: "self",
    startsAt: null,
    endsAt: null,
    translations: {
      en: {
        badge: "NEW",
        title: "Dolpini — 24/7 guide bot + messenger",
        subtitle: "Guide bot + messenger — one line with your name and field builds your own site guide bot",
        ctaLabel: "dolpini.com",
      },
    },
  },
  {
    id: "autoaction-flagship",
    active: true,
    badge: "NEW",
    title: "오토액션 — autoaction.site",
    subtitle: "24시간 365일 100% 무인 자동화",
    ctaLabel: "autoaction.site",
    href: "https://autoaction.site",
    bgColor: "#1B2A6B",
    textColor: "#FFFFFF",
    sponsorType: "self",
    startsAt: null,
    endsAt: null,
    translations: {
      en: {
        badge: "NEW",
        title: "AutoAction — autoaction.site",
        subtitle: "24/7 100% automated — blog, chat, booking, SMS",
        ctaLabel: "autoaction.site",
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
  title: "돌피니 — 24시간 언제나 함께하는 안내봇",
  subtitle: "안내봇 + 메신저 — 이름·업종 한 줄이면 내 사이트 전용 안내봇이 완성됩니다",
  ctaLabel: "dolpini.com",
  href: "https://dolpini.com",
  bgColor: "#0F5F9C",
  textColor: "#FFFFFF",
  sponsorType: "self",
  startsAt: null,
  endsAt: null,
};

export const defaultSlot: TopBannerSlot = {
  slot: TOP_BANNER_SLOT,
  enabled: true,
  rotationEnabled: true,
  // 기본값도 영어 화면용 문구를 함께 가진다(영어 사이트에 한국어가 새지 않게).
  banner: { ...defaultRotation[0], id: "custom" },
  updatedAt: null,
  updatedBy: null,
};
