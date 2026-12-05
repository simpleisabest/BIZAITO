/**
 * 빌드 타임 정적 사전 등록소.
 *
 * 새 언어를 추가할 때: `src/dictionaries/{code}.json`을 만들고 아래 catalogs에 한 줄 등록한다.
 * 번역이 없는 로케일은 엔진이 영어(en)로 안전하게 폴백한다.
 */
import type { MessageInput } from "../engine";
import ar from "./ar.json";
import de from "./de.json";
import en from "./en.json";
import es from "./es.json";
import fr from "./fr.json";
import it from "./it.json";
import ja from "./ja.json";
import ko from "./ko.json";
import pt from "./pt.json";
import ru from "./ru.json";
import zhCN from "./zh-CN.json";
import zhTW from "./zh-TW.json";

/** 기준 사전(영어). 모든 키의 원본이며 폴백 대상이다. */
export const baseMessages: MessageInput = en;

/** 번역이 실제로 들어 있는 로케일 사전. 나머지 58개 언어는 영어로 폴백한다. */
export const catalogs: Readonly<Record<string, MessageInput>> = {
  ar,
  de,
  en,
  es,
  fr,
  it,
  ja,
  ko,
  pt,
  ru,
  "zh-CN": zhCN,
  "zh-TW": zhTW,
};

export const translatedLocales: readonly string[] = Object.keys(catalogs);

export function getMessages(locale: string): MessageInput | undefined {
  return catalogs[locale];
}
