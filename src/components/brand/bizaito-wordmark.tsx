type WordmarkSize = "xs" | "sm" | "md" | "lg" | "xl" | "hero";
type WordmarkVariant = "light" | "dark" | "compact";

type BizaitoWordmarkProps = {
  size?: WordmarkSize;
  variant?: WordmarkVariant;
  className?: string;
};

const sizeClasses: Record<WordmarkSize, string> = {
  xs: "w-16",
  sm: "w-20",
  md: "w-28",
  lg: "w-32 sm:w-36",
  xl: "w-40 sm:w-48",
  hero: "w-48 sm:w-56 lg:w-64",
};

export function BizaitoWordmark({ size = "md", variant = "light", className = "" }: BizaitoWordmarkProps) {
  void variant;
  return (
    <Image src="/bizaito-logo-transparent.png" alt="BIZAITO" width={1300} height={479} className={`inline-block h-auto max-w-full shrink-0 ${sizeClasses[size]} ${className}`} />
  );
}
import Image from "next/image";
