import assert from "node:assert/strict";

const baseUrl = process.env.FF_C0_BASE_URL;
assert.ok(baseUrl, "FF_C0_BASE_URL must identify an explicit production-equivalent server");
const routes = [
  ["admin", "/admin-preview", ["로컬 UI 미리보기 · 데모 데이터", "데모 최고 관리자"]],
  ["center", "/center-preview/admin", ["TEST-ONLY PRESENTATION", "Center Manager", "₩2.4M"]],
  ["challenge", "/challenge-preview/instructor", ["Consultant", "PREVIEW"]],
  ["member", "/member-preview", ["SYNTHETIC LOCAL PREVIEW", "NO MEMBER DATA"]],
];

for (const [name, path, markers] of routes) {
  for (const mode of ["html", "rsc"]) {
    const headers = mode === "rsc"
      ? { RSC: "1", "Next-Router-State-Tree": "%5B%22%22%2C%7B%22children%22%3A%5B%22__PAGE__%22%2C%7B%7D%2Cnull%2Cnull%5D%7D%2Cnull%2Cnull%5D" }
      : {};
    const response = await fetch(`${baseUrl}${path}`, { headers, redirect: "manual" });
    const body = await response.text();
    const leaked = markers.filter((marker) => body.includes(marker));
    assert.equal(response.status, 404, `${name} ${mode} must fail before route rendering`);
    assert.equal(body.length, 0, `${name} ${mode} must return an empty body`);
    assert.deepEqual(leaked, [], `${name} ${mode} leaked test-only presentation`);
    assert.match(response.headers.get("x-robots-tag") ?? "", /noindex, nofollow, noarchive/);
    console.log(`${name} ${mode}: status=404 bytes=0 protectedMarkers=0 mutation=0`);
  }
}
