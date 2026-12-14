/**
 * 비밀 프롬프트 뱅크 — 자료 구조.
 *
 * 원칙
 * - 프롬프트 본문은 마크다운 기호(#, **, ` 등) 없이 순수 텍스트로 쓴다.
 *   자료실의 복사 버튼이 본문을 그대로 클립보드에 넣기 때문이다.
 * - 가격은 이 파일이 아니라 `src/config/bank.ts`에서만 정한다.
 *   화면·API·관리자 어디서도 클라이언트가 보낸 금액을 믿지 않는다.
 */

export type BankPrompt = {
  id: string;
  title: string;
  /** 어떤 상황에서 쓰는 프롬프트인지 한 줄. */
  useCase: string;
  /** 복사되는 본문. 순수 텍스트. */
  body: string;
  /** 복사 후 바로 붙여 쓰기 전에 알아 둘 팁. */
  tip: string;
};

export type BankCategory = {
  id: string;
  name: string;
  prompts: BankPrompt[];
};

export type BankPack = {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  /** 이 팩이 필요한 사람. */
  forWho: string;
  /** 카드에 보여 주는 구성 요약. */
  includes: string[];
  /** 브랜드 포인트 색. */
  accent: string;
  categories: BankCategory[];
};
