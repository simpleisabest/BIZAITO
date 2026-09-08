export const digitalOwnership = {
  questions: ["NFT 프로젝트를 시작하고 싶어요.", "NFT 컬렉션을 홍보하고 싶어요.", "NFT 시장을 분석해줘.", "NFT 프로젝트 홈페이지를 만들어줘.", "NFT 뉴스를 보고 싶어요.", "NFT Creator를 찾고 싶어요."],
  capabilityIds: ["projects", "expert", "site_preview", "blog", "news", "content", "marketing", "data", "academy", "market"],
  workflow: ["프로젝트 기획", "Brand", "Creator / Asset", "Project Page", "Site", "소개자료", "BLOG", "NEWS / PR", "SNS Content", "Community", "Campaign", "Marketplace Preparation", "Analytics"],
  informationScope: ["NFT 프로젝트 정보", "Collection 정보", "Creator Profile", "NEWS · BLOG · Research", "Education", "Analytics", "Community · Marketing"],
  secureScope: ["Wallet Connection", "Mint", "Smart Contract Deployment", "Buy / Sell", "On-chain Transaction", "Asset / Token Transfer"],
} as const;
