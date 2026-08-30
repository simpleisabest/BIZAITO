export const destinationTypes=["NEWS_ARTICLE","CONTENT","PRODUCT","SERVICE","COURSE","CENTER","EXPERT","PROJECT","LANDING_PAGE"] as const; export type DestinationType=typeof destinationTypes[number]; export type ThumbnailStatus="DRAFT"|"ACTIVE"|"EXPIRED"|"REVOKED";
export type ClickableThumbnail=Readonly<{thumbnailId:string;contentId:string;distributionId:string;channel:string;imageReference:string;destinationType:DestinationType;destinationUrl:string;trackingUrl:string;campaignToken:string;locale:string;status:ThumbnailStatus;createdAt:string;ownerMemberId:string}>;
const allowedHosts=["bizaito.com","www.bizaito.com","localhost"];
export function isSafeDestination(url:string){try{const parsed=new URL(url);return ["https:","http:"].includes(parsed.protocol)&&allowedHosts.includes(parsed.hostname);}catch{return false;}}
export function validateOpaqueCampaignToken(token:string){return /^[A-Za-z0-9_-]{16,128}$/.test(token);}
export function buildTrackingUrl(token:string,destination:string){if(!validateOpaqueCampaignToken(token)||!isSafeDestination(destination))return null;return `/api/track/thumbnail?token=${encodeURIComponent(token)}`;}
export function canMemberAccessThumbnail(ownerMemberId:string,requestingMemberId:string){return ownerMemberId===requestingMemberId;}
