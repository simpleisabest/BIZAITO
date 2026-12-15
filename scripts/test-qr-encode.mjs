import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { makeQrMatrix, makeQrSvg } from "../src/lib/qr/qr-encode.ts";

/**
 * QR 생성기 검증.
 *
 * 기준값(scripts/fixtures/qr-mask0-m.json)은 python `qrcode` 라이브러리로
 * ERROR_CORRECT_M · mask_pattern=0 · border=0 으로 만든 실제 행렬이다.
 * 우리 구현이 같은 입력에 대해 **모든 칸이 같은** QR을 만들면 표준 구현과 같다고 본다.
 */
const fixtures = JSON.parse(readFileSync(new URL("./fixtures/qr-mask0-m.json", import.meta.url), "utf8"));

test("표준 구현(python qrcode)과 같은 행렬을 만든다", () => {
  for (const fixture of fixtures) {
    const matrix = makeQrMatrix(fixture.text, { border: 0 });
    assert.equal(matrix.version, fixture.version, `${fixture.text} 버전`);
    assert.equal(matrix.size, fixture.size, `${fixture.text} 크기`);
    const actual = matrix.modules.map((row) => row.map((cell) => (cell ? "1" : "0")).join(""));
    assert.deepEqual(actual, fixture.rows, `${fixture.text} 행렬 불일치`);
  }
});

test("여백(border)은 흰 칸으로 덧붙는다", () => {
  const matrix = makeQrMatrix(fixtures[0].text, { border: 4 });
  assert.equal(matrix.size, fixtures[0].size + 8);
  assert.equal(matrix.modules[0].every((cell) => cell === false), true);
  assert.equal(matrix.modules[matrix.size - 1].every((cell) => cell === false), true);
});

test("SVG는 같은 칸 수를 검은 사각형으로 그린다", () => {
  const svg = makeQrSvg("https://www.bizaito.com/store/autodb-master?ref=BZMADO");
  const darkCells = fixtures[0].rows.join("").split("").filter((cell) => cell === "1").length;
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.equal((svg.match(/M\d+ \d+h1v1h-1z/g) ?? []).length, darkCells);
  assert.match(svg, /shape-rendering="crispEdges"/);
});
