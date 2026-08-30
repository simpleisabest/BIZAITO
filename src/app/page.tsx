import Link from "next/link";

import { HeroEcosystemVisual } from "@/components/home/hero-ecosystem-visual";
import { PromotionSlot } from "@/components/promotion-slot";
import { Card, Container } from "@/components/ui";

const services = [
  { name: "PRO", description: "AI 전문가를 찾고 연결합니다.", href: "/pro", cta: "전문가 둘러보기" },
  { name: "TOOLS", description: "필요한 AI 도구를 발견하고 비교합니다.", href: "/tools", cta: "AI 도구 찾기" },
  { name: "NEWS", description: "AI와 비즈니스의 중요한 변화를 확인합니다.", href: "/news", cta: "뉴스 확인하기" },
  { name: "ACADEMY", description: "AI를 실제 비즈니스 역량으로 배웁니다.", href: "/academy", cta: "과정 둘러보기" },
  { name: "PROJECTS", description: "AI 전문가와 실제 프로젝트를 연결합니다.", href: "/projects", cta: "프로젝트 보기" },
] as const;

const challengeEntries = [
  { label: "센터장", href: "/challenge-preview/center-manager", tone: "bg-[#edf2ff] text-[#315dff]" },
  { label: "강사", href: "/challenge-preview/instructor", tone: "bg-[#f4efff] text-[#7a42e8]" },
  { label: "기자단", href: "/challenge-preview/journalist", tone: "bg-[#fff2e8] text-[#ff7a18]" },
] as const;

const tickerAds = [] as const;

const tickerFallback = {
  id: "bizaito-house-promotion",
  advertiser: "BIZAITO",
  title: "BIZAITO 서비스 둘러보기",
  shortText: "AI 비즈니스 기회와 서비스를 한곳에서 확인하세요",
  targetUrl: "#services",
  status: "ACTIVE",
  housePromotion: true,
} as const;

function Home() {
  return (
    <div className="min-w-0 flex-1 bg-background text-foreground">
      <section className="overflow-hidden bg-surface">
        <Container className="py-16 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(22rem,0.92fr)] lg:gap-14">
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-[0.18em] text-primary sm:text-base">
              AI BUSINESS PLATFORM
              </p>

              <h1 className="mt-5 text-4xl font-bold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
                AI를 비즈니스로,
                <br />
                <span className="bg-brand-gradient bg-clip-text text-transparent">
                  가능성을 현실로.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
                AI 전문가, 도구, 뉴스, 교육과 프로젝트를
                <br className="hidden sm:block" /> 하나의 플랫폼에서 연결합니다.
                <br />
                배우고, 찾고, 연결하고, 비즈니스로 성장하세요.
              </p>

              <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <a
                  href="#services"
                  className="interactive-button inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-primary px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-primary-hover sm:w-auto"
                >
                  BIZAITO 시작하기
                </a>
                <a
                  href="#service-list"
                  className="interactive-button inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-border-strong bg-surface px-6 py-3 text-base font-semibold text-foreground hover:bg-surface-subtle sm:w-auto"
                >
                  서비스 둘러보기
                </a>
              </div>

              <p className="mt-10 text-sm font-semibold tracking-wide text-text-muted">
                From AI to Business
              </p>
            </div>

            <HeroEcosystemVisual />
          </div>
        </Container>
      </section>

      <section
        id="services"
        className="scroll-mt-6 border-t border-border bg-background py-14 sm:py-16 lg:py-20"
      >
        <Container>
          <section aria-labelledby="challenge-title" className="mb-14 sm:mb-16">
            <h2 id="challenge-title" className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
              지금 도전하세요
            </h2>
            <div className="mx-auto mt-7 grid max-w-4xl gap-3 sm:grid-cols-3">
              {challengeEntries.map((entry) => (
                <Link
                  key={entry.label}
                  href={entry.href}
                  className="group flex min-h-24 items-center justify-center rounded-2xl border border-border bg-surface p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span className={`grid size-10 place-items-center rounded-xl text-sm font-black ${entry.tone}`} aria-hidden="true">
                    {entry.label.slice(0, 1)}
                  </span>
                  <span className="ml-3 text-base font-bold text-foreground">{entry.label}</span>
                </Link>
              ))}
            </div>
          </section>

          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              BIZAITO에서 무엇을 할 수 있나요?
            </h2>
            <p className="mt-4 text-base leading-7 text-text-secondary sm:text-lg">
              AI를 배우는 것에서 끝나지 않고 전문가, 도구, 정보와 실제 비즈니스
              기회를 연결합니다.
            </p>
          </div>

          <ul
            id="service-list"
            className="mt-8 grid min-w-0 scroll-mt-6 gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {services.map((service) => (
              <li key={service.name} className="min-w-0">
                <Card className="flex h-full min-w-0 flex-col" hoverable>
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-lg font-bold tracking-wide text-foreground">
                      {service.name}
                    </h3>
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-6 text-text-secondary sm:text-base">
                    {service.description}
                  </p>
                  <Link
                    href={service.href}
                    className="mt-6 flex min-h-11 items-center justify-between gap-3 rounded-md border-t border-border pt-4 text-sm font-semibold text-primary hover:text-primary-hover"
                  >
                    <span>{service.cta}</span>
                    <span aria-hidden="true" className="shrink-0 text-lg">
                      →
                    </span>
                  </Link>
                </Card>
              </li>
            ))}
            <li className="min-w-0">
              <PromotionSlot
                active
                description="BIZAITO의 새로운 서비스와 비즈니스 기회를 소개합니다."
                label="PROMOTION"
                sponsored
                title="BIZAITO Spotlight"
                tickerAds={tickerAds}
                tickerFallback={tickerFallback}
              />
            </li>
          </ul>
        </Container>
      </section>
    </div>
  );
}

export default Home;
