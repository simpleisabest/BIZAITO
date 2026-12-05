/**
 * 전자책 ‘딸깍’ 스튜디오의 초안 생성 로직.
 *
 * 이 파일은 화면과 분리된 순수 함수만 둔다.
 * - 입력값(키워드·타깃·약속·톤)으로 목차, 챕터 원고 초안, 릴스/쇼츠 대본, 크몽 등록 패키지를 만든다.
 * - 만든 문장은 사람이 다듬는 **초안**이다. 확인되지 않은 수치·후기·수상은 넣지 않는다.
 * - 같은 입력이면 같은 결과가 나오도록 난수를 쓰지 않는다.
 */

export type EbookTone = "friendly" | "expert" | "story";

export type EbookInput = {
  title: string;
  subtitle: string;
  author: string;
  keyword: string;
  audience: string;
  promise: string;
  tone: EbookTone;
  chapters: number;
  price: number;
};

export type OutlineChapter = {
  no: number;
  title: string;
  goal: string;
  points: [string, string, string];
};

export type EbookProject = {
  input: EbookInput;
  outline: OutlineChapter[];
  manuscripts: Record<number, string>;
  updatedAt: string;
};

export const EBOOK_TARGET_CHARS = 1600;

export const defaultEbookInput: EbookInput = {
  title: "AI로 시작하는 1인 쇼핑몰",
  subtitle: "상품등록부터 홍보까지, 하루 1시간으로 굴리는 자동화",
  author: "유광호",
  keyword: "AI 쇼핑몰 자동화",
  audience: "퇴근 후 부업을 준비하는 직장인",
  promise: "첫 달에 상품 30개를 자동으로 등록합니다",
  tone: "friendly",
  chapters: 8,
  price: 19000,
};

const toneLabel: Record<EbookTone, string> = {
  friendly: "편안한 존댓말",
  expert: "전문가 톤",
  story: "경험담 톤",
};

export function toneName(tone: EbookTone) {
  return toneLabel[tone];
}

/**
 * 마지막 한글 음절의 받침 유무로 조사를 고른다.
 * 한글이 아닌 글자(괄호·숫자·영문 등)로 끝나면 앞쪽의 한글 음절을 기준으로 판단한다.
 * 예: 직장인 + 을/이, 주부 + 를/가
 */
function hasFinalConsonant(word: string) {
  for (let index = word.trim().length - 1; index >= 0; index -= 1) {
    const code = word.trim().charCodeAt(index);
    if (code >= 0xac00 && code <= 0xd7a3) {
      return (code - 0xac00) % 28 !== 0;
    }
  }
  return false;
}

/** 받침 여부에 맞는 조사만 돌려준다. 예: josa("직장인", "을", "를") → "을" */
export function josa(word: string, withFinal: string, withoutFinal: string) {
  return hasFinalConsonant(word) ? withFinal : withoutFinal;
}

export function normalizeInput(input: Partial<EbookInput>): EbookInput {
  const merged: EbookInput = { ...defaultEbookInput, ...input };
  return {
    title: merged.title.trim() || defaultEbookInput.title,
    subtitle: merged.subtitle.trim(),
    author: merged.author.trim() || defaultEbookInput.author,
    keyword: merged.keyword.trim() || defaultEbookInput.keyword,
    audience: merged.audience.trim() || defaultEbookInput.audience,
    promise: merged.promise.trim() || defaultEbookInput.promise,
    tone: merged.tone,
    chapters: Math.min(12, Math.max(4, Math.round(merged.chapters) || defaultEbookInput.chapters)),
    price: Math.max(1000, Math.min(200000, Math.round(merged.price) || defaultEbookInput.price)),
  };
}

type OutlinePattern = {
  title: (input: EbookInput) => string;
  goal: (input: EbookInput) => string;
  points: (input: EbookInput) => [string, string, string];
};

const patterns: readonly OutlinePattern[] = [
  {
    title: (i) => `${i.keyword}, 지금 시작하는 이유`,
    goal: (i) => `${i.audience}가 이 주제를 미루면 생기는 손실을 정리하고, 첫걸음의 기준을 세웁니다.`,
    points: (i) => [
      `왜 지금 ${i.keyword}인가`,
      "막연한 준비가 오래 걸리는 이유",
      "이 책을 읽고 나서 바로 할 한 가지",
    ],
  },
  {
    title: (i) => `${i.audience}가 가장 먼저 버려야 할 세 가지`,
    goal: () => "시작을 늦추는 습관과 도구를 덜어내고, 남은 시간을 결과물에 씁니다.",
    points: () => ["완벽한 준비라는 함정", "도구를 바꾸는 일이 만드는 착각", "오늘의 작은 결과물"],
  },
  {
    title: () => "준비물은 세 가지뿐입니다",
    goal: () => "계정, 상품, 시간. 이 세 가지만 세팅하면 나머지는 자동화로 넘길 수 있습니다.",
    points: (i) => [`${i.keyword}에 필요한 계정`, "첫 상품 정하는 기준", "하루에 확보할 최소 시간"],
  },
  {
    title: () => "첫 결과물을 24시간 안에 만드는 순서",
    goal: (i) => `${i.promise}를 목표로, 오늘 안에 끝낼 수 있는 순서를 정합니다.`,
    points: () => ["1단계: 재료 모으기", "2단계: 초안 만들기", "3단계: 공개하고 기록하기"],
  },
  {
    title: () => "실수를 줄이는 체크리스트",
    goal: () => "처음 한 달에 가장 많이 나오는 실수를 미리 막습니다.",
    points: () => ["저작권과 이미지 사용", "가격·배송·환불 문구", "고객 문의에 답하는 순서"],
  },
  {
    title: () => "AI에게 맡길 일, 내가 붙잡을 일",
    goal: () => "자동화의 경계를 정하면 실수도 줄고, 내 판단이 남는 상품이 됩니다.",
    points: (i) => [`${i.keyword}에서 반복되는 일`, "판단이 필요한 지점", "검수 없이 넘기면 생기는 일"],
  },
  {
    title: () => "팔리는 상품을 고르는 세 가지 기준",
    goal: () => "감이 아니라 기준으로 상품을 고릅니다.",
    points: () => ["수요가 반복되는가", "경쟁이 과하지 않은가", "내가 설명할 수 있는가"],
  },
  {
    title: () => "고객이 멈추는 첫 문장",
    goal: () => "상세페이지에서 3초 안에 읽히는 첫 문장을 만듭니다.",
    points: (i) => [`${i.audience}의 문제를 그대로 쓰기`, "결과를 숫자로 보여주기", "구매 후의 하루를 그리기"],
  },
  {
    title: () => "콘텐츠를 매일 만드는 시스템",
    goal: () => "기분이 아니라 순서로 콘텐츠를 만듭니다.",
    points: () => ["소재를 모으는 곳", "하나의 글을 세 개로 나누기", "예약 발행과 기록"],
  },
  {
    title: () => "숫자로 확인하는 성과 점검",
    goal: () => "무엇을 보고, 무엇을 바꿀지 정합니다.",
    points: () => ["봐야 하는 숫자 세 개", "일주일 단위 점검표", "그만둘 일과 늘릴 일"],
  },
  {
    title: () => "90일 뒤의 모습과 다음 단계",
    goal: (i) => `${i.promise}를 지나 다음 분기 계획을 세웁니다.`,
    points: () => ["첫 달: 세팅", "둘째 달: 반복", "셋째 달: 확장"],
  },
  {
    title: () => "부록: 바로 쓰는 템플릿과 스크립트",
    goal: () => "책에서 설명한 내용을 그대로 복사해 쓸 수 있게 정리합니다.",
    points: () => ["상품 등록 문구 템플릿", "홍보 영상 스크립트", "고객 응대 문장"],
  },
];

export function buildOutline(rawInput: Partial<EbookInput>): OutlineChapter[] {
  const input = normalizeInput(rawInput);
  return Array.from({ length: input.chapters }, (_, index) => {
    const pattern = patterns[index % patterns.length]!;
    return {
      no: index + 1,
      title: pattern.title(input),
      goal: pattern.goal(input),
      points: pattern.points(input),
    };
  });
}

const toneOpening: Record<EbookTone, (input: EbookInput) => string> = {
  friendly: (i) =>
    `이 장에서는 ${i.keyword}를 처음 시작하는 분이 가장 먼저 확인해야 할 내용을 정리합니다. 어렵게 느껴지는 부분도 순서대로 따라오시면 됩니다.`,
  expert: (i) =>
    `이 장의 목적은 ${i.keyword}의 실행 기준을 명확히 하는 것입니다. 결론을 먼저 제시하고, 근거와 예시를 뒤에 붙입니다.`,
  story: (i) =>
    `나는 ${i.keyword}를 처음 시작했을 때 무엇부터 해야 할지 몰라 며칠을 그냥 보냈다. 그때의 시행착오를 이 장에 순서대로 적어 둔다.`,
};

const toneBody: Record<EbookTone, (input: EbookInput, point: string) => string> = {
  friendly: (i, point) =>
    `${point}는 ${i.audience}에게 특히 중요한 부분입니다. 처음에는 크게 느껴지지만, 실제로 해보면 준비물을 확인하고 한 번만 세팅하면 되는 일이 많습니다. 오늘은 여기까지만 해도 충분합니다.`,
  expert: (i, point) =>
    `${point}는 ${i.keyword} 운영에서 반복적으로 문제가 되는 지점입니다. 기준을 정해 두면 매번 판단하지 않아도 되고, 결과를 비교할 수 있습니다. 아래 체크 항목으로 현재 상태를 먼저 확인하십시오.`,
  story: (i, point) =>
    `${point} 이야기를 하면, 나는 처음에 이 부분을 건너뛰었다가 시간을 꽤 버렸다. ${i.audience}라면 나처럼 돌아가지 않도록, 시작 전에 한 번만 확인해 두면 좋겠다.`,
};

/** 한 챕터 분량의 원고 초안을 만든다. (약 1,400~1,800자) */
export function buildManuscript(chapter: OutlineChapter, rawInput: Partial<EbookInput>): string {
  const input = normalizeInput(rawInput);
  const opening = toneOpening[input.tone](input);
  const blocks = chapter.points.map((point, index) => {
    const lead = `${chapter.no}-${index + 1}. ${point}`;
    return [
      `## ${lead}`,
      toneBody[input.tone](input, point),
      bridgeSentence(input, index),
      toneDetail[input.tone](input, point),
    ].join("\n\n");
  });

  return [
    `# ${chapter.no}장. ${chapter.title}`,
    opening,
    `이 장의 목표는 하나입니다. ${chapter.goal}`,
    ...blocks,
    exampleBlock(input, chapter),
    "## 실행 체크리스트",
    `- [ ] ${chapter.points[0]}에 필요한 자료를 한 곳에 모았다`,
    `- [ ] ${chapter.points[1]} 기준을 한 문장으로 적었다`,
    `- [ ] ${chapter.points[2]}를 오늘 안에 한 번 실행했다`,
    "## 마무리",
    `다음 장에서는 이 내용을 이어서 ${input.promise}에 가까워지도록 정리합니다. 지금 적어 둔 메모를 그대로 두고, 다음 장을 읽으며 하나씩 채워 보세요.`,
  ].join("\n\n");
}

const toneDetail: Record<EbookTone, (input: EbookInput, point: string) => string> = {
  friendly: (i, point) =>
    `조금 더 구체적으로 보면, ${point}는 하루에 한 번 확인하는 습관만으로도 차이가 납니다. 처음부터 모든 걸 다 하려고 하면 오히려 손이 멈추니, 오늘은 한 가지만 골라서 해보세요. ${i.audience}에게 필요한 속도는 빠름이 아니라 꾸준함입니다.`,
  expert: (i, point) =>
    `실무에서는 ${point}를 기준으로 판단합니다. 기준이 없으면 같은 상황에서도 매번 다른 결론이 나오고, 결과를 비교할 수 없습니다. 지표를 하나 정해 두고 일주일 단위로 확인하면 개선할 지점이 분명해집니다. ${i.keyword}를 오래 운영하려면 이 기록이 남아야 합니다.`,
  story: (i, point) =>
    `${point}에서 내가 가장 크게 배운 건, 잘못해도 기록해 두면 다음에 덜 헤맨다는 점이다. ${i.audience}라면 처음 며칠은 어설퍼도 괜찮다. 대신 오늘 한 일을 한 줄이라도 적어 두면, 한 달 뒤에 그게 자산이 된다.`,
};

function bridgeSentence(input: EbookInput, index: number) {
  const bridges = [
    `예를 들어 ${input.audience}가 퇴근 후 30분을 쓴다고 해보겠습니다.`,
    `여기서 중요한 것은 속도가 아니라 기록입니다.`,
    `한 번 세팅해 두면 다음부터는 확인만 하면 됩니다.`,
  ];
  return bridges[index % bridges.length]!;
}

function exampleBlock(input: EbookInput, chapter: OutlineChapter) {
  return [
    "## 적용 예시",
    `${input.audience}가 ${input.keyword}를 시작하는 첫 주를 가정해 보겠습니다.`,
    `첫째 날에는 ${chapter.points[0]}를 확인하고 필요한 자료를 한 폴더에 모읍니다. 둘째 날에는 ${chapter.points[1]} 기준을 한 문장으로 적어 봅니다. 셋째 날에는 ${chapter.points[2]}를 실제로 한 번 실행하고, 걸린 시간과 막힌 지점을 기록합니다.`,
    `이렇게 세 번만 기록해도 다음 주에 무엇을 먼저 손대야 하는지가 보입니다. 목표는 ${input.promise}이며, 한 주 단위로 확인하면 진행 여부를 스스로 판단할 수 있습니다.`,
  ].join("\n\n");
}

export function buildAllManuscripts(
  outline: readonly OutlineChapter[],
  rawInput: Partial<EbookInput>,
): Record<number, string> {
  return Object.fromEntries(outline.map((chapter) => [chapter.no, buildManuscript(chapter, rawInput)]));
}

export function countText(text: string) {
  const trimmed = text.trim();
  return {
    withSpaces: trimmed.length,
    withoutSpaces: trimmed.replace(/\s/g, "").length,
    paragraphs: trimmed ? trimmed.split(/\n{2,}/).filter(Boolean).length : 0,
  };
}

export function totalManuscriptLength(manuscripts: Record<number, string>) {
  return Object.values(manuscripts).reduce((sum, text) => sum + countText(text).withoutSpaces, 0);
}

/* ------------------------------------------------------------------ */
/* 릴스·쇼츠 홍보영상 대본                                              */
/* ------------------------------------------------------------------ */

export type SnsCut = {
  no: number;
  time: string;
  scene: string;
  narration: string;
  caption: string;
};

export function buildSnsScript(rawInput: Partial<EbookInput>): { title: string; totalSeconds: number; cuts: SnsCut[] } {
  const input = normalizeInput(rawInput);
  const cuts: SnsCut[] = [
    {
      no: 1,
      time: "0~3초",
      scene: "얼굴 클로즈업 또는 책 표지 클로즈업",
      narration: `${input.audience}라면, 이거 한 번만 보세요.`,
      caption: `#${input.keyword.replace(/\s/g, "")} #전자책`,
    },
    {
      no: 2,
      time: "3~9초",
      scene: "휴대폰 화면으로 목차를 스크롤",
      narration: `"${input.keyword}"를 처음 시작할 때 막히는 지점만 골라서 정리했습니다.`,
      caption: `목차 ${input.chapters}장 · 바로 실행`,
    },
    {
      no: 3,
      time: "9~18초",
      scene: "책 속 체크리스트 화면 확대",
      narration: `준비물 세 가지, 첫 결과물 만드는 순서, 실수 줄이는 체크리스트까지.`,
      caption: "따라 하면 되는 순서",
    },
    {
      no: 4,
      time: "18~27초",
      scene: "노트북으로 작업하는 손, 자동화 화면",
      narration: `제 목표는 ${input.promise}. 그 과정을 그대로 담았습니다.`,
      caption: input.promise,
    },
    {
      no: 5,
      time: "27~36초",
      scene: "책 표지와 가격, 구매 링크 화면",
      narration: `전자책 한 권으로 정리했습니다. 프로필 링크에서 확인하세요.`,
      caption: "프로필 링크에서 보기",
    },
    {
      no: 6,
      time: "36~40초",
      scene: "마무리 컷 + 채널 로고",
      narration: `오늘 시작하면, 이번 주 안에 첫 결과물을 만들 수 있습니다.`,
      caption: "저장해 두고 하나씩 따라 하기",
    },
  ];
  return { title: `${input.title} · 릴스/쇼츠 40초 대본`, totalSeconds: 40, cuts };
}

/* ------------------------------------------------------------------ */
/* 크몽 등록 패키지                                                     */
/* ------------------------------------------------------------------ */

export type KmongPackage = {
  productName: string;
  summary: string;
  description: string;
  tags: string[];
  faq: { question: string; answer: string }[];
  aiNotice: string;
};

export function buildKmongPackage(rawInput: Partial<EbookInput>): KmongPackage {
  const input = normalizeInput(rawInput);
  const audienceTopic = josa(input.audience, "을", "를");
  const audienceSubject = josa(input.audience, "이", "가");  const productName = `${input.title} | ${input.audience}${audienceTopic} 위한 ${input.keyword} 실전 가이드 (PDF ${input.chapters}장)`;
  const summary = `${input.audience}${audienceSubject} ${input.keyword}를 처음 시작할 때 필요한 순서만 ${input.chapters}장으로 정리했습니다. 목표는 ${input.promise}.`;
  const description = [
    `이 전자책은 ${input.audience}${audienceTopic} 위해 만들었습니다.`,
    "",
    "이런 분께 맞습니다",
    `- ${input.keyword}를 처음 시작하는데 어디서부터 손대야 할지 모르는 분`,
    "- 배운 내용을 바로 실행할 순서와 체크리스트가 필요한 분",
    "- 긴 강의보다 짧은 PDF로 빠르게 훑고 싶은 분",
    "",
    "구성",
    ...buildOutline(input).map((chapter) => `${chapter.no}장. ${chapter.title}`),
    "",
    "받으시는 것",
    `- PDF 전자책 1부 (${input.chapters}장)`,
    "- 실행 체크리스트",
    "- 릴스·쇼츠 홍보 대본 예시",
  ].join("\n");
  const tags = Array.from(
    new Set([
      input.keyword.replace(/\s/g, ""),
      "전자책",
      "PDF",
      "실전가이드",
      "체크리스트",
      "1인사업",
      "부업",
      "자동화",
      "초보자",
      "AI활용",
    ]),
  ).slice(0, 10);
  const faq = [
    {
      question: "전자책은 어떤 형식인가요?",
      answer: "PDF 파일 1부로 제공됩니다. 휴대폰과 PC에서 모두 열람할 수 있습니다.",
    },
    {
      question: "초보자도 볼 수 있나요?",
      answer: `${input.keyword}를 처음 시작하는 분을 기준으로 순서를 잡았습니다. 어려운 용어는 본문에서 바로 풀어 씁니다.`,
    },
    {
      question: "환불이 가능한가요?",
      answer: "디지털 상품의 특성상 다운로드 이후에는 환불이 제한될 수 있습니다. 구매 전 목차와 미리보기를 확인해 주세요.",
    },
    {
      question: "업데이트는 어떻게 되나요?",
      answer: "내용이 보강되면 같은 상품 페이지에서 새 버전을 안내합니다. 추가 비용은 없습니다.",
    },
    {
      question: "상담도 해주시나요?",
      answer: "구매 후 적용이 어려운 부분은 메시지로 문의할 수 있습니다. 1:1 코칭은 별도 상품입니다.",
    },
  ];
  const aiNotice =
    "이 저작물은 AI 도구의 도움을 받아 작성하고 사람이 검토·편집했습니다. 인용한 자료의 출처는 본문에 표시하며, 확인되지 않은 수치나 후기는 넣지 않았습니다.";
  return { productName, summary, description, tags, faq, aiNotice };
}

/* ------------------------------------------------------------------ */
/* 개인 출판 페이지 미리보기 (/p/[slug]?preview=...)                    */
/* ------------------------------------------------------------------ */

export type EbookPreviewPayload = {
  t: string;
  s: string;
  a: string;
  k: string;
  p: string;
  c: { n: number; t: string }[];
  x: string;
};

export function buildPreviewPayload(
  rawInput: Partial<EbookInput>,
  outline: readonly OutlineChapter[],
  manuscripts: Record<number, string>,
): EbookPreviewPayload {
  const input = normalizeInput(rawInput);
  const first = manuscripts[1] ?? "";
  return {
    t: input.title,
    s: input.subtitle,
    a: input.author,
    k: input.keyword,
    p: input.promise,
    c: outline.map((chapter) => ({ n: chapter.no, t: chapter.title })),
    x: first.replace(/[#*]/g, "").replace(/\s+/g, " ").trim().slice(0, 260),
  };
}

function toBase64Url(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodePreview(payload: EbookPreviewPayload) {
  return toBase64Url(JSON.stringify(payload));
}

export function decodePreview(value: string | undefined | null): EbookPreviewPayload | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(value)) as Partial<EbookPreviewPayload>;
    if (typeof parsed.t !== "string" || !Array.isArray(parsed.c)) return null;
    return {
      t: parsed.t.slice(0, 120),
      s: typeof parsed.s === "string" ? parsed.s.slice(0, 160) : "",
      a: typeof parsed.a === "string" ? parsed.a.slice(0, 60) : "",
      k: typeof parsed.k === "string" ? parsed.k.slice(0, 80) : "",
      p: typeof parsed.p === "string" ? parsed.p.slice(0, 160) : "",
      c: parsed.c
        .filter((item): item is { n: number; t: string } => Boolean(item) && typeof item.t === "string")
        .slice(0, 20)
        .map((item, index) => ({ n: typeof item.n === "number" ? item.n : index + 1, t: item.t.slice(0, 120) })),
      x: typeof parsed.x === "string" ? parsed.x.slice(0, 320) : "",
    };
  } catch {
    return null;
  }
}

export function slugifyBookTitle(title: string) {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return ascii || "my-ebook";
}
