import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SponsorLive } from "@/components/sponsor/sponsor-live";
import { Container } from "@/components/ui";
import { findSponsorSlot } from "@/lib/sponsor/slots";
import { getSlotView } from "@/lib/sponsor/service";

export const dynamic = "force-dynamic";

type SlotPageProps = { params: Promise<{ slot: string }> };

export async function generateMetadata({ params }: SlotPageProps): Promise<Metadata> {
  const { slot: slotId } = await params;
  const slot = findSponsorSlot(slotId);
  if (!slot) return { title: "스폰서 자리 안내" };
  const description = `${slot.name} · ${slot.placement}. 월 최저 입찰가 ${slot.reservePriceKrw.toLocaleString("ko-KR")}원부터, 1개월 단위 최고가 입찰로 배정합니다.`;
  return {
    alternates: { canonical: `/sponsor/${slot.id}` },
    description,
    openGraph: { images: [{ url: "/brand/og-bizaito.png", width: 1200, height: 630, alt: "BIZAITO" }],  description, title: `${slot.name} 입찰 | BIZAITO` },
    title: `${slot.name} 입찰`,
  };
}

export default async function SponsorSlotPage({ params }: SlotPageProps) {
  const { slot: slotId } = await params;
  const result = await getSlotView(slotId, null);
  if (!result) notFound();

  return (
    <div className="min-w-0 bg-background pb-16 sm:pb-20">
      <section className="pt-10 sm:pt-14">
        <Container>
          <nav aria-label="위치" className="text-xs text-text-muted">
            <Link className="hover:text-primary" href="/sponsor">
              월간 스폰서 입찰
            </Link>
            <span aria-hidden="true"> / </span>
            <span className="text-text-secondary">{result.view.slot.name}</span>
          </nav>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">{result.view.slot.name}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">
            {result.view.slot.placement} · {result.view.slot.description}
          </p>
          <p className="mt-2 text-xs text-text-muted">
            월 예상 노출 약 {result.view.slot.estimatedMonthlyViews.toLocaleString("ko-KR")}회(안내용 추정) · 1개월 계약 · 부가세 별도
          </p>
        </Container>
      </section>

      <section className="mt-8 sm:mt-10">
        <Container>
          <SponsorLive
            durable={result.durable}
            initialBoard={result.view.board}
            initialMy={result.my}
            initialServerNow={result.serverNow}
            slot={result.view.slot}
          />
          <p className="mt-6 text-sm leading-6 text-text-secondary">
            배정 규칙과 광고 고지는{" "}
            <Link className="font-semibold text-primary underline" href="/sponsor#terms">
              월간 스폰서 슬롯 배정 약관
            </Link>
            에서 확인하실 수 있습니다. 이 절차는 경매가 아니라 1개월 광고 지면 배정 절차입니다.
          </p>
        </Container>
      </section>
    </div>
  );
}
