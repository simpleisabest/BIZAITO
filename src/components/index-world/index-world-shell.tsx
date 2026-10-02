import Link from "next/link";
import type { ReactNode } from "react";

import { indexCountryRegistry, localizedCountryName, type IndexCountry } from "@/lib/index-world/countries";
import { indexWorldLocaleRegistry, indexWorldLocales, type IndexWorldLocale } from "@/lib/index-world/locales";
import { indexCountryPath } from "@/lib/index-world/routing";

export function IndexWorldShell({ children, country, locale }: { children: ReactNode; country: IndexCountry; locale: IndexWorldLocale }) {
  const countryPath = indexCountryPath(locale, country.slug);
  return (
    <div className="min-h-[100dvh] bg-[#f5f8f7] text-[#12231f]">
      <header className="border-b border-[#cbd9d5] bg-white">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center gap-5 px-4 sm:px-6 lg:px-8">
          <Link className="shrink-0 leading-none" href={countryPath}>
            <span className="block text-[0.65rem] font-bold tracking-[0.2em] text-[#287565]">BIZAITO DATA</span>
            <span className="mt-1 block text-lg font-black tracking-[-0.04em]">INDEX WORLD™</span>
          </Link>
          <nav aria-label="INDEX WORLD" className="ml-auto hidden items-center gap-5 text-sm font-semibold md:flex">
            <Link href={`${countryPath}#regions`}>Regions</Link>
            <Link href={`${countryPath}#rankings`}>Rankings</Link>
            <Link href={`${countryPath}#compare`}>Compare</Link>
            <Link href={`${countryPath}#sources`}>Sources</Link>
          </nav>
          <details className="relative ml-auto md:ml-0">
            <summary className="cursor-pointer list-none rounded-full border border-[#9cb8b1] bg-white px-3 py-2 text-sm font-bold text-[#205f52] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#287565]">
              {indexWorldLocaleRegistry[locale].label}
            </summary>
            <div className="absolute right-0 z-30 mt-2 grid max-h-80 w-56 overflow-auto rounded-2xl border border-[#cbd9d5] bg-white p-2 shadow-[0_16px_40px_rgba(22,73,61,0.12)]">
              {indexWorldLocales.map((item) => <Link className="rounded-xl px-3 py-2 text-sm hover:bg-[#e8f3f0]" href={indexCountryPath(item, country.slug)} key={item}>{indexWorldLocaleRegistry[item].label}</Link>)}
            </div>
          </details>
        </div>
      </header>
      {children}
      <footer className="border-t border-[#cbd9d5] bg-white">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-8 text-sm text-[#49635c] sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
          <div><p className="font-black text-[#12231f]">INDEX WORLD™</p><p className="mt-1">Official data, clear sources, reusable answers.</p></div>
          <p>Operated by BIZAITO</p>
        </div>
      </footer>
    </div>
  );
}

export function CountryEntry({ locale }: { locale: IndexWorldLocale }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {indexCountryRegistry.map((item) => item.status === "ACTIVE" ? (
        <Link className="rounded-2xl border border-[#8db2a9] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#287565]" href={indexCountryPath(locale, item.slug)} key={item.id}>
          <span className="text-xs font-bold text-[#287565]">AVAILABLE</span><strong className="mt-2 block text-lg">INDEX {item.id}</strong><span className="mt-1 block text-sm text-[#49635c]">{localizedCountryName(item, locale)}</span>
        </Link>
      ) : (
        <div aria-disabled="true" className="rounded-2xl border border-[#d8e2df] bg-[#eef3f1] p-4 text-[#6d807b]" key={item.id}>
          <span className="text-xs font-bold">PLANNED</span><strong className="mt-2 block text-lg">INDEX {item.id}</strong><span className="mt-1 block text-sm">Not published</span>
        </div>
      ))}
    </div>
  );
}
