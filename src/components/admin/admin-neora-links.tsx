import { AdminIcon } from "@/components/admin/admin-icon";

/**
 * 니오라 관리 바로가기.
 *
 * 비자이토 커맨드 센터와 니오라의 관리 공간은 서로 다른 곳이다.
 * (2026-12-08 대표님 지시)
 *   - neora.bizaito.com/admin   : 니오라 분양몰 전체 관리 (대표님 전용 어드민)
 *   - neora.bizaito.com/studio  : 사업자 스튜디오 (분양 사업자가 자기 쇼핑몰을 관리)
 * 두 주소는 공개 내비게이션·검색에 걸지 않고, 이 콘솔에서만 연다.
 */
const links = [
  {
    id: "neora-admin",
    label: "니오라 전체 분양 관리",
    href: "https://neora.bizaito.com/admin",
    host: "neora.bizaito.com/admin",
    description: "분양몰 전체 운영 — 상품·주문·사업자 배정·매출",
    badge: "니오라 어드민",
    icon: "centers" as const,
    tone: "bg-teal-50 text-teal-600",
  },
  {
    id: "neora-studio",
    label: "사업자 스튜디오",
    href: "https://neora.bizaito.com/studio",
    host: "neora.bizaito.com/studio",
    description: "분양 사업자 로그인 — 자기 쇼핑몰·홍보 원고·관리비",
    badge: "사업자용",
    icon: "sparkles" as const,
    tone: "bg-violet-50 text-violet-600",
  },
] as const;

export function AdminNeoraLinks() {
  return (
    <section
      aria-labelledby="admin-neora-title"
      className="h-full rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_36px_rgba(15,23,42,.04)] sm:p-6"
    >
      <header>
        <p className="text-[10px] font-black tracking-[.14em] text-teal-600">NEORA ADMIN</p>
        <h2 id="admin-neora-title" className="mt-1 flex flex-wrap items-center gap-2 text-xl font-black tracking-[-.02em] text-slate-950">
          니오라 관리
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[9px] font-black text-indigo-600 ring-1 ring-indigo-100">대표님 전용</span>
        </h2>
        <p className="mt-1 break-keep text-xs leading-5 text-slate-500">
          니오라 쇼핑몰 첫 화면에는 나오지 않는 관리 화면 두 곳입니다. 새 탭에서 열립니다.
        </p>
      </header>

      <ul className="mt-4 space-y-2">
        {links.map((link) => (
          <li key={link.id}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-16 items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-3 transition hover:border-blue-200 hover:bg-white hover:shadow-[0_8px_24px_rgba(15,23,42,.06)]"
            >
              <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${link.tone}`}>
                <AdminIcon name={link.icon} className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="break-keep text-[12.5px] font-black text-slate-800 group-hover:text-blue-700">{link.label}</span>
                  <span className="rounded-full bg-slate-200/70 px-1.5 py-0.5 text-[9px] font-bold text-slate-600">{link.badge}</span>
                </span>
                <span className="mt-0.5 block break-keep text-[10.5px] font-medium leading-4 text-slate-500">{link.description}</span>
                <span className="mt-0.5 block break-all text-[10px] font-semibold text-slate-400">{link.host}</span>
              </span>
              <AdminIcon name="arrow" className="size-4 shrink-0 text-slate-300 group-hover:text-blue-500" />
            </a>
          </li>
        ))}
      </ul>

      <p className="mt-3 break-keep text-[10px] leading-5 text-slate-400">
        비자이토 커맨드 센터(bizaito.com/command)는 대표님 본사 총괄 공간이고, 위 두 주소는 니오라 분양몰 쪽 관리 화면입니다.
        니오라 어드민은 분양몰 배포 상태에 따라 잠시 준비 중일 수 있습니다.
      </p>
    </section>
  );
}
