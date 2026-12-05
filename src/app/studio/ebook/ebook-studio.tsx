"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { affiliatePolicy, calculateEarnings, formatKrw, formatRate } from "@/config/affiliate";
import {
  EBOOK_TARGET_CHARS,
  buildAllManuscripts,
  buildKmongPackage,
  buildManuscript,
  buildOutline,
  buildPreviewPayload,
  buildSnsScript,
  countText,
  decodePreview,
  defaultEbookInput,
  encodePreview,
  normalizeInput,
  slugifyBookTitle,
  toneName,
  totalManuscriptLength,
  type EbookInput,
  type EbookProject,
  type EbookTone,
} from "@/lib/studio/ebook";

const STORAGE_KEY = "bizaito.ebook.project.v1";

const toneOptions: { value: EbookTone; label: string; hint: string }[] = [
  { value: "friendly", label: "편안한 존댓말", hint: "처음 시작하는 독자에게 말 걸듯이" },
  { value: "expert", label: "전문가 톤", hint: "결론 → 근거 → 사례 순서로" },
  { value: "story", label: "경험담 톤", hint: "직접 겪은 일을 1인칭으로" },
];

const steps = [
  { no: 1, label: "설계", title: "키워드·타깃·목차" },
  { no: 2, label: "집필", title: "챕터별 원고" },
  { no: 3, label: "출간", title: "PDF·표지·홍보영상" },
  { no: 4, label: "판매", title: "스토어·크몽 패키지" },
] as const;

type StepNumber = (typeof steps)[number]["no"];

function readStoredProject(): EbookProject | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EbookProject>;
    if (!parsed.input || !Array.isArray(parsed.outline)) return null;
    return {
      input: normalizeInput(parsed.input),
      outline: parsed.outline,
      manuscripts: parsed.manuscripts ?? {},
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  }
}

export function EbookStudio() {
  const [step, setStep] = useState<StepNumber>(1);
  const [input, setInput] = useState<EbookInput>(defaultEbookInput);
  const [outline, setOutline] = useState(() => buildOutline(defaultEbookInput));
  const [manuscripts, setManuscripts] = useState<Record<number, string>>(() =>
    buildAllManuscripts(buildOutline(defaultEbookInput), defaultEbookInput),
  );
  const [activeChapter, setActiveChapter] = useState(1);
  const [hydrated, setHydrated] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    // 브라우저 저장소는 마운트 뒤에만 읽을 수 있다. 첫 페인트 뒤로 미뤄 하이드레이션을 유지한다.
    const timer = window.setTimeout(() => {
      const stored = readStoredProject();
      if (stored) {
        setInput(stored.input);
        setOutline(stored.outline);
        setManuscripts(stored.manuscripts);
        setActiveChapter(stored.outline[0]?.no ?? 1);
        setNotice("이 브라우저에 저장된 작업을 불러왔습니다.");
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const project: EbookProject = { input, outline, manuscripts, updatedAt: new Date().toISOString() };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch {
      /* 저장 공간이 없으면 화면 상태로만 유지한다. */
    }
  }, [hydrated, input, outline, manuscripts]);

  const totalChars = useMemo(() => totalManuscriptLength(manuscripts), [manuscripts]);
  const snsScript = useMemo(() => buildSnsScript(input), [input]);
  const kmong = useMemo(() => buildKmongPackage(input), [input]);
  const earnings = useMemo(() => calculateEarnings(input.price, 0, 1), [input.price]);
  const earningsWithAffiliate = useMemo(
    () => calculateEarnings(input.price, affiliatePolicy.defaultAffiliateRate, 1),
    [input.price],
  );

  const previewUrl = useMemo(() => {
    const payload = buildPreviewPayload(input, outline, manuscripts);
    return `/p/${slugifyBookTitle(input.title)}?preview=${encodePreview(payload)}`;
  }, [input, outline, manuscripts]);

  function update<K extends keyof EbookInput>(key: K, value: EbookInput[K]) {
    setInput((current) => ({ ...current, [key]: value }));
  }

  async function copy(label: string, text: string) {
    const ok = await copyToClipboard(text);
    setCopied(ok ? label : null);
    setNotice(ok ? `${label} 내용을 복사했습니다.` : "복사에 실패했습니다. 직접 선택해 복사해 주세요.");
    if (ok) window.setTimeout(() => setCopied(null), 2400);
  }

  function buildProject() {
    const normalized = normalizeInput(input);
    if (!normalized.keyword || !normalized.audience) {
      setFormError("키워드와 타깃 독자를 먼저 적어 주세요.");
      return;
    }
    const nextOutline = buildOutline(normalized);
    const nextManuscripts = buildAllManuscripts(nextOutline, normalized);
    setInput(normalized);
    setOutline(nextOutline);
    setManuscripts(nextManuscripts);
    setActiveChapter(nextOutline[0]?.no ?? 1);
    setFormError(null);
    setNotice("목차와 챕터 초안을 만들었습니다. 2단계에서 다듬어 주세요.");
    setStep(2);
  }

  function regenerateChapter(no: number) {
    const chapter = outline.find((item) => item.no === no);
    if (!chapter) return;
    setManuscripts((current) => ({ ...current, [no]: buildManuscript(chapter, input) }));
    setNotice(`${no}장 초안을 다시 만들었습니다.`);
  }

  function moveTo(next: StepNumber) {
    setStep(next);
    setNotice(null);
  }

  const active = outline.find((chapter) => chapter.no === activeChapter) ?? outline[0];
  const activeText = active ? manuscripts[active.no] ?? "" : "";
  const activeCount = countText(activeText);
  const filledChapters = outline.filter((chapter) => countText(manuscripts[chapter.no] ?? "").withoutSpaces >= 400).length;

  const snsPlain = useMemo(
    () =>
      [
        snsScript.title,
        ...snsScript.cuts.map(
          (cut) => `[${cut.time}] ${cut.scene}\n내레이션: ${cut.narration}\n자막: ${cut.caption}`,
        ),
      ].join("\n\n"),
    [snsScript],
  );

  const kmongPlain = useMemo(
    () =>
      [
        `상품명: ${kmong.productName}`,
        "",
        `한 줄 소개: ${kmong.summary}`,
        "",
        kmong.description,
        "",
        `태그: ${kmong.tags.map((tag) => `#${tag}`).join(" ")}`,
        "",
        "FAQ",
        ...kmong.faq.map((item) => `Q. ${item.question}\nA. ${item.answer}`),
        "",
        `AI 저작물 고지: ${kmong.aiNotice}`,
      ].join("\n"),
    [kmong],
  );

  return (
    <div className="min-w-0">
      <div className="rounded-[var(--radius-card)] border border-border bg-surface p-4 shadow-sm sm:p-6">
        <ol className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4">
          {steps.map((item) => {
            const isCurrent = step === item.no;
            return (
              <li key={item.no}>
                <button
                  className={`flex w-full min-w-0 items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                    isCurrent
                      ? "border-primary bg-primary-soft"
                      : "border-border bg-surface-subtle hover:border-primary/30"
                  }`}
                  onClick={() => moveTo(item.no)}
                  type="button"
                >
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-lg text-xs font-black ${
                      isCurrent ? "bg-primary text-white" : "bg-white text-text-muted"
                    }`}
                  >
                    {item.no}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-xs font-bold ${isCurrent ? "text-primary" : "text-text-secondary"}`}>
                      {item.label}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-text-muted">{item.title}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-muted">
          <span>
            원고 {filledChapters}/{outline.length}장 · 공백 제외 {totalChars.toLocaleString("ko-KR")}자
          </span>
          <span>입력하면 이 브라우저에 자동 저장됩니다</span>
        </div>
      </div>

      {notice ? (
        <p
          aria-live="polite"
          className="mt-3 rounded-xl border border-primary/20 bg-primary-soft px-4 py-2.5 text-sm font-semibold text-primary"
        >
          {notice}
        </p>
      ) : null}

      <div className="mt-4 rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm sm:p-7">
        {step === 1 ? (
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-secondary">STEP 01 · 설계</p>
                <h3 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
                  누구에게, 무엇을, 어떤 순서로 말할까요
                </h3>
              </div>
              <span className="text-xs font-semibold text-text-muted">{toneName(input.tone)}</span>
            </div>

            <div className="mt-5 grid min-w-0 gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 sm:col-span-2">
                <span className="text-sm font-semibold text-foreground">책 제목</span>
                <input
                  className="border border-border-strong bg-surface px-3 text-sm text-foreground"
                  onChange={(event) => update("title", event.target.value)}
                  placeholder="예: AI로 시작하는 1인 쇼핑몰"
                  value={input.title}
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">부제 (선택)</span>
                <input
                  className="border border-border-strong bg-surface px-3 text-sm text-foreground"
                  onChange={(event) => update("subtitle", event.target.value)}
                  placeholder="표지에 들어갈 한 줄"
                  value={input.subtitle}
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">저자명</span>
                <input
                  className="border border-border-strong bg-surface px-3 text-sm text-foreground"
                  onChange={(event) => update("author", event.target.value)}
                  value={input.author}
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">핵심 키워드</span>
                <input
                  className="border border-border-strong bg-surface px-3 text-sm text-foreground"
                  onChange={(event) => update("keyword", event.target.value)}
                  placeholder="예: AI 쇼핑몰 자동화"
                  value={input.keyword}
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold text-foreground">타깃 독자</span>
                <input
                  className="border border-border-strong bg-surface px-3 text-sm text-foreground"
                  onChange={(event) => update("audience", event.target.value)}
                  placeholder="예: 퇴근 후 부업을 준비하는 직장인"
                  value={input.audience}
                />
              </label>
              <label className="grid gap-1.5 sm:col-span-2">
                <span className="text-sm font-semibold text-foreground">이 책이 약속하는 결과</span>
                <input
                  className="border border-border-strong bg-surface px-3 text-sm text-foreground"
                  onChange={(event) => update("promise", event.target.value)}
                  placeholder="예: 첫 달에 상품 30개를 자동 등록합니다"
                  value={input.promise}
                />
              </label>
            </div>

            <div className="mt-5 grid min-w-0 gap-4 sm:grid-cols-2">
              <fieldset className="min-w-0">
                <legend className="text-sm font-semibold text-foreground">문체</legend>
                <div className="mt-2 grid gap-2">
                  {toneOptions.map((option) => (
                    <label
                      className={`flex cursor-pointer items-start gap-2 rounded-xl border p-3 ${
                        input.tone === option.value ? "border-primary bg-primary-soft" : "border-border bg-surface"
                      }`}
                      key={option.value}
                    >
                      <input
                        checked={input.tone === option.value}
                        className="mt-0.5 size-4 shrink-0"
                        name="ebook-tone"
                        onChange={() => update("tone", option.value)}
                        type="radio"
                      />
                      <span>
                        <span className="block text-sm font-bold text-foreground">{option.label}</span>
                        <span className="mt-0.5 block text-xs leading-5 text-text-muted">{option.hint}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="min-w-0">
                <label className="block">
                  <span className="text-sm font-semibold text-foreground">챕터 수</span>
                  <span className="ml-2 text-sm font-bold text-primary">{input.chapters}장</span>
                  <input
                    className="mt-3 w-full accent-[#123a8c]"
                    max={12}
                    min={4}
                    onChange={(event) => update("chapters", Number(event.target.value))}
                    type="range"
                    value={input.chapters}
                  />
                  <span className="mt-1 flex justify-between text-[11px] text-text-muted">
                    <span>4장</span>
                    <span>12장</span>
                  </span>
                </label>
                <div className="mt-4 rounded-xl border border-border bg-surface-subtle p-3 text-xs leading-5 text-text-secondary">
                  목차와 원고는 입력한 키워드·타깃·약속으로 만든 <strong className="text-foreground">초안</strong>
                  입니다. 발행 전에 사실 확인과 문장 다듬기를 해 주세요.
                </div>
              </div>
            </div>

            {formError ? (
              <p className="mt-4 rounded-xl border border-error/30 bg-error-soft px-4 py-2.5 text-sm font-semibold text-error">
                {formError}
              </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button
                className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-primary bg-primary px-6 py-3 text-sm font-bold text-white hover:bg-primary-hover"
                onClick={buildProject}
                type="button"
              >
                ① 목차 만들고 원고 쓰기
              </button>
              <button
                className="interactive-button inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                onClick={() => setStep(2)}
                type="button"
              >
                이미 만든 목차 그대로 보기
              </button>
            </div>
          </div>
        ) : null}

        {step === 2 && active ? (
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-[0.14em] text-secondary">STEP 02 · 집필</p>
                <h3 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">챕터별 원고와 분량</h3>
              </div>
              <button
                className="text-xs font-semibold text-primary hover:text-primary-hover"
                onClick={() => {
                  setManuscripts(buildAllManuscripts(outline, input));
                  setNotice("전체 챕터 초안을 다시 만들었습니다.");
                }}
                type="button"
              >
                전체 초안 다시 만들기
              </button>
            </div>

            <div className="mt-5 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
              <ol className="grid min-w-0 gap-1.5 self-start overflow-hidden">
                {outline.map((chapter) => {
                  const count = countText(manuscripts[chapter.no] ?? "").withoutSpaces;
                  const isActive = chapter.no === active.no;
                  return (
                    <li key={chapter.no}>
                      <button
                        aria-current={isActive ? "true" : undefined}
                        className={`flex w-full min-w-0 items-center gap-2 rounded-xl border px-3 py-2 text-left ${
                          isActive
                            ? "border-primary bg-primary-soft"
                            : "border-border bg-surface hover:border-primary/30"
                        }`}
                        onClick={() => setActiveChapter(chapter.no)}
                        type="button"
                      >
                        <span className="grid size-6 shrink-0 place-items-center rounded-md bg-white text-[11px] font-black text-text-muted">
                          {chapter.no}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-bold text-foreground">{chapter.title}</span>
                          <span className="mt-0.5 block text-[11px] text-text-muted">
                            {count.toLocaleString("ko-KR")}자
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 text-sm font-bold text-foreground">
                    {active.no}장 · {active.title}
                  </p>
                  <button
                    className="text-xs font-semibold text-secondary hover:text-secondary-hover"
                    onClick={() => regenerateChapter(active.no)}
                    type="button"
                  >
                    이 장 초안 다시 만들기
                  </button>
                </div>
                <p className="mt-1 text-xs leading-5 text-text-muted">이 장의 목표: {active.goal}</p>

                <textarea
                  className="mt-3 min-h-[22rem] w-full border border-border-strong bg-surface px-3 py-3 text-sm leading-7 text-foreground"
                  onChange={(event) =>
                    setManuscripts((current) => ({ ...current, [active.no]: event.target.value }))
                  }
                  value={activeText}
                />

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                  <span>
                    공백 포함 <strong className="text-foreground">{activeCount.withSpaces.toLocaleString("ko-KR")}</strong>자
                  </span>
                  <span>
                    공백 제외 <strong className="text-foreground">{activeCount.withoutSpaces.toLocaleString("ko-KR")}</strong>자
                  </span>
                  <span>문단 {activeCount.paragraphs}개</span>
                  <span className="text-text-muted">목표 약 {EBOOK_TARGET_CHARS.toLocaleString("ko-KR")}자</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                  <div
                    className="h-full rounded-full bg-brand-gradient"
                    style={{ width: `${Math.min(100, Math.round((activeCount.withoutSpaces / EBOOK_TARGET_CHARS) * 100))}%` }}
                  />
                </div>

                <ul className="mt-4 grid gap-1.5 sm:grid-cols-3">
                  {active.points.map((point) => (
                    <li className="rounded-lg bg-surface-subtle px-2.5 py-1.5 text-[11px] font-semibold text-text-secondary" key={point}>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex justify-between gap-2">
              <button
                className="interactive-button inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                onClick={() => moveTo(1)}
                type="button"
              >
                ← 설계로
              </button>
              <button
                className="interactive-button inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-primary bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-hover"
                onClick={() => moveTo(3)}
                type="button"
              >
                ③ 출판 파일 만들기 →
              </button>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-secondary">STEP 03 · 출간</p>
            <h3 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">PDF·표지·출판 페이지·홍보영상</h3>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              표지를 확인하고 인쇄용 PDF를 만들고, 개인 출판 페이지와 릴스·쇼츠 대본까지 한 번에 준비합니다.
            </p>

            <div className="mt-5 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
              <div className="min-w-0">
                <div className="relative overflow-hidden rounded-xl bg-[linear-gradient(150deg,#123a8c_0%,#315dff_45%,#7a42e8_78%,#ff7a18_115%)] p-5 text-white shadow-lg">
                  <p className="text-[10px] font-black tracking-[0.24em] text-white/70">
                    {input.keyword.toUpperCase().slice(0, 26)}
                  </p>
                  <p className="mt-8 text-2xl font-black leading-tight">{input.title}</p>
                  {input.subtitle ? (
                    <p className="mt-2 text-xs font-semibold leading-5 text-white/80">{input.subtitle}</p>
                  ) : null}
                  <p className="mt-10 text-xs font-bold text-white/90">{input.author}</p>
                  <p className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-white/60">
                    BIZAITO STUDIO · PDF
                  </p>
                  <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-white/10 blur-2xl" />
                </div>
                <p className="mt-2 text-center text-[11px] text-text-muted">표지 미리보기 · {input.chapters}장</p>

                <div className="mt-4 grid gap-2">
                  <button
                    className="interactive-button inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                    onClick={() => window.open("/studio/ebook/print", "_blank", "noopener,noreferrer")}
                    type="button"
                  >
                    인쇄용 PDF 만들기
                    <span aria-hidden="true">↗</span>
                  </button>
                  <a
                    className="interactive-button inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-button)] border border-primary bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-hover"
                    href={previewUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    개인 출판 페이지 미리보기
                    <span aria-hidden="true">↗</span>
                  </a>
                  <button
                    className="text-xs font-semibold text-text-secondary underline-offset-2 hover:underline"
                    onClick={() => copy("출판 페이지 링크", previewUrl)}
                    type="button"
                  >
                    {copied === "출판 페이지 링크" ? "복사됨 ✓" : "미리보기 링크 복사"}
                  </button>
                </div>
              </div>

              <div className="min-w-0">
                <div className="rounded-xl border border-border bg-surface-subtle p-4">
                  <p className="text-sm font-bold text-foreground">PDF로 내보내는 방법</p>
                  <ol className="mt-2 space-y-1 text-xs leading-5 text-text-secondary">
                    <li>1. ‘인쇄용 PDF 만들기’를 누르면 인쇄 전용 페이지가 새 창에서 열립니다.</li>
                    <li>2. 인쇄 창에서 대상 프린터를 ‘PDF로 저장’으로 바꿉니다.</li>
                    <li>3. 여백(A4)과 배율 100%를 확인하고 저장합니다.</li>
                  </ol>
                  <p className="mt-2 text-[11px] leading-5 text-text-muted">
                    개인 출판 페이지 주소는 <code className="rounded bg-white px-1">/p/{slugifyBookTitle(input.title)}</code>{" "}
                    형태로 만들 예정입니다. 미리보기 링크는 아직 공개되지 않은 상태를 보여줍니다.
                  </p>
                </div>

                <div className="mt-4 rounded-xl border border-border bg-surface p-4">
                  <p className="text-sm font-bold text-foreground">출판 페이지에 들어갈 내용</p>
                  <dl className="mt-2 grid gap-1.5 text-xs leading-5 sm:grid-cols-[6rem_minmax(0,1fr)]">
                    <dt className="font-semibold text-text-muted">제목</dt>
                    <dd className="text-foreground">{input.title}</dd>
                    <dt className="font-semibold text-text-muted">부제</dt>
                    <dd className="text-text-secondary">{input.subtitle || "—"}</dd>
                    <dt className="font-semibold text-text-muted">저자</dt>
                    <dd className="text-text-secondary">{input.author}</dd>
                    <dt className="font-semibold text-text-muted">목차</dt>
                    <dd className="text-text-secondary">{outline.length}장</dd>
                    <dt className="font-semibold text-text-muted">본문</dt>
                    <dd className="text-text-secondary">공백 제외 {totalChars.toLocaleString("ko-KR")}자</dd>
                  </dl>
                  {(() => {
                    const payload = decodePreview(previewUrl.split("preview=")[1] ?? "");
                    return payload ? (
                      <p className="mt-3 rounded-lg bg-surface-subtle p-3 text-[11px] leading-5 text-text-muted">
                        미리보기 첫 문단: {payload.x.slice(0, 90)}…
                      </p>
                    ) : null;
                  })()}
                </div>
              </div>
            </div>

            <div className="mt-8" id="sns">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold tracking-[0.14em] text-secondary">SNS PROMOTION</p>
                  <h4 className="mt-1 text-lg font-bold text-foreground">릴스·쇼츠 홍보영상 대본 · 컷 구성</h4>
                  <p className="mt-1 text-xs text-text-muted">
                    {snsScript.totalSeconds}초 세로 영상 기준 · 내레이션과 자막을 그대로 촬영에 쓸 수 있습니다.
                  </p>
                </div>
                <button
                  className="interactive-button inline-flex min-h-10 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
                  onClick={() => copy("SNS 대본", snsPlain)}
                  type="button"
                >
                  {copied === "SNS 대본" ? "복사됨 ✓" : "대본 전체 복사"}
                </button>
              </div>

              <ol className="mt-3 grid gap-2">
                {snsScript.cuts.map((cut) => (
                  <li className="min-w-0 rounded-xl border border-border bg-surface p-3" key={cut.no}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-secondary-soft px-2.5 py-0.5 text-[11px] font-bold text-secondary">
                        CUT {cut.no}
                      </span>
                      <span className="text-[11px] font-bold text-text-muted">{cut.time}</span>
                      <span className="text-[11px] text-text-secondary">{cut.scene}</span>
                    </div>
                    <p className="mt-2 text-sm font-semibold leading-6 text-foreground">“{cut.narration}”</p>
                    <p className="mt-1 text-xs text-text-muted">자막 · {cut.caption}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 flex justify-between gap-2">
              <button
                className="interactive-button inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                onClick={() => moveTo(2)}
                type="button"
              >
                ← 원고로
              </button>
              <button
                className="interactive-button inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-primary bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-hover"
                onClick={() => moveTo(4)}
                type="button"
              >
                ④ 판매 준비 →
              </button>
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-secondary">STEP 04 · 판매</p>
            <h3 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
              BIZAITO 스토어 입점 미리보기 · 크몽 등록 패키지
            </h3>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              가격을 정하면 판매 수수료 {formatRate(affiliatePolicy.platformFeeRate)}(PG 포함)를 뺀 정산 예상액을
              보여드립니다. 크몽에 올릴 상품명·소개·태그·FAQ·AI 저작물 고지는 그대로 복사해 쓸 수 있습니다.
            </p>

            <div className="mt-5 grid min-w-0 gap-4 lg:grid-cols-2">
              <div className="min-w-0 rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-foreground">BIZAITO 스토어 입점 미리보기</p>
                  <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-[11px] font-bold text-warning">
                    결제 연동 전
                  </span>
                </div>

                <div className="mt-3 flex min-w-0 gap-3 rounded-xl border border-border bg-surface-subtle p-3">
                  <div className="grid w-20 shrink-0 place-items-center rounded-lg bg-[linear-gradient(150deg,#123a8c,#7a42e8)] p-2 text-center text-[9px] font-black leading-3 text-white">
                    {input.title.slice(0, 30)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground">{input.title}</p>
                    <p className="mt-0.5 text-[11px] text-text-muted">
                      {input.author} · PDF · {input.chapters}장
                    </p>
                    <p className="mt-1 text-xs font-semibold text-text-secondary">{kmong.summary}</p>
                  </div>
                </div>

                <label className="mt-3 grid gap-1.5">
                  <span className="text-xs font-semibold text-foreground">판매가 (원)</span>
                  <input
                    className="border border-border-strong bg-surface px-3 text-sm text-foreground"
                    min={1000}
                    onChange={(event) => update("price", Number(event.target.value))}
                    step={1000}
                    type="number"
                    value={input.price}
                  />
                </label>

                <dl className="mt-3 grid gap-1.5 rounded-xl bg-surface-subtle p-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-text-secondary">구매자 결제액</dt>
                    <dd className="font-bold text-foreground">{formatKrw(earnings.gross)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-text-secondary">플랫폼 수수료 {formatRate(affiliatePolicy.platformFeeRate)} (PG 포함)</dt>
                    <dd className="font-bold text-error">-{formatKrw(earnings.platformFee)}</dd>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-border pt-1.5">
                    <dt className="font-semibold text-foreground">제휴 파트너 없음 · 판매자 정산</dt>
                    <dd className="font-black text-foreground">{formatKrw(earnings.sellerNet)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-text-secondary">
                      제휴 {formatRate(affiliatePolicy.defaultAffiliateRate)} 붙는 경우 · 파트너 수수료
                    </dt>
                    <dd className="font-bold text-foreground">{formatKrw(earningsWithAffiliate.affiliateGross)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-text-secondary">
                      제휴 {formatRate(affiliatePolicy.defaultAffiliateRate)} 붙는 경우 · 판매자 정산
                    </dt>
                    <dd className="font-black text-foreground">{formatKrw(earningsWithAffiliate.sellerNet)}</dd>
                  </div>
                </dl>
                <p className="mt-2 text-[11px] leading-5 text-text-muted">
                  제휴 요율은 판매자가 상품별로 정합니다. 위 {formatRate(affiliatePolicy.defaultAffiliateRate)}는
                  계산 예시이며, 자세한 계산은{" "}
                  <Link className="font-semibold text-primary hover:text-primary-hover" href="/affiliate">
                    제휴 마켓
                  </Link>
                  에서 확인하세요.
                </p>
              </div>

              <div className="min-w-0 rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-foreground">크몽 등록 패키지</p>
                  <button
                    className="interactive-button inline-flex min-h-9 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-3 text-[11px] font-semibold text-foreground hover:bg-surface-subtle"
                    onClick={() => copy("크몽 패키지", kmongPlain)}
                    type="button"
                  >
                    {copied === "크몽 패키지" ? "복사됨 ✓" : "전체 복사"}
                  </button>
                </div>

                <div className="mt-3 space-y-3 text-xs leading-6">
                  <div>
                    <p className="font-bold text-text-muted">상품명</p>
                    <p className="text-foreground">{kmong.productName}</p>
                  </div>
                  <div>
                    <p className="font-bold text-text-muted">한 줄 소개</p>
                    <p className="text-text-secondary">{kmong.summary}</p>
                  </div>
                  <div>
                    <p className="font-bold text-text-muted">태그</p>
                    <p className="flex flex-wrap gap-1">
                      {kmong.tags.map((tag) => (
                        <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-[11px] font-semibold text-text-secondary" key={tag}>
                          #{tag}
                        </span>
                      ))}
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-text-muted">FAQ</p>
                    <ul className="mt-1 space-y-1.5">
                      {kmong.faq.map((item) => (
                        <li className="rounded-lg bg-surface-subtle p-2" key={item.question}>
                          <p className="font-semibold text-foreground">Q. {item.question}</p>
                          <p className="mt-0.5 text-text-secondary">A. {item.answer}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-border bg-surface-subtle p-2">
                    <p className="font-bold text-text-muted">AI 저작물 고지</p>
                    <p className="mt-0.5 text-text-secondary">{kmong.aiNotice}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-border bg-surface-subtle p-4 text-xs leading-6 text-text-secondary">
              <p className="font-bold text-foreground">다음에 필요한 것</p>
              <p className="mt-1">
                BIZAITO 스토어 입점은 계정 연결 후 상품 등록 → 검토 → 공개 순서로 진행됩니다. 지금은
                미리보기와 패키지 준비까지이며, 결제·정산은 MARKET 결제 기능이 열린 뒤 시작합니다.
                크몽에는 지금 바로 등록할 수 있습니다.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  className="interactive-button inline-flex min-h-10 items-center rounded-[var(--radius-button)] border border-primary bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-hover"
                  href="/seller"
                >
                  스토어 입점 안내
                </Link>
                <a
                  className="interactive-button inline-flex min-h-10 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
                  href={previewUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  출판 페이지 미리보기
                </a>
                <button
                  className="interactive-button inline-flex min-h-10 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
                  onClick={() => window.open("/studio/ebook/print", "_blank", "noopener,noreferrer")}
                  type="button"
                >
                  PDF 만들기
                </button>
              </div>
            </div>

            <div className="mt-6 flex justify-between gap-2">
              <button
                className="interactive-button inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                onClick={() => moveTo(3)}
                type="button"
              >
                ← 출간으로
              </button>
              <button
                className="interactive-button inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-subtle"
                onClick={() => moveTo(1)}
                type="button"
              >
                처음부터 다시
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <p className="mt-3 text-xs leading-5 text-text-muted">
        작업 내용은 이 브라우저에만 저장됩니다. 다른 기기와 공유하려면 PDF로 내보내거나 출판
        페이지 주소를 복사해 두세요.
      </p>
    </div>
  );
}
