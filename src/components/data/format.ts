const SEOUL = "Asia/Seoul";

export function formatDate(value: string | null | undefined, fallback = "원문 확인") {
  if (!value) return fallback;
  const date = new Date(value.length === 10 ? `${value}T00:00:00+09:00` : value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: SEOUL }).format(date);
}

export function formatDateTime(value: string | null | undefined, fallback = "확인 전") {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: SEOUL,
  }).format(date);
}

export function formatNumber(value: number) {
  return value.toLocaleString("ko-KR");
}
