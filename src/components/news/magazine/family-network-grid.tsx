import { familySites, type FamilySite } from "@/config/family-sites";

/**
 * 글 하단 교차 홍보 그리드.
 *
 * - 이 글에 지정된 패밀리 사이트(familySiteIds)를 먼저 보여 주고, 이어서 전체 패밀리 네트워크를 보여 준다.
 * - 모든 카드는 실제로 운영 중인 서비스만 링크로 건다. (status === "live")
 * - 색은 각 서비스의 브랜드 컬러(family-sites.ts)를 쓴다.
 */
export function FamilyNetworkGrid({
  relatedIds = [],
  excludeIds = [],
}: {
  relatedIds?: readonly string[];
  /** 이 목록에 있는 사이트는 카드에서 뺀다. (매거진 글 하단은 오마이렌탈 제외) */
  excludeIds?: readonly string[];
}) {
  const related = new Set(relatedIds);
  const excluded = new Set(excludeIds);
  const ordered: FamilySite[] = [...familySites]
    .filter((site) => !excluded.has(site.id))
    .sort((a, b) => Number(related.has(b.id)) - Number(related.has(a.id)));
  const live = ordered.filter((site) => site.status === "live");
  const preparing = ordered.filter((site) => site.status !== "live");

  return (
    <section
      aria-labelledby="magazine-family"
      className="mt-12 overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-5 sm:p-6"
    >
      <p className="text-[10px] font-black tracking-[0.2em] text-orange-600">BIZAITO FAMILY NETWORK</p>
      <h2 className="mt-2 text-lg font-black tracking-tight text-slate-950" id="magazine-family">
        비자이토가 직접 만들고 운영하는 서비스
      </h2>
      <p className="mt-1.5 text-[13px] leading-6 text-slate-500">
        지금 보고 계신 비자이토를 포함해, 렌탈 비교·제작 스튜디오·마케팅 자동화·SEO 진단·무료 도구·트레이딩·게임까지
        같은 운영사가 기획·개발·운영합니다. 필요한 서비스로 바로 이동하세요.
      </p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {live.map((site) => {
          const isRelated = related.has(site.id);
          return (
            <li className="min-w-0" key={site.id}>
              <a
                className="group flex h-full flex-col rounded-2xl border bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.10)]"
                href={site.url}
                rel={site.sponsored ? "sponsored noopener noreferrer" : "noopener noreferrer"}
                style={{ borderColor: isRelated ? site.accent : "#e2e8f0" }}
                target="_blank"
              >
                <span className="flex items-start gap-2.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/family-icons/${site.id}.png`}
                      alt=""
                      width={32}
                      height={32}
                      className="h-8 w-8 object-contain drop-shadow-[0_1px_1px_rgba(15,23,42,0.10)]"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block break-keep text-sm font-black leading-5 text-slate-900">{site.name}</span>
                    <span className="mt-0.5 block truncate text-[10px] font-bold tracking-[0.12em] text-slate-400">
                      {site.nameEn}
                    </span>
                  </span>
                </span>
                <span className="mt-2.5 block text-xs leading-5 text-slate-500">{site.summary}</span>
                <span className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                    style={{ backgroundColor: `${site.accent}14`, color: site.accent }}
                  >
                    {site.tag}
                  </span>
                  <span
                    className="text-[11px] font-bold opacity-0 transition group-hover:opacity-100"
                    style={{ color: site.accent }}
                  >
                    바로가기 ↗
                  </span>
                </span>
                {site.sponsored ? (
                  <span className="mt-2 block text-[10px] leading-4 text-slate-400">
                    제휴(추천) 링크 · 신청 시 비자이토에 수수료가 지급될 수 있습니다.
                  </span>
                ) : null}
              </a>
            </li>
          );
        })}
        {preparing.map((site) => (
          <li className="min-w-0" key={site.id}>
            <div className="flex h-full flex-col rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-4">
              <span className="flex items-start gap-2.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center opacity-60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/family-icons/${site.id}.png`}
                    alt=""
                    width={32}
                    height={32}
                    className="h-8 w-8 object-contain grayscale-[35%]"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block break-keep text-sm font-black leading-5 text-slate-500">{site.name}</span>
                  <span className="mt-0.5 block truncate text-[10px] font-bold tracking-[0.12em] text-slate-400">
                    {site.nameEn}
                  </span>
                </span>
              </span>
              <span className="mt-2.5 block text-xs leading-5 text-slate-400">{site.summary}</span>
              <span className="mt-2 w-fit rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-amber-600">
                준비 중
              </span>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-4 border-t border-slate-200 pt-3 text-[11px] leading-5 text-slate-400">
        표시된 서비스는 모두 같은 운영사(비자이토)가 직접 기획·개발·운영합니다. 클라우드템만 제휴(추천) 링크입니다.
      </p>
    </section>
  );
}
