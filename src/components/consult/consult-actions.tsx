import { company, consultChannels } from "@/config/company";

type ConsultActionsProps = {
  className?: string;
  size?: "md" | "lg";
  variant?: "solid" | "outline";
};

function KakaoIcon() {
  return (
    <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24">
      <path
        d="M12 3C6.48 3 2 6.51 2 10.84c0 2.8 1.88 5.25 4.7 6.64l-.96 3.54c-.09.33.29.59.57.4l4.2-2.79c.49.05.99.08 1.49.08 5.52 0 10-3.52 10-7.87S17.52 3 12 3Z"
        fill="currentColor"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path
        d="M6.6 3.5a1.9 1.9 0 0 1 1.7 1l.9 1.7a1.9 1.9 0 0 1-.4 2.3l-.9.8a12.3 12.3 0 0 0 5.1 5.1l.8-.9a1.9 1.9 0 0 1 2.3-.4l1.7.9a1.9 1.9 0 0 1 1 1.7v2.2a2.1 2.1 0 0 1-2.3 2.1A16.4 16.4 0 0 1 4.4 5.8 2.1 2.1 0 0 1 6.6 3.5Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 카카오톡 1:1 상담과 전화 상담 버튼 한 쌍. 히어로·상담 밴드·문의 화면에서 공용으로 쓴다. */
export function ConsultActions({
  className = "",
  size = "md",
  variant = "solid",
}: ConsultActionsProps) {
  const height = size === "lg" ? "min-h-12 px-5 py-3 text-base" : "min-h-11 px-4 py-2.5 text-sm";
  const kakaoClass =
    variant === "solid"
      ? "border-[#FEE500] bg-[#FEE500] text-[#191919] hover:brightness-95"
      : "border-[#FEE500]/70 bg-[#FEE500] text-[#191919] hover:brightness-95";
  const phoneClass =
    variant === "solid"
      ? "border-primary bg-primary text-white hover:bg-primary-hover"
      : "border-border-strong bg-surface text-foreground hover:bg-surface-subtle";

  const [kakao, phone] = consultChannels;

  return (
    <div className={`flex w-full flex-col gap-2 sm:w-auto sm:flex-row ${className}`}>
      <a
        className={`interactive-button inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border font-semibold shadow-sm sm:w-auto ${height} ${kakaoClass}`}
        href={kakao.href}
        rel="noopener noreferrer"
        target="_blank"
      >
        <KakaoIcon />
        {kakao.label}
      </a>
      <a
        className={`interactive-button inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border font-semibold shadow-sm sm:w-auto ${height} ${phoneClass}`}
        href={phone.href}
      >
        <PhoneIcon />
        {phone.label}
        <span className="sr-only">({company.phone})</span>
      </a>
    </div>
  );
}
