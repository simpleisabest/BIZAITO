import assert from "node:assert/strict";

const baseUrl = process.env.FE_C0_BASE_URL ?? "http://localhost:3000";
const routes = [
  ["overview", "/ko/center/admin", ["센터 운영 상태를 확인하세요", "운영 지표가 아직 연결되지 않았습니다"]],
  ["financial", "/ko/center/admin/financial", ["금융·수익 정책 경계", "정책 provenance"]],
  ["funnels", "/ko/center/admin/funnels", ["모집·전환 흐름", "운영 Funnel DATA가 연결되지 않았습니다"]],
  ["consultant", "/ko/center/admin/instructors", ["Consultant 활동 상태", "Consultant 운영 DATA가 연결되지 않았습니다"]],
  ["members", "/ko/center/admin/members", ["센터 회원 상태", "회원 운영 DATA가 연결되지 않았습니다"]],
  ["sales", "/ko/center/admin/sales", ["주문·매출 연결 상태", "주문·매출 DATA가 연결되지 않았습니다"]],
  ["settings", "/ko/center/admin/settings", ["센터 설정 상태를 확인하세요", "아직 확인할 수 없는 설정", "SENSITIVE DATA BOUNDARY"]],
  ["settlements", "/ko/center/admin/settlements", ["정산·지급 연결 상태", "정산 DATA와 지급 기능이 연결되지 않았습니다"]],
];

// The public route metadata contains the non-sensitive title "Center Admin".
// Product-shell and loader markers below must remain absent.
const sharedProtectedMarkers = ["Center Manager", "CENTER_SCOPE_MISMATCH", "PREVIEW VALUE"];

for (const [name, path, markers] of routes) {
  for (const mode of ["html", "rsc"]) {
    const headers = mode === "rsc"
      ? { RSC: "1", "Next-Router-State-Tree": "%5B%22%22%2C%7B%22children%22%3A%5B%22ko%22%2C%7B%22children%22%3A%5B%22center%22%2C%7B%22children%22%3A%5B%22admin%22%2C%7B%22children%22%3A%5B%22__PAGE__%22%2C%7B%7D%2Cnull%2Cnull%5D%7D%2Cnull%2Cnull%5D%7D%2Cnull%2Cnull%5D%7D%2Cnull%2Cnull%5D%7D%2Cnull%2Cnull%5D" }
      : {};
    const response = await fetch(`${baseUrl}${path}`, { headers, redirect: "manual" });
    const body = await response.text();
    const leaked = [...sharedProtectedMarkers, ...markers].filter((marker) => body.includes(marker));
    assert.deepEqual(leaked, [], `${name} ${mode} leaked protected markers`);
    assert.ok(response.status >= 300 && response.status < 400, `${name} ${mode} must redirect while unauthorized`);
    console.log(`${name} ${mode}: status=${response.status} bytes=${Buffer.byteLength(body)} protectedMarkers=0 mutation=0`);
  }
}
