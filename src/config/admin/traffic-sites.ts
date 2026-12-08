/**
 * 커맨드 센터 접속 통계에 세우는 사이트 목록.
 *
 * - 푸터·소개에 쓰는 패밀리 목록(`family-sites.ts`)과 같은 출처를 쓴다. 새 사이트가 추가되면
 *   여기에도 자동으로 들어온다. (제휴 추천 링크인 클라우드템은 우리 사이트가 아니라서 뺀다.)
 * - 숨김 처리된 사이트(지원금365·꽃바로)도 대표님 화면에는 세운다. 커맨드 센터는 대표님만 본다.
 * - 니오라는 첫 화면에서 숨긴 사업자용 화면(/p·/studio)이 있는 사이트라 따로 넣는다.
 */

import { normalizeTrafficHost } from "../../lib/traffic/stats";
import { allFamilySites } from "../family-sites";

export type AdminTrafficSite = Readonly<{
  id: string;
  name: string;
  /** 통계의 사이트 키. `www.`를 뗀 호스트. */
  host: string;
  url: string | null;
  /** 대표님만 보는 화면이면 true(공개 목록에 없음). */
  ownerOnly?: boolean;
}>;

const extraSites: readonly AdminTrafficSite[] = [
  {
    id: "neora",
    name: "니오라",
    host: "neora.bizaito.com",
    url: "https://neora.bizaito.com",
    ownerOnly: true,
  },
];

function hostOf(url: string): string | null {
  try {
    return normalizeTrafficHost(new URL(url).hostname);
  } catch {
    return null;
  }
}

const familyTrafficSites: readonly AdminTrafficSite[] = allFamilySites
  .filter((site) => !site.sponsored)
  .flatMap((site) => {
    const host = hostOf(site.url);
    if (!host) return [];
    return [{ id: site.id, name: site.name, host, url: site.url, ownerOnly: Boolean(site.hidden) }];
  });

export const adminTrafficSites: readonly AdminTrafficSite[] = [
  ...familyTrafficSites,
  ...extraSites.filter((site) => !familyTrafficSites.some((known) => known.host === site.host)),
];

export const adminTrafficSiteByHost: ReadonlyMap<string, AdminTrafficSite> = new Map(
  adminTrafficSites.map((site) => [site.host, site]),
);

/** 기록 요청의 호스트가 우리 사이트인지. 등록된 호스트와 그 하위 도메인만 받는다. */
export function isKnownTrafficHost(host: string): boolean {
  const normalized = normalizeTrafficHost(host);
  if (!normalized) return false;
  if (adminTrafficSiteByHost.has(normalized)) return true;
  return adminTrafficSites.some((site) => normalized.endsWith(`.${site.host}`));
}

/** 사이트가 없으면 표시용 이름만 만든다. */
export function trafficSiteLabel(host: string): string {
  return adminTrafficSiteByHost.get(normalizeTrafficHost(host) ?? host)?.name ?? host;
}
