import { blogPack } from "./blog";
import { commercePack } from "./commerce";
import { funnelPack } from "./funnel";
import { sajuPack } from "./saju";
import { shortsPack } from "./shorts";
import { starterPack } from "./starter";
import { vibePack } from "./vibe";
import type { BankPack } from "../types";

/**
 * 프롬프트 팩 전체 목록.
 *
 * `starter`는 무료(회원가입 즉시 발급), 나머지는 유료다.
 * 가격은 `src/config/bank.ts`가 단일 출처다. 이 파일은 내용만 담는다.
 */
export const paidPacks: BankPack[] = [vibePack, blogPack, shortsPack, funnelPack, commercePack, sajuPack];

export const starter = starterPack;

/** 올인원 — 유료 6팩 전체. 자체 프롬프트 대신 모든 카테고리를 모아 보여 준다. */
export const allInOnePack: BankPack = {
  id: "all",
  name: "전체 올인원 팩",
  shortName: "올인원",
  tagline: "유료 6팩 전체, 새 팩이 추가되면 그대로 열립니다",
  forWho: "무엇이 필요할지 아직 모르지만 하나로 다 갖추고 싶은 분",
  includes: ["바이브코딩", "오토블로그", "숏폼", "영업 퍼널", "커머스 수익화", "사주 콘텐츠"],
  accent: "#123a8c",
  categories: paidPacks.flatMap((pack) =>
    pack.categories.map((category) => ({ ...category, id: `${pack.id}-${category.id}`, name: `${pack.shortName} · ${category.name}` })),
  ),
};

export const packs: BankPack[] = [starterPack, ...paidPacks, allInOnePack];

export function findPack(id: string): BankPack | undefined {
  return packs.find((pack) => pack.id === id);
}

/** Access Key가 열어 주는 팩 목록. `all`은 유료 6팩 전체. */
export function packsForKey(packId: string): BankPack[] {
  if (packId === "all") return [...paidPacks];
  const pack = findPack(packId);
  return pack ? [pack] : [];
}

/** 카탈로그에 보여 줄 프롬프트 개수. */
export function promptCount(pack: BankPack): number {
  return pack.categories.reduce((total, category) => total + category.prompts.length, 0);
}
