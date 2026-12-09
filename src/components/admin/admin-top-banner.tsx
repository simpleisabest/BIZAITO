"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

/**
 * 커맨드 센터 — 전 사이트 통합 상단 배너 관리.
 *
 * 대표님이 여기서 한 번 저장하면 bizaito.com/api/top-banner 를 읽어 가는
 * 모든 패밀리 사이트 상단 띠배너가 함께 바뀐다(최대 5분, 엣지 캐시).
 * 니오라 사업자몰(neora.bizaito.com)은 본사 규정상 이 배너를 쓰지 않는다.
 */

type SponsorType = "self" | "external";

type Banner = {
  id: string;
  active: boolean;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
  bgColor: string;
  textColor: string;
  sponsorType: SponsorType;
  startsAt: string | null;
  endsAt: string | null;
};

type Slot = {
  slot: string;
  enabled: boolean;
  rotationEnabled: boolean;
  banner: Banner;
  updatedAt: string | null;
  updatedBy: string | null;
};

type Form = {
  enabled: boolean;
  rotationEnabled: boolean;
  sponsorType: SponsorType;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
  bgColor: string;
  textColor: string;
  startsAt: string;
  endsAt: string;
};

const EMPTY_FORM: Form = {
  enabled: true,
  rotationEnabled: true,
  sponsorType: "self",
  badge: "",
  title: "",
  subtitle: "",
  ctaLabel: "",
  href: "",
  bgColor: "#101B3C",
  textColor: "#FFFFFF",
  startsAt: "",
  endsAt: "",
};

/** ISO 문자열 → <input type="datetime-local"> 값(브라우저 현지 시각). */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const time = Date.parse(iso);
  if (!Number.isFinite(time)) return "";
  const date = new Date(time);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** <input type="datetime-local"> 값 → ISO. 비어 있으면 null. */
function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? new Date(time).toISOString() : null;
}

function toForm(banner: Banner, slot?: Pick<Slot, "enabled" | "rotationEnabled">): Form {
  return {
    enabled: slot?.enabled ?? true,
    rotationEnabled: slot?.rotationEnabled ?? true,
    sponsorType: banner.sponsorType,
    badge: banner.badge,
    title: banner.title,
    subtitle: banner.subtitle,
    ctaLabel: banner.ctaLabel,
    href: banner.href,
    bgColor: banner.bgColor,
    textColor: banner.textColor,
    startsAt: toLocalInput(banner.startsAt),
    endsAt: toLocalInput(banner.endsAt),
  };
}

const fieldClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100";
const labelClass = "text-[11px] font-bold tracking-[.02em] text-slate-500";
const chipClass =
  "inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-black tracking-[.02em]";

export function AdminTopBanner() {
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [rotation, setRotation] = useState<{ banner: Banner; enabled: boolean }[]>([]);
  const [source, setSource] = useState<"d1" | "default" | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "saving" | "saved" | "error">("loading");
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/top-banner", { cache: "no-store" });
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as {
        ok: boolean;
        source: "d1" | "default";
        slot: Slot;
        rotation: Banner[];
      };
      setSource(data.source);
      setForm(toForm(data.slot.banner, data.slot));
      setRotation(data.rotation.map((banner) => ({ banner, enabled: true })));
      setErrors([]);
      setStatus("idle");
    } catch {
      setStatus("error");
      setMessage("배너 설정을 읽지 못했습니다. 커맨드 센터 로그인 상태를 확인해 주세요.");
    }
  }, []);

  useEffect(() => {
    // 첫 렌더 뒤에 읽는다(읽는 동안 폼이 비어 깜빡이지 않게, 그리고 effect 안 동기 setState 회피).
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const update = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = useCallback(async () => {
    setStatus("saving");
    setErrors([]);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/top-banner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: form.enabled,
          rotationEnabled: form.rotationEnabled,
          sponsorType: form.sponsorType,
          badge: form.badge,
          title: form.title,
          subtitle: form.subtitle,
          ctaLabel: form.ctaLabel,
          href: form.href,
          bgColor: form.bgColor,
          textColor: form.textColor,
          startsAt: fromLocalInput(form.startsAt),
          endsAt: fromLocalInput(form.endsAt),
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok: boolean; slot?: Slot; errors?: string[]; warnings?: string[] }
        | null;
      if (!response.ok || !data?.ok) {
        setErrors(data?.errors ?? ["저장하지 못했습니다."]);
        setStatus("error");
        return;
      }
      if (data.slot) setForm(toForm(data.slot.banner, data.slot));
      setSource("d1");
      setStatus("saved");
      setMessage(
        data.warnings?.length
          ? `저장했습니다. 확인해 주세요: ${data.warnings.join(" ")}`
          : "저장했습니다. 패밀리 사이트에 최대 5분 안에 반영됩니다.",
      );
    } catch {
      setErrors(["저장 요청을 보내지 못했습니다. 네트워크를 확인해 주세요."]);
      setStatus("error");
    }
  }, [form]);

  const preview = useMemo(() => {
    const isExternal = form.sponsorType === "external";
    const badge = form.badge || (isExternal ? "AD" : "NEW");
    return (
      <div
        className="relative overflow-hidden rounded-2xl"
        style={{ background: form.bgColor || "#101B3C", color: form.textColor || "#FFFFFF" }}
      >
        <div className="flex min-h-10 items-center gap-2 px-3 py-2 pe-10">
          <span className="shrink-0 rounded-md bg-white/15 px-1.5 py-1 text-[10px] font-black tracking-[.06em]">
            {badge}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12.5px] font-bold">
              {form.title || "배너 제목을 입력하세요"}
            </span>
            {form.subtitle ? (
              <span className="block truncate text-[11px] opacity-80">{form.subtitle}</span>
            ) : null}
          </span>
          {form.ctaLabel ? (
            <span className="hidden shrink-0 items-center gap-1 text-[12px] font-bold sm:inline-flex">
              {form.ctaLabel} →
            </span>
          ) : null}
          <span className="absolute end-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-[11px]">
            ✕
          </span>
        </div>
      </div>
    );
  }, [form]);

  return (
    <section
      aria-labelledby="admin-top-banner-title"
      className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_36px_rgba(15,23,42,.04)] sm:p-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black tracking-[.14em] text-blue-600">TOP BANNER · 전 사이트</p>
          <h2 id="admin-top-banner-title" className="mt-1 flex flex-wrap items-center gap-2 text-xl font-black tracking-[-.02em] text-slate-950">
            전 사이트 통합 상단 배너
            <span className={`${chipClass} ${form.enabled ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100" : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"}`}>
              {form.enabled ? "게시 중" : "꺼짐"}
            </span>
            {source ? (
              <span className={`${chipClass} bg-slate-50 text-slate-500 ring-1 ring-slate-200`}>
                {source === "d1" ? "저장된 값" : "기본값"}
              </span>
            ) : null}
          </h2>
          <p className="mt-1 max-w-2xl break-keep text-xs leading-5 text-slate-500">
            저장하면 비자이토·디비톡·오마이렌탈·윈너트레이딩·픽스월드·인덱스월드·네오스툴즈·백링크시그널
            상단 띠배너가 함께 바뀝니다. 니오라 사업자몰(neora.bizaito.com)과 관리자 화면에는 나오지 않습니다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setStatus("loading");
            setMessage(null);
            void load();
          }}
          className="inline-flex min-h-9 items-center rounded-full border border-slate-200 bg-white px-3 text-[11px] font-bold text-slate-600 transition hover:border-blue-200 hover:text-blue-700"
        >
          {status === "loading" ? "읽는 중…" : "새로 읽기"}
        </button>
      </header>

      <div className="mt-4">{preview}</div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <label className="sm:col-span-2">
          <span className={labelClass}>제목 (필수, 70자)</span>
          <input className={fieldClass} value={form.title} onChange={(event) => update("title", event.target.value)} maxLength={70} />
        </label>
        <label>
          <span className={labelClass}>배지 (예: NEW · AD)</span>
          <input className={fieldClass} value={form.badge} onChange={(event) => update("badge", event.target.value)} maxLength={10} />
        </label>
        <label>
          <span className={labelClass}>버튼 문구</span>
          <input className={fieldClass} value={form.ctaLabel} onChange={(event) => update("ctaLabel", event.target.value)} maxLength={16} />
        </label>
        <label className="sm:col-span-2">
          <span className={labelClass}>부제 (선택, 90자)</span>
          <input className={fieldClass} value={form.subtitle} onChange={(event) => update("subtitle", event.target.value)} maxLength={90} />
        </label>
        <label className="sm:col-span-2">
          <span className={labelClass}>이동 링크 (https)</span>
          <input className={fieldClass} value={form.href} onChange={(event) => update("href", event.target.value)} placeholder="https://" inputMode="url" />
        </label>

        <label>
          <span className={labelClass}>구분</span>
          <select
            className={fieldClass}
            value={form.sponsorType}
            onChange={(event) => update("sponsorType", event.target.value === "external" ? "external" : "self")}
          >
            <option value="self">자체 홍보</option>
            <option value="external">외부 유료 스폰서 (AD)</option>
          </select>
        </label>
        <label>
          <span className={labelClass}>배경색</span>
          <span className="mt-1 flex items-center gap-2">
            <input
              type="color"
              className="size-9 shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white"
              value={form.bgColor}
              onChange={(event) => update("bgColor", event.target.value.toUpperCase())}
              aria-label="배경색 선택"
            />
            <input className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" value={form.bgColor} onChange={(event) => update("bgColor", event.target.value)} maxLength={7} />
          </span>
        </label>
        <label>
          <span className={labelClass}>글자색</span>
          <span className="mt-1 flex items-center gap-2">
            <input
              type="color"
              className="size-9 shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white"
              value={form.textColor}
              onChange={(event) => update("textColor", event.target.value.toUpperCase())}
              aria-label="글자색 선택"
            />
            <input className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" value={form.textColor} onChange={(event) => update("textColor", event.target.value)} maxLength={7} />
          </span>
        </label>
        <label>
          <span className={labelClass}>게시 시작 (비우면 즉시)</span>
          <input type="datetime-local" className={fieldClass} value={form.startsAt} onChange={(event) => update("startsAt", event.target.value)} />
        </label>
        <label>
          <span className={labelClass}>게시 종료 (비우면 계속)</span>
          <input type="datetime-local" className={fieldClass} value={form.endsAt} onChange={(event) => update("endsAt", event.target.value)} />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200">
          <input type="checkbox" className="size-4 accent-blue-600" checked={form.enabled} onChange={(event) => update("enabled", event.target.checked)} />
          배너 켜기 (끄면 전 사이트에서 사라집니다)
        </label>
        <label className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200">
          <input type="checkbox" className="size-4 accent-blue-600" checked={form.rotationEnabled} onChange={(event) => update("rotationEnabled", event.target.checked)} />
          기간이 아니면 기본 로테이션 표시
        </label>
        <button
          type="button"
          onClick={() => void save()}
          disabled={status === "saving" || status === "loading"}
          className="inline-flex min-h-10 items-center rounded-full bg-blue-600 px-5 text-sm font-black text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {status === "saving" ? "저장 중…" : "저장하고 전 사이트에 반영"}
        </button>
        <a
          href="/api/top-banner"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-[11px] font-bold text-slate-600 transition hover:border-blue-200 hover:text-blue-700"
        >
          공개 JSON 확인
        </a>
      </div>

      {errors.length > 0 ? (
        <ul className="mt-3 space-y-1 rounded-2xl bg-rose-50 p-3 text-[11px] font-bold leading-5 text-rose-700 ring-1 ring-rose-100">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}
      {message ? (
        <p className={`mt-3 rounded-2xl p-3 text-[11px] font-bold leading-5 ring-1 ${status === "error" ? "bg-rose-50 text-rose-700 ring-rose-100" : "bg-emerald-50 text-emerald-700 ring-emerald-100"}`}>
          {message}
        </p>
      ) : null}

      {rotation.length > 0 ? (
        <div className="mt-5 rounded-2xl bg-slate-50/70 p-4 ring-1 ring-slate-200/70">
          <p className="text-[10px] font-black tracking-[.12em] text-slate-500">기본 로테이션 — 눌러서 폼에 채우기</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {rotation.map(({ banner }) => (
              <li key={banner.id}>
                <button
                  type="button"
                  onClick={() => setForm((current) => ({ ...toForm(banner, { enabled: current.enabled, rotationEnabled: current.rotationEnabled }) }))}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-start text-[11px] font-bold text-white transition hover:opacity-90"
                  style={{ background: banner.bgColor }}
                >
                  <span className="shrink-0 rounded bg-white/20 px-1.5 py-0.5 text-[9px] font-black">{banner.badge}</span>
                  <span className="min-w-0 truncate">{banner.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
