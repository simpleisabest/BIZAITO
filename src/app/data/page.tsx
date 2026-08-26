import type { Metadata } from "next";

import {
  DataBusinessFlow,
  DataDiscoveryFoundation,
  DataHero,
  LeadCardFoundation,
  DataOpportunityTeaser,
  DataValueGate,
  QuickDiscovery,
} from "@/components/data";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "DATA Discovery",
  description: "상품과 고객을 연결하는 BIZAITO DATA Discovery Foundation",
};

export default function DataPage() {
  return (
    <div className="bg-[linear-gradient(180deg,#f7f9ff_0%,#ffffff_34%)] pb-16 sm:pb-20">
      <DataHero />
      <Container className="space-y-8 sm:space-y-10">
        <QuickDiscovery />
        <DataBusinessFlow />
        <DataDiscoveryFoundation />
        <LeadCardFoundation />
        <div className="grid gap-6 lg:grid-cols-2">
          <DataOpportunityTeaser />
          <DataValueGate />
        </div>
      </Container>
    </div>
  );
}
