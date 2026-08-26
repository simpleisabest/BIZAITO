export type ProfileShareInput = {
  displayName: string;
  bio?: string | null;
  publicProfileUrl: string;
  referralUrl?: string | null;
  shareType: "PROFILE_SHARE" | "REFERRAL_SHARE";
};

const BRAND_INTRO = "BIZAITO는 AI와 비즈니스 도구, 전문가와 기회를 연결하는 플랫폼입니다.";

export function createProfileShareMessage(input: ProfileShareInput) {
  const title = input.shareType === "REFERRAL_SHARE" ? "BIZAITO 초대 링크" : `${input.displayName}님의 BIZAITO 프로필`;
  const text = [
    input.shareType === "REFERRAL_SHARE" ? "BIZAITO에서 함께 시작해 보세요." : "BIZAITO에서 제 비즈니스 프로필을 공유합니다.",
    BRAND_INTRO,
    input.displayName,
    input.bio?.trim() || null,
    input.shareType === "REFERRAL_SHARE" ? "이 초대 링크를 통해 가입하면 추천으로 등록됩니다." : null,
  ].filter(Boolean).join("\n\n");
  return { title, text, url: input.shareType === "REFERRAL_SHARE" && input.referralUrl ? input.referralUrl : input.publicProfileUrl };
}
