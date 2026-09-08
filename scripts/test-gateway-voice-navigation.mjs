import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

test("public gateway keeps the official logo and voice-first promise", () => {
  const source = read("src/components/discovery/question-first-home.tsx");
  assert.match(source, /bizaito-logo-transparent\.png/);
  assert.match(source, /From AI to Business/);
  assert.match(source, /AI를 비즈니스로/);
  assert.match(source, /무엇을 하고 싶으세요\?/);
  assert.match(source, /VoiceInputButton/);
  assert.match(source, /www\.bizaito\.com/);
});

test("voice foundation uses browser speech recognition without persistence", () => {
  const source = read("src/components/voice/voice-input-button.tsx");
  assert.match(source, /SpeechRecognition/);
  assert.match(source, /webkitSpeechRecognition/);
  assert.match(source, /마이크 권한/);
  assert.match(source, /지원하지 않습니다/);
  assert.doesNotMatch(source, /fetch\(|supabase|localStorage|sessionStorage|MediaRecorder/);
});

test("member mobile navigation exposes the approved five destinations", () => {
  const source = read("src/components/my/member-bottom-navigation.tsx");
  for (const label of ["HOME", "BIZ", "BRAIN", "CHAT", "MY"]) assert.match(source, new RegExp(`\\["${label}"`));
  assert.match(source, /safe-area-inset-bottom/);
  assert.match(source, /aria-label=\{label\}/);
  assert.match(source, /bg-neutral-950 text-white/);
});

test("authenticated root reuses the existing personalized member home", () => {
  const source = read("src/app/page.tsx");
  assert.match(source, /if \(isAuthenticated\) redirect\("\/my"\)/);
});
