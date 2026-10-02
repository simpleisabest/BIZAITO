import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CountryEntry, IndexWorldShell } from "@/components/index-world/index-world-shell";
import { localizedCountryName } from "@/lib/index-world/countries";
import { buildCountryMetadata, breadcrumbJsonLd, placeJsonLd, serializeJsonLd } from "@/lib/index-world/seo";
import { canonicalIndexUrl, indexCountryPath, parseIndexWorldRoute } from "@/lib/index-world/routing";

type Params = Promise<{ locale: string; country: string }>;

const copy = {
  ko: { title: "대한민국을 숫자로 이해하세요", description: "공식 지역 데이터를 찾고 비교하고 인용할 수 있는 공개 데이터 서비스입니다.", search: "지역 또는 지표 검색", status: "공식 인구 데이터는 Phase 2에서 연결됩니다." },
  ja: { title: "韓国をデータで理解する", description: "地域の公式データを検索、比較、引用できる公開データサービスです。", search: "地域または指標を検索", status: "公式人口データは Phase 2 で接続されます。" },
  en: { title: "Understand Korea through official data", description: "Find, compare, share, and cite official regional data without an account.", search: "Search a region or indicator", status: "Official population data will be connected in Phase 2." },
} as const;

function localizedCopy(locale: string) { return copy[locale as keyof typeof copy] ?? copy.en; }

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, country: countrySlug } = await params; const route = parseIndexWorldRoute(locale, countrySlug);
  if (!route || route.country.status !== "ACTIVE") return { robots: { index: false, follow: false } };
  const text = localizedCopy(route.locale);
  return buildCountryMetadata({ country: route.country, locale: route.locale, title: `${text.title} | INDEX WORLD`, description: text.description });
}

export default async function IndexCountryPage({ params }: { params: Params }) {
  const { locale, country: countrySlug } = await params; const route = parseIndexWorldRoute(locale, countrySlug);
  if (!route || route.country.status !== "ACTIVE") notFound();
  const text = localizedCopy(route.locale); const countryName = localizedCountryName(route.country, route.locale); const canonical = canonicalIndexUrl(indexCountryPath(route.locale, route.country.slug));
  const schemas = [placeJsonLd({ name: countryName, url: canonical, countryCode: route.country.isoAlpha2 }), breadcrumbJsonLd([{ name: "INDEX WORLD", url: "https://index.bizaito.com/" }, { name: countryName, url: canonical }])];
  return (
    <IndexWorldShell country={route.country} locale={route.locale}>
      {schemas.map((schema, index) => <script dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} key={index} type="application/ld+json" />)}
      <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section className="grid min-w-0 items-end gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
          <div className="min-w-0"><p className="text-sm font-black tracking-[0.16em] text-[#287565]">INDEX {route.country.id}</p><h1 className="mt-4 max-w-4xl text-4xl font-black leading-[1.03] tracking-[-0.055em] sm:text-6xl">{text.title}</h1><p className="mt-5 max-w-2xl text-base leading-7 text-[#49635c]">{text.description}</p></div>
          <form aria-label={text.search} className="min-w-0 rounded-2xl border border-[#9cb8b1] bg-white p-3 shadow-[0_16px_40px_rgba(22,73,61,0.08)]" role="search"><label className="sr-only" htmlFor="index-search">{text.search}</label><div className="flex min-w-0 flex-col gap-2 min-[360px]:flex-row"><input className="min-w-0 flex-1 rounded-xl border border-[#cbd9d5] px-4 py-3" disabled id="index-search" placeholder={text.search} /><button className="shrink-0 rounded-xl bg-[#205f52] px-4 py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-70" disabled type="submit">Search</button></div><p className="px-1 pt-2 text-xs text-[#6d807b]">{text.status}</p></form>
        </section>
        <section className="mt-16" id="regions"><h2 className="text-2xl font-black tracking-[-0.03em]">Country network</h2><p className="mt-2 max-w-2xl text-[#49635c]">One contract supports each country. Only Korea is active in this phase.</p><div className="mt-6"><CountryEntry locale={route.locale} /></div></section>
        <section className="mt-16 grid gap-8 border-t border-[#cbd9d5] pt-10 md:grid-cols-2" id="rankings"><div><h2 className="text-2xl font-black tracking-[-0.03em]">Data foundation</h2><p className="mt-3 leading-7 text-[#49635c]">Region, indicator, observation, provenance, quality, connector, citation, and sharing contracts are ready for the first official population source.</p></div><div className="grid grid-cols-2 gap-3" id="compare">{["Regions", "Time series", "Rankings", "Compare", "Map", "Citation"].map((item) => <div className="rounded-xl border border-[#cbd9d5] bg-white p-4 text-sm font-bold" key={item}>{item}<span className="mt-2 block text-xs font-normal text-[#6d807b]">Contract ready</span></div>)}</div></section>
        <section className="mt-16 rounded-2xl bg-[#dfeeea] p-6 sm:p-8" id="sources"><h2 className="text-xl font-black">Source and quality first</h2><p className="mt-3 max-w-3xl leading-7 text-[#35574f]">INDEX WORLD does not invent missing statistics. Every published observation must retain its official source, reference period, license, version, and quality status.</p></section>
      </main>
    </IndexWorldShell>
  );
}
