import type { Locale } from "./config";

export type CountryRecord = Readonly<{ countryCode: string; englishName: string; nativeName?: string; flag: string; defaultLanguage: string; supportedLanguages: readonly string[]; region: string; currencyCode?: string; enabled: boolean }>;

// ISO 3166-1 alpha-2 codes for the generally recognised 195-state baseline.
const countryCodes = "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN YE ZM ZW VA PS".split(" ") as readonly string[];

const names: Readonly<Record<string, string>> = {
  KR: "대한민국", US: "United States", GB: "United Kingdom", JP: "日本", CN: "中国", TW: "台灣", ES: "España", DE: "Deutschland", FR: "France", VN: "Việt Nam", BR: "Brasil", IN: "India", SA: "السعودية", CA: "Canada", CH: "Schweiz", IT: "Italia", AU: "Australia", SG: "Singapore"
};
const languageByCountry: Readonly<Record<string, readonly string[]>> = { KR: ["ko"], US: ["en"], GB: ["en"], JP: ["ja"], CN: ["zh-CN"], ES: ["es"], DE: ["de"], FR: ["fr"], VN: ["vi"], CA: ["en", "fr"], CH: ["de", "fr"], BR: ["pt", "en"], IN: ["en", "hi"], SA: ["ar", "en"] };
const regionByCountry: Readonly<Record<string, string>> = { KR: "Asia", JP: "Asia", CN: "Asia", IN: "Asia", US: "Americas", CA: "Americas", BR: "Americas", DE: "Europe", FR: "Europe", GB: "Europe", AU: "Oceania", ZA: "Africa" };

function flag(code: string) { return String.fromCodePoint(...code.split("").map((letter) => 127397 + letter.charCodeAt(0))); }
function englishName(code: string) { try { return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code; } catch { return code; } }

export const countryRegistry: readonly CountryRecord[] = countryCodes.map((countryCode) => {
  const langs = languageByCountry[countryCode] ?? ["en"];
  return { countryCode, englishName: englishName(countryCode), ...(names[countryCode] ? { nativeName: names[countryCode] } : {}), flag: flag(countryCode), defaultLanguage: langs[0], supportedLanguages: langs, region: regionByCountry[countryCode] ?? "Global", enabled: true };
});

export const activeCountryLocales = ["ko", "en", "ja", "zh-CN", "es", "de", "fr", "vi"] as const satisfies readonly Locale[];
export function findCountry(code: string | null | undefined) { return countryRegistry.find((country) => country.countryCode === code?.toUpperCase()) ?? countryRegistry.find((country) => country.countryCode === "KR")!; }
export function searchCountries(query: string) { const q = query.trim().toLocaleLowerCase(); if (!q) return countryRegistry; return countryRegistry.filter((country) => [country.countryCode, country.englishName, country.nativeName].filter(Boolean).some((value) => value!.toLocaleLowerCase().includes(q))); }
export function localeForCountry(country: CountryRecord, requested?: string) { const candidate = requested && country.supportedLanguages.includes(requested) ? requested : country.defaultLanguage; return (activeCountryLocales as readonly string[]).includes(candidate) ? candidate as Locale : "en"; }
