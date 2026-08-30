export const disclosureTypes=["EDITORIAL","SPONSORED","PRESS_RELEASE","PARTNER_CONTENT"] as const; export type DisclosureType=typeof disclosureTypes[number];
export type ReporterDisclosure=Readonly<{disclosureId:string;articleId:string;reporterId:string;compensationReceived:boolean;compensationType:string|null;commercialRelationship:boolean;pressMaterialReceived:boolean;affiliateLinkPresent:boolean;declaredContentType:DisclosureType;declaredAt:string;updatedAt:string;attestationVersion:string;attestationAccepted:boolean}>;
const signals=[/가격|할인|쿠폰|구매|예약|신청|프로모션|협찬|광고/i,/https?:\/\//i,/최고|유일|압도적|무료 제공/i,/전화번호|문의하기|구매하기/i];
export function detectCommercialSignals(text:string){return signals.flatMap((s,i)=>s.test(text)?[i]:[]);}
export function commercialRiskScore(text:string){return Math.min(100,detectCommercialSignals(text).length*20);}
export function disclosureMismatch(disclosure:Pick<ReporterDisclosure,"declaredContentType"|"compensationReceived"|"commercialRelationship">,text:string){return disclosure.declaredContentType==="EDITORIAL"&&!disclosure.compensationReceived&&!disclosure.commercialRelationship&&commercialRiskScore(text)>=40;}
export function publicDisclosureLabel(type:DisclosureType){return type==="SPONSORED"?"광고·협찬":type==="PRESS_RELEASE"?"보도자료":type==="PARTNER_CONTENT"?"파트너 콘텐츠":null;}
export function canAutoPublishCommercial(){return false;}
