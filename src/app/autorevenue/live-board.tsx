"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 실시간 가동 현황판 + 회원 다이얼.
 *
 * 2026-12-14 대표님 지시(#78584 · #78613).
 *  - 숫자를 정적으로 박지 않는다. `report.bizaito.com/api/public/live-stats` 가
 *    실제 REPORT_KV 기록에서 계산한 값(가동 사이트·오늘 발행량·전체 누적 발행량·회원 상태)을 받아 그린다.
 *  - 새 회원이 들어오면 서버 코드를 고치지 않아도 다음 조회부터 다이얼에 함께 나온다.
 *  - 주소가 잠시 막혀도 화면이 비지 않게 마지막으로 확인된 값(폴백)을 그대로 보여 준다.
 *  - 이름은 첫 글자 + ○ + 끝 글자로만 내려온다(원래 이름은 어디에도 그리지 않는다).
 */

const ENDPOINT = "https://report.bizaito.com/api/public/live-stats";
const REFRESH_MS = 5 * 60 * 1000;
const DIAL_MS = 3400;

type MemberStatus = "live" | "setting" | "applied";

type Member = {
  name: string;
  status: MemberStatus;
  statusLabel: string;
  note: string;
};

type LiveStats = {
  sites: number;
  todayPublished: number;
  totalPublished: number;
  members: Member[];
};

/**
 * 서버가 잠시 응답하지 않을 때만 쓰는 마지막 확인값(2026-12-14 00:4x KST 실측).
 * 누적 발행량은 줄지 않으므로 이보다 작게 보여 줄 일은 없다.
 */
const FALLBACK: LiveStats = {
  sites: 48,
  todayPublished: 30,
  totalPublished: 808,
  members: [
    { name: "유○호", status: "live", statusLabel: "운영중", note: "대표 플랫폼" },
    { name: "강○숙", status: "live", statusLabel: "운영중", note: "2개 사이트 가동" },
    { name: "한○호", status: "live", statusLabel: "운영중", note: "2개 사이트 가동" },
    { name: "한○진", status: "live", statusLabel: "운영중", note: "2개 사이트 가동" },
    { name: "전○우", status: "setting", statusLabel: "세팅중", note: "VIP 승인" },
    { name: "윤○현", status: "setting", statusLabel: "세팅중", note: "세팅 진행" },
  ],
};

const BADGE_CLASS: Record<MemberStatus, string> = {
  live: "ar-dial-badge ar-dial-badge-live",
  setting: "ar-dial-badge ar-dial-badge-setting",
  applied: "ar-dial-badge ar-dial-badge-applied",
};

/** 목표 숫자까지 부드럽게 올라가는 카운터(줄어들 때는 바로 내려간다). */
function useCountUp(target: number) {
  const [value, setValue] = useState(target);
  const shown = useRef(target);

  useEffect(() => {
    const from = shown.current;
    if (from === target) return;

    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      shown.current = target;
      setValue(target);
      return;
    }

    const duration = 900;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      const next = Math.round(from + (target - from) * eased);
      shown.current = next;
      setValue(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return value;
}

function StatCard({
  className,
  label,
  unit,
  value,
}: {
  className: string;
  label: string;
  unit: string;
  value: number;
}) {
  const shown = useCountUp(value);
  return (
    <div className={`ar-live-card ${className}`}>
      <span className="ar-live-label">{label}</span>
      <span className="ar-live-num">
        {shown.toLocaleString("ko-KR")}
        <span className="ar-live-unit">{unit}</span>
      </span>
    </div>
  );
}

export function LiveBoard() {
  const [stats, setStats] = useState<LiveStats>(FALLBACK);
  const [dial, setDial] = useState(0);

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 20000);
        const response = await fetch(ENDPOINT, { cache: "no-store", signal: controller.signal });
        window.clearTimeout(timer);
        if (!response.ok) return;
        const data = (await response.json()) as Partial<LiveStats> & { ok?: boolean };
        if (!alive || !data || data.ok !== true) return;

        const members = Array.isArray(data.members) && data.members.length > 0 ? data.members : FALLBACK.members;
        setStats({
          sites: Math.max(0, Number(data.sites) || 0),
          todayPublished: Math.max(0, Number(data.todayPublished) || 0),
          totalPublished: Math.max(0, Number(data.totalPublished) || 0),
          members,
        });
      } catch {
        // 주소가 잠시 막혀도 화면은 마지막 확인값 그대로 둔다.
      }
    }

    void load();
    const timer = window.setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setDial((value) => value + 1), DIAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  const members = stats.members;
  const member = members[dial % members.length];
  const isOwner = member.note === "대표 플랫폼";

  return (
    <section aria-label="실시간 가동 현황" className="ar-live">
      <p className="ar-live-head">
        <span aria-hidden="true" className="ar-live-dot" />
        실시간 가동 현황
        <span className="ml-auto text-[0.72rem] font-bold text-[var(--ar-muted)]">매일 자동으로 바뀝니다</span>
      </p>

      <div className="ar-live-grid">
        <StatCard className="ar-live-card-1" label="가동 사이트" unit="곳" value={stats.sites} />
        <StatCard className="ar-live-card-2" label="오늘 발행" unit="편" value={stats.todayPublished} />
        <StatCard className="ar-live-card-3" label="누적 발행" unit="편" value={stats.totalPublished} />
      </div>

      <div className="ar-dial">
        <div className="ar-dial-track" key={dial}>
          <span className="ar-dial-name">
            {member.name}
            {isOwner ? " 대표" : " 님"}
          </span>
          <span className={BADGE_CLASS[member.status] ?? BADGE_CLASS.applied}>{member.statusLabel}</span>
          <span className="ar-dial-note">{member.note}</span>
        </div>
      </div>
    </section>
  );
}
