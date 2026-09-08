export const memberLabels = {
  home: "홈",
  news: "NEWS",
  ai: "AI",
  account: "MY",
  help: "HELP",
} as const;

export type MemberLabelId = keyof typeof memberLabels;
