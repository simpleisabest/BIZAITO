import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="BIZAITO 홈"
      className="inline-flex shrink-0 rounded-md"
    >
      <span className="relative block h-10 w-44 overflow-hidden">
        <Image
          src="/bizaito-logo.png"
          alt="BIZAITO"
          width={1536}
          height={1024}
          loading="eager"
          className="absolute -left-6 -top-10 h-auto w-[216px] max-w-none object-contain"
        />
      </span>
    </Link>
  );
}
