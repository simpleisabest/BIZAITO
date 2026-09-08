export const communityEventNames=["community_view","post_view","question_created","answer_created","comment_created","reaction","save","share","follow","question_solved","related_help_click","seller_os_click","signup_from_community"] as const;
export type CommunityEventName=typeof communityEventNames[number];
