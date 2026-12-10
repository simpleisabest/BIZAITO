import type { Metadata } from "next";
import Link from "next/link";

import { SelfServeActions } from "@/components/consult/self-serve-actions";
import { Container } from "@/components/ui";
import { affiliatePolicy, formatRate } from "@/config/affiliate";
import { company } from "@/config/company";
import { jsonLd } from "@/lib/seo/structured-data";

const pageDescription =
  "비자이토 이용 방법을 스스로 확인하는 자주 묻는 질문과 셀프 가이드. 회원가입, STORE, 클라우드템, 전자책 스튜디오, 제휴, 계정·개인정보까지 한곳에서 안내합니다. 비자이토는 100% 자동화로 운영하며 전화·카카오톡 상담을 받지 않습니다.";

export const metadata: Metadata = {
  alternates: { canonical: "/faq" },
  title: "자주 묻는 질문 · 이용 가이드",
  description: pageDescription,
  openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }], 
    description: pageDescription,
    title: "BIZAITO 자주 묻는 질문 · 이용 가이드",
    type: "website",
  },
};

const quickStart = [
  {
    step: "01",
    title: "무료 회원가입",
    line: "Google 또는 이메일로 1분 안에 가입합니다. 카카오톡·전화 확인은 받지 않습니다.",
    href: "/signup",
    cta: "회원가입",
  },
  {
    step: "02",
    title: "필요한 서비스에서 바로 시작",
    line: "STORE에서 솔루션을 살펴보고, 클라우드템 무료 체험과 전자책 스튜디오를 화면에서 바로 씁니다.",
    href: "/store",
    cta: "STORE 보기",
  },
  {
    step: "03",
    title: "결과 확인과 다음 단계",
    line: "체험 결과와 만든 결과물을 내 화면에서 확인하고, 다음 단계는 이 페이지의 안내대로 진행합니다.",
    href: "#guide",
    cta: "가이드 보기",
  },
] as const;

type FaqItem = { question: string; answer: string };

const faqGroups: ReadonlyArray<{
  id: string;
  title: string;
  description: string;
  items: readonly FaqItem[];
}> = [
  {
    id: "start",
    title: "시작하기 · 회원가입",
    description: "가입과 로그인, 운영 방식에 대한 가장 많이 묻는 질문입니다.",
    items: [
      {
        question: "비자이토는 100% 자동화로 운영되나요?",
        answer:
          "네. 비자이토는 화면에서 시작하고 확인하는 100% 셀프 자동화 서비스입니다. 전화 상담은 운영하지 않으며, 문의는 이메일·카카오톡 채널 ‘비자이토’·상품 1:1 채팅으로만 받습니다. 모든 이용은 회원가입 후 사이트 안에서 진행됩니다.",
      },
      {
        question: "전화나 카카오톡으로 물어볼 수는 없나요?",
        answer: `전화·카카오톡 상담은 받지 않습니다. 궁금한 점은 이 페이지의 질문과 각 서비스 페이지의 가이드에서 먼저 확인해 주세요. 화면 오류, 개인정보, 권리 침해처럼 글로 남겨야 하는 문의만 이메일(${company.email})로 보내면 확인 후 회신합니다.`,
      },
      {
        question: "회원가입은 어떻게 하나요?",
        answer:
          "Google 계정 또는 이메일로 가입합니다. Apple 로그인은 준비 중입니다. 가입 후에는 MY BIZAITO에서 계정과 이용 상태를 확인할 수 있습니다.",
      },
      {
        question: "회원가입과 이용에 돈이 드나요?",
        answer:
          "회원가입은 무료입니다. 클라우드템 무료 체험과 전자책 스튜디오의 초안 작성도 화면에서 바로 시작할 수 있습니다. STORE의 결제·주문 기능은 아직 열지 않았고, 유료 결제가 필요한 시점에는 화면에서 금액과 조건을 먼저 안내합니다.",
      },
      {
        question: "비밀번호를 잊었습니다.",
        answer:
          "로그인 화면의 '비밀번호 찾기'에서 가입한 이메일로 재설정 링크를 받을 수 있습니다. Google로 가입한 계정은 Google 계정의 비밀번호를 사용합니다.",
      },
    ],
  },
  {
    id: "store",
    title: "STORE · 디지털 스토어",
    description: "상품 탐색, 구매, 셀프 입점에 대한 안내입니다.",
    items: [
      {
        question: "STORE에서 바로 구매할 수 있나요?",
        answer:
          "네. BIZAITO가 직접 판매하는 전자책·세팅·강의는 스토어에서 포트원 V2 결제로 바로 구매하고, 파일은 결제 확인 후 내려받습니다. 외부에서 운영 중인 SaaS와 무료 앱은 카드의 공식 사이트에서 가입·이용하며, 가격과 조건은 그 사이트의 안내를 따릅니다.",
      },
      {
        question: "무료 상품도 있나요? 유료는 얼마부터인가요?",
        answer:
          "무료(0원) 상품은 바로 체험·다운로드하고, 유료 상품은 9,900원부터 판매합니다. 확인되지 않은 가격·후기·평점은 표시하지 않으며, 제공 기업의 공식 정보로 확인된 내용만 보여줍니다.",
      },
      {
        question: "SaaS를 입점시키고 싶습니다.",
        answer:
          "셀프 입점 센터(/seller)에서 상품명, 카테고리, 한 줄 소개, 상세 설명, 공식 URL 또는 파일, 판매자 이메일을 직접 입력하고 미리보기 후 바로 등록합니다. 신청·승인 대기가 없으며, 가격은 무료(0원) 또는 9,900원 이상만 등록할 수 있습니다.",
      },
      {
        question: "판매 수수료와 정산은 어떻게 되나요?",
        answer: `플랫폼 판매 수수료는 정률 ${formatRate(affiliatePolicy.platformFeeRate)}이며 PG 결제 수수료를 포함합니다. 구매 확정 후 ${affiliatePolicy.refundHoldDaysMin}~${affiliatePolicy.refundHoldDaysMax}일의 환불 대기 기간 뒤 취소·환불이 없는 건만 정산합니다. 제휴는 단층(1단계)만 운영합니다.`,
      },
    ],
  },
  {
    id: "cloudtem",
    title: "CLOUDTEM · AI 쇼핑몰",
    description: "무료 체험과 셀프 세팅 방법입니다.",
    items: [
      {
        question: "무료 체험은 정말 0원인가요?",
        answer:
          "네. 이 사이트의 무료 체험 링크로 클라우드템 AI 쇼핑몰을 0원으로 열어 볼 수 있습니다. 체험 단계에서는 먼저 결제를 요구하지 않습니다.",
      },
      {
        question: "세팅은 누가 도와주나요?",
        answer:
          "세팅도 셀프로 진행합니다. 무료 체험으로 쇼핑몰을 연 뒤, CLOUDTEM 페이지의 '셀프 세팅 가이드' 순서대로 상품군과 자동화 범위를 정하면 됩니다. 순서를 따라가다 막히면 이 페이지의 CLOUDTEM 질문을 먼저 확인해 주세요.",
      },
      {
        question: "신청서를 내면 어떻게 처리되나요?",
        answer:
          "CLOUDTEM 페이지의 온라인 신청서는 이름·연락처·이메일과 쇼핑몰 상태를 받아 접수합니다. 접수 내용은 영업일 기준 순서대로 확인하며, 전화 대신 적어 주신 이메일로 다음 안내를 보냅니다.",
      },
      {
        question: "어떤 상품이든 등록할 수 있나요?",
        answer:
          "아닙니다. 판매가 허용된 상품인지, 이미지와 문구의 권리가 문제없는지 확인이 필요합니다. 확인되지 않은 상품은 등록하지 않습니다.",
      },
      {
        question: "창업반은 어떻게 신청하나요?",
        answer:
          "클라우드템 창업반은 무료 체험과 셀프 세팅을 마친 분께 일정과 조건을 안내하는 심화 과정입니다. 안내가 열리면 CLOUDTEM 페이지와 이 페이지에서 신청 방법을 함께 공지합니다.",
      },
    ],
  },
  {
    id: "studio",
    title: "STUDIO · 전자책",
    description: "전자책 초안과 출판 패키지에 대한 안내입니다.",
    items: [
      {
        question: "전자책 스튜디오로 무엇을 만들 수 있나요?",
        answer:
          "키워드와 타깃, 약속을 입력하면 4단계로 목차, 챕터 원고 초안, PDF, 출판 페이지 미리보기, 릴스·쇼츠 대본, 크몽 등록용 패키지까지 만듭니다.",
      },
      {
        question: "만든 전자책을 비자이토에서 바로 팔 수 있나요?",
        answer:
          "아직 STORE 안에서 디지털 상품 결제는 열지 않았습니다. 지금은 PDF 저장과 출판 페이지 미리보기, 크몽 등록용 문구까지 만들 수 있고, 실제 판매 등록은 크몽 등 외부 플랫폼의 정책을 따릅니다.",
      },
      {
        question: "AI가 쓴 글을 그대로 올려도 되나요?",
        answer:
          "스튜디오가 만드는 것은 사람이 다듬는 초안입니다. 확인되지 않은 수치·후기·수상은 넣지 않으며, 공개 전에 사실관계와 권리를 직접 확인해 주세요.",
      },
    ],
  },
  {
    id: "affiliate",
    title: "AFFILIATE · 제휴",
    description: "제휴 링크, 수수료, 정산 기준입니다.",
    items: [
      {
        question: "제휴 링크는 언제 받을 수 있나요?",
        answer:
          "제휴 파트너 계정과 링크 발급 기능은 준비 중입니다. 지금은 AFFILIATE 페이지의 시뮬레이터와 홍보 키트로 수익 구조를 확인할 수 있고, 링크 발급이 열리면 회원 화면에서 직접 발급합니다.",
      },
      {
        question: "다단계 구조인가요?",
        answer:
          "아니요. 비자이토는 단층(1단계) 제휴만 운영합니다. 내가 직접 소개한 판매에 대해서만 수수료가 발생하며, 하위 조직 실적에 대한 보상은 없습니다.",
      },
      {
        question: "제휴 수수료율은 누가 정하나요?",
        answer: `판매자가 상품별로 정합니다. 플랫폼 수수료 ${formatRate(affiliatePolicy.platformFeeRate)}를 뺀 금액에서 제휴 수수료를 나누며, 실제 적용 요율은 상품 페이지에 표시합니다. 개인 파트너 지급액에는 ${formatRate(affiliatePolicy.withholdingTaxRate)} 원천징수가 적용됩니다.`,
      },
      {
        question: "정산은 언제 되나요?",
        answer: `구매 확정 후 ${affiliatePolicy.refundHoldDaysMin}~${affiliatePolicy.refundHoldDaysMax}일의 환불 대기 기간이 지나고 취소·환불이 없으면 에스크로에서 정산합니다.`,
      },
    ],
  },
  {
    id: "account",
    title: "계정 · 개인정보",
    description: "계정 관리와 개인정보 문의 방법입니다.",
    items: [
      {
        question: "회원 탈퇴는 어떻게 하나요?",
        answer:
          "로그인 후 MY BIZAITO의 설정 화면에서 탈퇴를 진행할 수 있습니다. 탈퇴하면 계정과 연결된 이용 정보가 삭제되며, 법령에 따라 보관해야 하는 기록은 정해진 기간만 보관합니다.",
      },
      {
        question: "개인정보 처리 내용을 확인하고 싶습니다.",
        answer:
          "개인정보처리방침에서 수집 항목, 이용 목적, 보관 기간, 파기 방법을 확인할 수 있습니다. 개인정보 열람·정정·삭제 요청은 이메일로 보내 주세요.",
      },
      {
        question: "사이트에 오류가 있거나 권리를 침해받았다면?",
        answer:
          "화면 주소와 발생 시각, 증상(또는 침해 내용)을 적어 이메일로 보내 주세요. 확인 후 회신하며, 필요한 경우 해당 게시물이나 링크를 먼저 내립니다.",
      },
      {
        question: "사업자 정보와 법적 고지는 어디서 보나요?",
        answer: `사업자 정보는 사이트 하단과 '고객지원' 페이지에 표시되어 있습니다. 상호 ${company.legalName}, 대표 ${company.representative}, 사업자등록번호 ${company.businessNumber}, 통신판매업 신고 ${company.mailOrderNumber}입니다. 이용약관과 개인정보처리방침은 '법적 고지' 페이지에서 확인할 수 있습니다.`,
      },
    ],
  },
];

const allFaqs: readonly FaqItem[] = faqGroups.flatMap((group) => group.items);

export default function FaqPage() {
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: allFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <div className="min-w-0 bg-background pb-24 sm:pb-16">
      <script
        dangerouslySetInnerHTML={{ __html: jsonLd(faqStructuredData) }}
        type="application/ld+json"
      />

      <section className="border-b border-border bg-[linear-gradient(180deg,#eef2ff_0%,#ffffff_60%)] pb-12 pt-12 sm:pb-16 sm:pt-16">
        <Container>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.18em] text-primary">FAQ &amp; SELF GUIDE</p>
              <h1 className="mt-3 break-keep text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-[2.9rem]">
                자주 묻는 질문으로
                <br />
                스스로 해결하고 바로 시작합니다
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
                비자이토는 <strong className="font-bold text-foreground">100% 셀프 자동화</strong>로
                운영됩니다. 전화·카카오톡 상담 없이, 회원가입부터 이용·정산까지 이 사이트 안에서
                이루어집니다. 대부분의 질문은 이 페이지에서 바로 해결됩니다.
              </p>
              <div className="mt-7">
                <SelfServeActions
                  primaryHref="/signup"
                  primaryLabel="무료 회원가입"
                  secondaryHref="#guide"
                  secondaryLabel="이용 가이드 보기"
                  size="lg"
                />
              </div>
              <p className="mt-4 text-xs leading-5 text-text-muted">
                법령상 안내가 필요한 문의(개인정보·권리 침해·오류 신고)는 이메일{" "}
                <a className="font-semibold text-primary hover:text-primary-hover" href={`mailto:${company.email}`}>
                  {company.email}
                </a>
                로 보내 주세요.
              </p>
            </div>

            <nav
              aria-label="질문 분류"
              className="min-w-0 rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-sm sm:p-6"
            >
              <p className="text-xs font-bold tracking-[0.14em] text-text-muted">QUESTION INDEX</p>
              <ul className="mt-3 grid gap-1.5">
                {faqGroups.map((group) => (
                  <li className="min-w-0" key={group.id}>
                    <Link
                      className="flex min-h-10 items-center justify-between gap-2 rounded-lg px-3 text-sm font-semibold text-text-secondary hover:bg-primary-soft hover:text-primary"
                      href={`#${group.id}`}
                    >
                      <span className="truncate">{group.title}</span>
                      <span className="shrink-0 text-xs font-bold text-text-muted">
                        {group.items.length}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </Container>
      </section>

      <section aria-labelledby="quick-start-title" className="border-b border-border bg-surface py-12 sm:py-14">
        <Container>
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[#c2410c]">START IN THREE STEPS</p>
            <h2 id="quick-start-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              처음이라면 이 순서로
            </h2>
          </div>
          <ol className="mt-6 grid min-w-0 gap-3 lg:grid-cols-3">
            {quickStart.map((item) => (
              <li
                className="flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-background p-5"
                key={item.step}
              >
                <p className="text-xs font-black tracking-[0.14em] text-[#c2410c]">{item.step}</p>
                <p className="mt-2 text-base font-bold text-foreground">{item.title}</p>
                <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">{item.line}</p>
                <Link
                  className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
                  href={item.href}
                >
                  {item.cta}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="faq-title" className="py-12 sm:py-16" id="guide">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-primary">QUESTIONS</p>
            <h2 id="faq-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              자주 묻는 질문
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary sm:text-base">
              서비스별로 정리했습니다. 질문을 눌러 답을 펼칠 수 있습니다.
            </p>
          </div>

          <div className="mt-8 grid gap-10">
            {faqGroups.map((group) => (
              <section aria-labelledby={`${group.id}-title`} className="scroll-mt-24" id={group.id} key={group.id}>
                <div className="max-w-3xl">
                  <h3 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl" id={`${group.id}-title`}>
                    {group.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-text-secondary">{group.description}</p>
                </div>

                <div className="mt-4 grid gap-2.5">
                  {group.items.map((faq) => (
                    <details
                      className="group rounded-[var(--radius-card)] border border-border bg-surface px-5 py-4 open:border-primary/30"
                      key={faq.question}
                    >
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-bold leading-6 text-foreground marker:hidden">
                        <span>{faq.question}</span>
                        <span
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 text-lg font-bold text-primary transition group-open:rotate-45"
                        >
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm leading-7 text-text-secondary">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="still-help-title" className="border-t border-border bg-surface py-12 sm:py-14">
        <Container>
          <div className="grid min-w-0 gap-6 rounded-[var(--radius-card)] border border-border bg-background p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div className="min-w-0">
              <h2 id="still-help-title" className="text-xl font-bold tracking-tight sm:text-2xl">
                여기서 해결되지 않았나요?
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
                전화 상담은 운영하지 않습니다. 화면에서 재현되는 오류나 개인정보·권리 관련
                문의는 아래 이메일로 보내면 순서대로 확인해 회신합니다. 서비스 이용 방법은 각
                서비스 페이지의 가이드에 이어서 정리되어 있습니다.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                <a className="font-semibold text-primary hover:text-primary-hover" href={`mailto:${company.email}`}>
                  {company.email}
                </a>
                <Link className="font-semibold text-text-secondary hover:text-primary" href="/contact">
                  고객지원 안내
                </Link>
                <Link className="font-semibold text-text-secondary hover:text-primary" href="/legal">
                  이용약관 · 개인정보처리방침
                </Link>
              </div>
            </div>
            <SelfServeActions primaryHref="/signup" primaryLabel="무료 회원가입" secondaryHref={null} />
          </div>
        </Container>
      </section>
    </div>
  );
}
