import type { Metadata } from "next";
import Link from "next/link";

import { SelfServeActions } from "@/components/consult/self-serve-actions";
import { Container } from "@/components/ui";
import { businessInfoRows, company } from "@/config/company";

const pageDescription =
  "BIZAITO는 100% 셀프 자동화로 운영됩니다. 문의는 이메일·카카오톡 채널 ‘비자이토’·상품 1:1 채팅으로만 받고, 전화 상담은 운영하지 않습니다. 이용 방법은 자주 묻는 질문과 셀프 가이드에서 확인하세요.";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "고객지원",
  description: pageDescription,
};

const supportRoutes = [
  {
    title: "이용 방법 · 자주 묻는 질문",
    description: "회원가입, STORE, 클라우드템, 전자책, 제휴, 계정까지 스스로 확인합니다.",
    href: "/faq",
    cta: "FAQ 보기",
  },
  {
    title: "셀프 입점 · 제휴",
    description: "상품 등록 절차, 제휴 요율, 수수료와 정산 기준을 셀프 입점 센터에서 확인합니다.",
    href: "/seller",
    cta: "입점 안내",
  },
  {
    title: "계정 · 보안",
    description: "비밀번호 재설정, 계정 정보, 회원 탈퇴는 로그인 후 화면에서 직접 처리합니다.",
    href: "/my/settings",
    cta: "계정 설정",
  },
  {
    title: "이용약관 · 개인정보",
    description: "약관, 개인정보처리방침, 전자상거래 고지 사항을 한곳에서 확인합니다.",
    href: "/legal",
    cta: "법적 고지",
  },
] as const;

export default function ContactPage() {
  return (
    <div className="min-w-0 bg-background pb-24 sm:pb-20">
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.18em] text-primary">SUPPORT</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              고객지원
            </h1>
            <p className="mt-5 text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
              비자이토는 <strong className="font-bold text-foreground">100% 셀프 자동화</strong>로
              운영됩니다. 고객 문의는 <strong className="font-bold text-foreground">이메일 · 카카오톡 채널
              ‘비자이토’ · 상품의 1:1 채팅</strong>으로만 받습니다. 전화 상담은 운영하지 않으며(번호는
              법적 고지용 표시), 이용 방법은 자주 묻는 질문과 각 서비스 페이지의 가이드에서 바로 확인할 수 있습니다.
            </p>
            <div className="mt-7">
              <SelfServeActions
                primaryHref="/faq"
                primaryLabel="자주 묻는 질문 보기"
                secondaryHref="/signup"
                secondaryLabel="무료 회원가입"
                size="lg"
              />
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="routes-title" className="mt-12 sm:mt-16">
        <Container>
          <h2 id="routes-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            먼저 확인해 주세요
          </h2>
          <ul className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {supportRoutes.map((route) => (
              <li
                className="flex min-w-0 flex-col rounded-[var(--radius-card)] border border-border bg-surface p-5"
                key={route.title}
              >
                <p className="text-base font-bold text-foreground">{route.title}</p>
                <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">{route.description}</p>
                <Link
                  className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
                  href={route.href}
                >
                  {route.cta}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="channel-title" className="mt-12 border-t border-border bg-surface py-12 sm:mt-16">
        <Container>
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <h2 id="channel-title" className="text-xl font-bold tracking-tight sm:text-2xl">
                이메일 · 카카오톡 채널 · 1:1 채팅
              </h2>
              <p className="mt-3 text-sm leading-6 text-text-secondary">
                화면 오류, 개인정보 열람·정정·삭제 요청, 권리 침해 신고처럼 글로 남겨야 하는
                문의는 이메일로 보내 주세요. 확인 후 회신하며, 필요한 경우 해당 게시물이나 링크를
                먼저 내립니다.
              </p>
              <div className="mt-4 rounded-xl border border-border bg-background p-4">
                <p className="text-sm font-bold text-foreground">이메일</p>
                <a
                  className="mt-1 inline-flex min-h-9 items-center text-sm font-semibold text-primary hover:text-primary-hover"
                  href={`mailto:${company.email}`}
                >
                  {company.email}
                </a>
                <p className="mt-1 text-xs leading-5 text-text-muted">
                  전화 상담은 운영하지 않습니다. 보내실 때 화면 주소와 발생 시각, 증상을 함께 적어
                  주시면 확인이 빠릅니다.
                </p>
              </div>

              <div className="mt-3 grid gap-2 rounded-xl border border-border bg-background p-4 text-sm leading-6 text-text-secondary">
                <p>
                  <strong className="font-bold text-foreground">카카오톡 채널 ‘비자이토’</strong> — 채널 1:1
                  채팅으로도 문의할 수 있습니다.
                </p>
                <p>
                  <strong className="font-bold text-foreground">상품 1:1 채팅</strong> — 상품 상세페이지의
                  ‘판매자에게 문의하기’에서 구매 전 질문과 환불 문의를 남길 수 있습니다. 대화는 비자이토 안에
                  남고, 전화번호·카톡 ID·계좌번호는 자동으로 가려집니다.
                </p>
              </div>

              <p className="mt-4 text-sm leading-6 text-text-muted">
                서비스 이용 방법은{" "}
                <Link className="font-semibold text-primary hover:text-primary-hover" href="/faq">
                  자주 묻는 질문
                </Link>
                에, 결제·환불 기준은{" "}
                <Link className="font-semibold text-primary hover:text-primary-hover" href="/legal">
                  법적 고지
                </Link>
                에 정리되어 있습니다.
              </p>
            </div>

            <div className="min-w-0">
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">사업자 정보</h2>
              <dl className="mt-4 grid gap-2 rounded-[var(--radius-card)] border border-border bg-background p-5 text-sm leading-6">
                {businessInfoRows.map((row) => (
                  <div className="flex min-w-0 gap-3" key={row.label}>
                    <dt className="w-28 shrink-0 font-semibold text-text-muted">{row.label}</dt>
                    <dd className="min-w-0 text-text-secondary">
                      {"href" in row && row.href ? (
                        <a className="hover:text-primary" href={row.href}>
                          {row.value}
                        </a>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
