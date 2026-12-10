/**
 * 음성(마이크)으로 말한 홈페이지 주소를 진단 입력칸에 넣을 주소로 바꾼다.
 *
 * 2026-12-10 대표님 지시
 *  - 사장님이 "네이버 닷컴"처럼 소리 나는 대로 말해도 주소로 알아듣게 한다.
 *  - 띄어쓰기·쉼표·말끝 조사는 지우고, `.com`·`.co.kr`처럼 도메인 끝을 한글로 말한 경우를 바꾼다.
 *  - 알아듣지 못한 부분은 그대로 둔다(사장님이 직접 고칠 수 있게).
 *
 * 브라우저 음성 인식은 `ko-KR` 결과에서 "점"·"닷컴"·"케이알"처럼 소리를 그대로 적어 주는 일이 많다.
 * 예) "더블유 더블유 더블유 점 비자이토 점 컴" → www.비자이토.com (알파벳은 사장님이 고친다)
 *     "www 점 네오라 점 씨오 점 케이알" → www.neora.co.kr 형식
 */

/** 음성 인식 언어. 사장님·고객 모두 한국어로 말한다. */
export const VOICE_LANGUAGE = "ko-KR";

/** 도메인 끝을 한글로 말한 경우(긴 것부터 바꾼다). */
const SPOKEN_SUFFIXES: ReadonlyArray<readonly [RegExp, string]> = [
  [/(?:점|도트)?(?:씨오|시오)점(?:케이알|케알|크알|케이알)/g, ".co.kr"],
  [/(?:씨오|시오)(?:케이알|케알)/g, ".co.kr"],
  [/(?:점|도트)?(?:케이알|케알)/g, ".kr"],
  [/(?:닷|다|점)컴/g, ".com"],
  [/(?:닷|다|점)넷/g, ".net"],
  [/(?:닷|점)오알지|(?:닷|점)오알쥐/g, ".org"],
  [/(?:닷|점)비즈/g, ".biz"],
  [/(?:닷|점)인포/g, ".info"],
  [/(?:닷|점)아이오/g, ".io"],
  [/(?:닷|점)에이아이/g, ".ai"],
];

/** 말끝에 붙는 군더더기. 앞에서만 지운다(도메인 가운데 글자는 건드리지 않는다). */
const LEADING_NOISE = /^(?:홈페이지|사이트|주소|도메인)(?:는|은|가|이|를|의)?\s*/;
const TRAILING_NOISE = /\s*(?:이에요|예요|입니다|이요|요|라고|라고요|한번|좀|을|를|으로|로)\s*$/;

/**
 * 말로 한 주소를 입력칸에 넣을 주소로 정리한다.
 * - 띄어쓰기·쉼표 제거
 * - "더블유더블유더블유"·"쓰리더블유" → www
 * - "닷컴"·"다컴"·"점컴" → .com, "점 씨오 점 케이알"·"씨오케이알" → .co.kr, "점 케이알" → .kr, "점" → .
 */
export function spokenAddress(raw: string): string {
  let text = (raw ?? "").trim().toLowerCase();
  if (!text) return "";

  text = text.replace(LEADING_NOISE, "").replace(TRAILING_NOISE, "");

  // 띄어 쓴 소리와 쉼표는 붙인다.
  text = text.replace(/[\s,·]+/g, "");

  // www 를 소리로 부른 경우
  text = text
    .replace(/더블유더블유더블유|트리플더블유|쓰리더블유/g, "www")
    .replace(/더블유/g, "w");

  // 도메인 끝(긴 것부터)
  for (const [pattern, replacement] of SPOKEN_SUFFIXES) {
    text = text.replace(pattern, replacement);
  }

  // 남은 "점"·"도트"는 마침표로
  text = text.replace(/도트|점/g, ".");

  // "www비자이토.com"처럼 www 뒤 마침표가 사라진 경우를 살린다.
  text = text.replace(/(^|\/\/)www(?=[^.\/])/g, "$1www.");

  // 마침표 정리: 겹친 것, 앞뒤에 남은 것
  text = text.replace(/\.{2,}/g, ".").replace(/^\.+/, "").replace(/\.+$/, "");

  return text;
}

/** 입력칸에 넣어도 되는 모양인지(점이 있고, 가운데가 비어 있지 않은지) 가볍게 본다. */
export function looksLikeAddress(text: string): boolean {
  return /^[a-z0-9가-힣-]+(\.[a-z0-9가-힣-]+)+$/i.test(text);
}
