import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="BIZAITO 홈"
      className="inline-flex shrink-0 rounded-md"
    >
      <span className="brand-logo-breathe relative block h-11 w-[clamp(5.5rem,24vw,12rem)] max-w-full sm:h-14 sm:w-[clamp(7.5rem,34vw,12rem)]">
        <Image
          src="/bizaito-logo-transparent.png"
          alt="BIZAITO"
          width={1536}
          height={1024}
          priority
          className="size-full object-contain"
        />
      </span>
    </Link>
  );
}
