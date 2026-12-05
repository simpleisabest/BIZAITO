"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { company } from "@/config/company";
import {
  buildAllManuscripts,
  countText,
  normalizeInput,
  type EbookInput,
  type EbookProject,
  type OutlineChapter,
} from "@/lib/studio/ebook";

const STORAGE_KEY = "bizaito.ebook.project.v1";

type Loaded = { input: EbookInput; outline: OutlineChapter[]; manuscripts: Record<number, string> };

function ManuscriptBody({ text, fallback }: { text: string; fallback: string }) {
  const lines = (text || fallback).split("\n");
  return (
    <div className="text-[15px] leading-8">
      {lines.map((line, index) => {
        const key = `${index}-${line.slice(0, 12)}`;
        if (line.startsWith("# ")) {
          return (
            <h2 className="mt-2 text-2xl font-black leading-snug" key={key}>
              {line.slice(2)}
            </h2>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h3 className="mt-6 text-lg font-bold" key={key}>
              {line.slice(3)}
            </h3>
          );
        }
        if (line.startsWith("- [ ] ")) {
          return (
            <p className="mt-1 flex gap-2 text-sm" key={key}>
              <span aria-hidden="true">☐</span>
              <span>{line.slice(6)}</span>
            </p>
          );
        }
        if (!line.trim()) return <div className="h-3" key={key} />;
        return (
          <p className="mt-1" key={key}>
            {line}
          </p>
        );
      })}
    </div>
  );
}

export default function EbookPrintPage() {
  const [book, setBook] = useState<Loaded | null>(null);
  const [isEmpty, setIsEmpty] = useState(false);

  useEffect(() => {
    // 저장소는 마운트 뒤에만 읽을 수 있다. 첫 페인트 뒤로 미룬다.
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          setIsEmpty(true);
          return;
        }
        const parsed = JSON.parse(raw) as Partial<EbookProject>;
        if (!parsed.input || !Array.isArray(parsed.outline)) {
          setIsEmpty(true);
          return;
        }
        const input = normalizeInput(parsed.input);
        setBook({
          input,
          outline: parsed.outline,
          manuscripts: parsed.manuscripts ?? buildAllManuscripts(parsed.outline, input),
        });
      } catch {
        setIsEmpty(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (isEmpty) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-16">
        <h1 className="text-2xl font-bold text-foreground">인쇄할 원고가 없습니다</h1>
        <p className="mt-3 text-sm leading-6 text-text-secondary">
          전자책 스튜디오에서 원고를 먼저 만들고 ‘인쇄용 PDF 만들기’를 눌러 주세요. 원고는 이
          브라우저에 저장됩니다.
        </p>
        <Link
          className="interactive-button mt-6 inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-primary bg-primary px-5 py-2.5 text-sm font-semibold text-white"
          href="/studio/ebook"
        >
          전자책 스튜디오로 이동
        </Link>
      </main>
    );
  }

  if (!book) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-16 text-sm text-text-secondary">
        원고를 불러오는 중입니다…
      </main>
    );
  }

  const total = Object.values(book.manuscripts).reduce((sum, text) => sum + countText(text).withoutSpaces, 0);

  return (
    <main className="min-w-0 bg-white">
      <div className="ebook-print-toolbar sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 print:hidden">
        <div>
          <p className="text-sm font-bold text-foreground">{book.input.title}</p>
          <p className="text-[11px] text-text-muted">
            인쇄 창에서 프린터를 ‘PDF로 저장’으로 바꾸면 PDF 파일이 됩니다.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            className="interactive-button inline-flex min-h-10 items-center rounded-[var(--radius-button)] border border-primary bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-hover"
            onClick={() => window.print()}
            type="button"
          >
            인쇄 · PDF 저장
          </button>
          <Link
            className="interactive-button inline-flex min-h-10 items-center rounded-[var(--radius-button)] border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-surface-subtle"
            href="/studio/ebook"
          >
            스튜디오로
          </Link>
        </div>
      </div>

      <article className="ebook-print-sheet mx-auto w-full max-w-[52rem] px-6 py-10 text-[#18243a] print:max-w-none print:px-0 print:py-0">
        <header className="ebook-print-cover flex min-h-[60vh] flex-col justify-between rounded-2xl bg-[linear-gradient(150deg,#123a8c_0%,#315dff_45%,#7a42e8_78%,#ff7a18_115%)] p-10 text-white print:min-h-[70vh] print:rounded-none">
          <p className="text-[11px] font-black tracking-[0.28em] text-white/70">
            {book.input.keyword.toUpperCase().slice(0, 30)}
          </p>
          <div>
            <h1 className="text-4xl font-black leading-tight">{book.input.title}</h1>
            {book.input.subtitle ? (
              <p className="mt-3 text-base font-semibold leading-7 text-white/85">{book.input.subtitle}</p>
            ) : null}
          </div>
          <div>
            <p className="text-sm font-bold">{book.input.author}</p>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-white/60">
              BIZAITO STUDIO · {book.outline.length} CHAPTERS · {total.toLocaleString("ko-KR")}자
            </p>
          </div>
        </header>

        <section className="mt-10" aria-labelledby="ebook-toc">
          <h2 className="text-2xl font-black" id="ebook-toc">
            목차
          </h2>
          <ol className="mt-4 space-y-2">
            {book.outline.map((chapter) => (
              <li className="flex gap-3 border-b border-[#e6eaf0] pb-2 text-sm" key={chapter.no}>
                <span className="w-6 shrink-0 font-black text-[#315dff]">{chapter.no}</span>
                <span className="font-semibold">{chapter.title}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs leading-6 text-[#697386]">
            이 책은 {book.input.audience}를 위해 만들었습니다. 약속하는 결과는 “{book.input.promise}”
            입니다. 발행 전에 사실 확인과 문장 다듬기를 마쳐 주세요.
          </p>
        </section>

        {book.outline.map((chapter) => (
          <section className="ebook-print-chapter mt-10 break-before-page" key={chapter.no}>
            <ManuscriptBody
              fallback={`# ${chapter.no}장. ${chapter.title}\n\n(원고를 아직 작성하지 않았습니다.)`}
              text={(book.manuscripts[chapter.no] ?? "").trim()}
            />
          </section>
        ))}

        <footer className="mt-12 border-t border-[#e6eaf0] pt-4 text-[11px] leading-6 text-[#697386]">
          <p>
            © {new Date().getFullYear()} {book.input.author}. 이 전자책은 BIZAITO STUDIO에서 작성한
            초안을 바탕으로 만들어졌습니다. 인용한 자료의 출처는 본문에 표시합니다.
          </p>
          <p className="mt-1">
            문의: {company.email} · {company.phone} · {company.legalName}
          </p>
        </footer>
      </article>
    </main>
  );
}
