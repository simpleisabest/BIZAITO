export type WorkspaceFeatureId = "content" | "shorts" | "marketing" | "automation" | "data" | "business";
export type WorkspaceFeatureIcon = "edit" | "play" | "megaphone" | "automation" | "database" | "briefcase";
export type WorkspaceFeatureTone = "blue" | "purple" | "orange";

export type WorkspaceFeature = Readonly<{
  id: WorkspaceFeatureId;
  quickStartLabel: string;
  quickStartDescription: string;
  engineLabel: string;
  engineDescription: string;
  href: `/my/${WorkspaceFeatureId}`;
  icon: WorkspaceFeatureIcon;
  tone: WorkspaceFeatureTone;
  implementationStatus: "backend_pending";
}>;

export const workspaceFeatures = [
  { id: "content", quickStartLabel: "AI 콘텐츠 만들기", quickStartDescription: "콘텐츠 초안을 빠르게 시작하세요.", engineLabel: "Content Engine", engineDescription: "비즈니스 목적에 맞는 콘텐츠를 기획하고 제작합니다.", href: "/my/content", icon: "edit", tone: "blue", implementationStatus: "backend_pending" },
  { id: "shorts", quickStartLabel: "쇼츠 만들기", quickStartDescription: "아이디어를 숏폼 영상으로 전환하세요.", engineLabel: "Shorts Engine", engineDescription: "메시지를 짧고 강력한 영상 콘텐츠로 전환합니다.", href: "/my/shorts", icon: "play", tone: "purple", implementationStatus: "backend_pending" },
  { id: "marketing", quickStartLabel: "마케팅 전략 만들기", quickStartDescription: "시장과 고객에 맞는 실행안을 만드세요.", engineLabel: "Marketing Engine", engineDescription: "고객과 채널에 맞는 마케팅 실행안을 만듭니다.", href: "/my/marketing", icon: "megaphone", tone: "orange", implementationStatus: "backend_pending" },
  { id: "automation", quickStartLabel: "자동화 만들기", quickStartDescription: "반복 업무를 연결하고 간소화하세요.", engineLabel: "Automation Engine", engineDescription: "반복되는 실행 흐름을 자동화합니다.", href: "/my/automation", icon: "automation", tone: "purple", implementationStatus: "backend_pending" },
  { id: "data", quickStartLabel: "DB 분석하기", quickStartDescription: "데이터에서 비즈니스 신호를 찾으세요.", engineLabel: "Data Engine", engineDescription: "데이터를 정리하고 의사결정 인사이트를 찾습니다.", href: "/my/data", icon: "database", tone: "blue", implementationStatus: "backend_pending" },
  { id: "business", quickStartLabel: "새 비즈니스 만들기", quickStartDescription: "아이디어를 실행 가능한 사업으로 설계하세요.", engineLabel: "Business Builder", engineDescription: "아이디어부터 수익화까지 사업 구조를 설계합니다.", href: "/my/business", icon: "briefcase", tone: "orange", implementationStatus: "backend_pending" },
] as const satisfies readonly WorkspaceFeature[];
