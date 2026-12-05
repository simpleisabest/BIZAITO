import type { Metadata } from "next";

import { Container } from "@/components/ui";

import { EbookStudio } from "./ebook-studio";

const pageDescription =
  "키워드와 타깃만 정하면 목차 설계부터 챕터 원고 초안, 출판용 PDF, 개인 출판 페이지, 릴스·쇼츠 대본, BIZAITO 스토어·크몽 등록 패키지까지 4단계로 끝내는 전자책 스튜디오.";

export const metadata: Metadata = {
  alternates: { canonical: "/studio/ebook" },
  title: "전자책 ‘딸깍’ 스튜디오",
  description: pageDescription,
  openGraph: { description: pageDescription, title: "전자책 ‘딸깍’ 스튜디오 | BIZAITO" },
};

const stageCards = [
  { no: "01", title: "설계", line: "키워드·타깃·목차" },
  { no: "02", title: "집필", line: "챕터별 원고·분량" },
  { no: "03", title: "출간", line: "PDF·표지·출판 페이지·홍보영상" },
  { no: "04", title: "판매", line: "스토어 입점·크몽 패키지" },
] as const;

export default function EbookStudioPage() {
  return (
    <div className="min-w-0 bg-[linear-gradient(180deg,#eef2ff_0%,#ffffff_30%)] pb-16 sm:pb-20">
      <section className="pt-10 sm:pt-14">
        <Container>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-secondary">EBOOK STUDIO</p>
              <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                AI 배웠다면, 이젠 내 플랫폼도
                <br />
                <span className="bg-brand-gradient bg-clip-text text-transparent">
                  기획부터 출판·홍보까지 하나로
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
                4단계만 따라오세요. 목차를 만들고, 챕터별 원고 초안을 채우고, 출판용 PDF와 개인
                출판 페이지를 확인한 뒤, 스토어 입점과 크몽 등록 패키지까지 한 화면에서 준비합니다.
              </p>
            </div>

            <ol className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
              {stageCards.map((stage) => (
                <li className="rounded-xl border border-border bg-surface p-3" key={stage.no}>
                  <p className="text-[11px] font-black tracking-[0.14em] text-secondary">{stage.no}</p>
                  <p className="mt-1 text-sm font-bold text-foreground">{stage.title}</p>
                  <p className="mt-0.5 text-[11px] leading-4 text-text-muted">{stage.line}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section aria-labelledby="studio-wizard-title" className="mt-8 sm:mt-10">
        <Container>
          <h2 className="sr-only" id="studio-wizard-title">
            전자책 제작 마법사
          </h2>
          <EbookStudio />
        </Container>
      </section>
    </div>
  );
}
