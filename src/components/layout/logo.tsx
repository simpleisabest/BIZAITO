import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="BIZAITO 홈"
      className="inline-flex shrink-0 rounded-md"
    >
      <span className="relative block h-10 w-32 overflow-hidden sm:w-44">
        <Image
          src="/bizaito-logo.png"
          alt="BIZAITO"
          width={1536}
          height={1024}
          loading="eager"
          className="absolute -left-4 -top-8 h-auto w-[170px] max-w-none object-contain sm:-left-6 sm:-top-10 sm:w-[216px]"
        />
      </span>
    </Link>
  );
}
