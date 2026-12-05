import Link from "next/link";

type SelfServeActionsProps = {
  className?: string;
  size?: "md" | "lg";
  /** 첫 번째 버튼이 이동할 주소. 기본값은 무료 회원가입. */
  primaryHref?: string;
  primaryLabel?: string;
  /** 두 번째 버튼(자주 묻는 질문). null이면 렌더하지 않는다. */
  secondaryHref?: string | null;
  secondaryLabel?: string;
  external?: boolean;
};

/**
 * 100% 셀프 자동화 시작 버튼과 FAQ 바로가기 한 쌍.
 * 전화·카카오톡 상담 유도를 대신해, 방문자가 화면에서 바로 시작하고 스스로 확인하도록 안내한다.
 */
export function SelfServeActions({
  className = "",
  size = "md",
  primaryHref = "/signup",
  primaryLabel = "무료로 시작하기",
  secondaryHref = "/faq",
  secondaryLabel = "자주 묻는 질문",
  external = false,
}: SelfServeActionsProps) {
  const height = size === "lg" ? "min-h-12 px-5 py-3 text-base" : "min-h-11 px-4 py-2.5 text-sm";

  return (
    <div className={`flex w-full flex-col gap-2 sm:w-auto sm:flex-row ${className}`}>
      <Link
        className={`interactive-button inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border border-primary bg-primary font-semibold text-white shadow-sm hover:bg-primary-hover sm:w-auto ${height}`}
        href={primaryHref}
        {...(external ? { rel: "noopener noreferrer", target: "_blank" } : {})}
      >
        {primaryLabel}
        <span aria-hidden="true">→</span>
      </Link>
      {secondaryHref ? (
        <Link
          className={`interactive-button inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border border-border-strong bg-surface font-semibold text-foreground hover:bg-surface-subtle sm:w-auto ${height}`}
          href={secondaryHref}
        >
          {secondaryLabel}
        </Link>
      ) : null}
    </div>
  );
}
