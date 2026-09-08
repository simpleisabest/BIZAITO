import Link from "next/link";
import { BizaitoWordmark } from "@/components/brand/bizaito-wordmark";

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="BIZAITO 홈"
      className="inline-flex min-h-11 shrink-0 items-center rounded-md"
    >
      <BizaitoWordmark size="lg" variant="compact" />
    </Link>
  );
}
