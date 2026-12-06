import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { FunnelFooter } from "@/components/layout/funnel-footer";
import { Container } from "@/components/ui";
import { company } from "@/config/company";
import { cloudtemReferralUrl } from "@/config/family-sites";

const pageDescription =
  "무료 체험 신청이 접수되었습니다. 아래 버튼으로 클라우드템 AI 쇼핑몰 0원 무료 체험을 바로 시작하세요.";

export const metadata: Metadata = {
  alternates: { canonical: "/cloudtem/trial/thanks" },
  description: pageDescription,
  robots: { follow: false, index: false },
  title: "신청 완료 · 클라우드템 무료 체험",
};

export default function CloudtemThanksPage() {
  return (
    <div className="min-w-0 bg-[#f8fbff] pb-16 sm:pb-20">
      <div className="border-b border-[#e2e8f0] bg-white">
        <Container className="flex min-h-16 flex-wrap items-center justify-between gap-2 py-1.5">
          <Logo />
          <p className="rounded-full border border-[#bae6fd] bg-[#f0f9ff] px-3 py-1 text-[11px] font-bold text-[#0369a1]">
            신청 접수 완료 · 100% 셀프 자동화
          </p>
        </Container>
      </div>

      <section className="pt-10 sm:pt-16">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <span
              aria-hidden="true"
              className="mx-auto grid size-16 place-items-center rounded-full bg-[#dcfce7] text-3xl font-black text-[#15803d]"
            >
              ✓
            </span>
            <p className="mt-5 text-xs font-bold tracking-[0.18em] text-[#0284c7]">APPLICATION COMPLETE</p>
            <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight text-[#0b2540] sm:text-4xl lg:text-5xl">
              신청 완료!
            </h1>
            <p className="mt-5 text-lg font-bold leading-8 text-[#0b2540] sm:text-xl">
              이제 아래 버튼으로
              <br className="sm:hidden" /> 클라우드템 <span className="text-[#0284c7]">0원 무료 체험</span>을
              바로 시작하세요
            </p>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#475569] sm:text-base">
              작성하신 신청서는 자동 접수되었습니다. 전화 연락은 드리지 않으며, 다음 안내는 적어
              주신 이메일로 보냅니다.
            </p>

            <div className="relative z-40 mt-8">
              <a
                className="interactive-button inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border border-[#0284c7] bg-[#0284c7] px-8 py-5 text-lg font-black text-white shadow-xl shadow-sky-600/25 hover:brightness-95 sm:w-auto sm:text-xl"
                href={cloudtemReferralUrl}
                rel="sponsored noopener noreferrer"
                target="_blank"
              >
                클라우드템 0원 무료 체험 시작하기
                <span aria-hidden="true">→</span>
              </a>
              <p className="mt-3 text-xs leading-5 text-[#64748b]">
                새 창에서 클라우드템 AI 쇼핑몰로 이동합니다. BIZAITO 추천(제휴) 링크이며, 링크를
                통해 가입하면 BIZAITO에 소정의 수수료가 지급될 수 있습니다.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="next-title" className="mt-12 sm:mt-16">
        <Container>
          <div className="mx-auto max-w-3xl">
            <h2 id="next-title" className="text-xl font-bold tracking-tight text-[#0b2540] sm:text-2xl">
              시작한 뒤에는 이 순서로
            </h2>
            <ol className="mt-5 grid min-w-0 gap-3">
              {[
                {
                  step: "01",
                  title: "0원 쇼핑몰 열기",
                  line: "위 버튼으로 클라우드템 AI 쇼핑몰을 무료로 열고, 내 쇼핑몰 화면을 확인합니다.",
                },
                {
                  step: "02",
                  title: "셀프 세팅 가이드 따라잡기",
                  line: "판매할 상품군과 자동화 범위를 정하는 순서가 FAQ에 정리되어 있습니다.",
                  href: "/faq#cloudtem",
                  cta: "셀프 세팅 가이드 보기",
                },
                {
                  step: "03",
                  title: "이메일 안내 확인",
                  line: "신청서에 적은 이메일로 다음 안내를 보냅니다. 메일함과 스팸함을 함께 확인해 주세요.",
                },
              ].map((item) => (
                <li
                  className="flex min-w-0 gap-4 rounded-[var(--radius-card)] border border-[#e2e8f0] bg-white p-5"
                  key={item.step}
                >
                  <span className="text-lg font-black text-[#0284c7]">{item.step}</span>
                  <span className="min-w-0">
                    <span className="block text-base font-bold text-[#0b2540]">{item.title}</span>
                    <span className="mt-1 block text-sm leading-6 text-[#475569]">{item.line}</span>
                    {"href" in item && item.href ? (
                      <Link
                        className="mt-2 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-[#0369a1] hover:underline"
                        href={item.href}
                      >
                        {item.cta}
                        <span aria-hidden="true">→</span>
                      </Link>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>

            <div className="mt-8 rounded-[var(--radius-card)] border border-[#e2e8f0] bg-white p-5 text-sm leading-6 text-[#475569]">
              <p className="font-bold text-[#0b2540]">도움이 필요하신가요?</p>
              <p className="mt-2">
                이용 방법은{" "}
                <Link className="font-semibold text-[#0369a1] hover:underline" href="/faq">
                  자주 묻는 질문
                </Link>
                에서 확인할 수 있습니다. 화면 오류나 개인정보 관련 문의만{" "}
                <a className="font-semibold text-[#0369a1] hover:underline" href={`mailto:${company.email}`}>
                  {company.email}
                </a>
                로 보내 주세요.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <FunnelFooter />
    </div>
  );
}
