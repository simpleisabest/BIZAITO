/**
 * QR 코드 생성기 — 외부 API 0회, 브라우저에서 바로 그린다.
 *
 * 왜 직접 넣었나
 * - 스토어의 `홍보 링크 받기`는 **내 파트너 코드가 박힌 주소**의 QR을 보여 줘야 한다.
 *   주소가 사람마다 다르므로 미리 만들어 둔 정적 PNG로는 안 된다.
 * - 외부 QR API(이미지 생성 서비스)를 쓰면 접속마다 링크가 제3자 서버로 새고,
 *   오프라인(PWA)에서도 깨진다. 그래서 표준 알고리즘을 저장소 안에 둔다.
 *
 * 구현 범위: 바이트 모드(UTF-8) · 오류정정 M · 버전 1~10(주소 100자 이내 충분) · 마스크 0.
 * 표준(ISO/IEC 18004)의 함수 패턴 배치·Reed-Solomon 오류정정·포맷/버전 정보는
 * Project Nayuki의 qrcodegen(MIT) 구현을 그대로 따랐다.
 * 검증: 같은 입력을 python `qrcode`(mask_pattern=0, ERROR_CORRECT_M)로 만든 행렬과
 * 전 셀이 일치하는 것을 `scripts/test-qr-encode.mjs`에서 확인한다.
 */

type EcBlock = { total: number; data: number };

/** 오류정정 M의 버전별 블록 구조(1~10). `qrcode.base.rs_blocks`와 같은 값. */
const EC_BLOCKS_M: Readonly<Record<number, readonly EcBlock[]>> = {
  1: [{ total: 26, data: 16 }],
  2: [{ total: 44, data: 28 }],
  3: [{ total: 70, data: 44 }],
  4: [
    { total: 50, data: 32 },
    { total: 50, data: 32 },
  ],
  5: [
    { total: 67, data: 43 },
    { total: 67, data: 43 },
  ],
  6: [
    { total: 43, data: 27 },
    { total: 43, data: 27 },
    { total: 43, data: 27 },
    { total: 43, data: 27 },
  ],
  7: [
    { total: 49, data: 31 },
    { total: 49, data: 31 },
    { total: 49, data: 31 },
    { total: 49, data: 31 },
  ],
  8: [
    { total: 60, data: 38 },
    { total: 60, data: 38 },
    { total: 61, data: 39 },
    { total: 61, data: 39 },
  ],
  9: [
    { total: 58, data: 36 },
    { total: 58, data: 36 },
    { total: 58, data: 36 },
    { total: 59, data: 37 },
    { total: 59, data: 37 },
  ],
  10: [
    { total: 69, data: 43 },
    { total: 69, data: 43 },
    { total: 69, data: 43 },
    { total: 69, data: 43 },
    { total: 70, data: 44 },
  ],
};

/** 정렬 패턴 위치(버전 1~10). */
const ALIGNMENT_POSITIONS: Readonly<Record<number, readonly number[]>> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
};

const MIN_VERSION = 1;
const MAX_VERSION = 10;

function bit(value: number, index: number) {
  return ((value >>> index) & 1) !== 0;
}

function dataCodewordCount(version: number) {
  return EC_BLOCKS_M[version].reduce((sum, block) => sum + block.data, 0);
}

/** UTF-8 바이트를 비트 배열로 만든다(모드 0100 · 글자 수 · 데이터). */
function buildDataBits(bytes: Uint8Array, version: number) {
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
  };
  push(0b0100, 4); // 바이트 모드
  push(bytes.length, version <= 9 ? 8 : 16);
  for (const byte of bytes) push(byte, 8);
  return bits;
}

/* ── 유한체 GF(256) · Reed-Solomon ───────────────────────────────────── */

function gfMultiply(x: number, y: number) {
  let z = 0;
  for (let i = 7; i >= 0; i -= 1) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function rsDivisor(degree: number) {
  const result = new Array<number>(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i += 1) {
    for (let j = 0; j < result.length; j += 1) {
      result[j] = gfMultiply(result[j], root);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = gfMultiply(root, 0x02);
  }
  return result;
}

function rsRemainder(data: readonly number[], divisor: readonly number[]) {
  const result = new Array<number>(divisor.length).fill(0);
  for (const byte of data) {
    const factor = byte ^ (result.shift() as number);
    result.push(0);
    divisor.forEach((coefficient, index) => {
      result[index] ^= gfMultiply(coefficient, factor);
    });
  }
  return result;
}

/** 데이터 코드워드 → 블록별 오류정정 코드워드(인터리브). */
function addErrorCorrection(data: readonly number[], version: number) {
  const blocks = EC_BLOCKS_M[version];
  const divisorCache = new Map<number, number[]>();
  const dataBlocks: number[][] = [];
  const eccBlocks: number[][] = [];
  let offset = 0;
  for (const block of blocks) {
    const chunk = data.slice(offset, offset + block.data);
    offset += block.data;
    dataBlocks.push(chunk);
    const degree = block.total - block.data;
    let divisor = divisorCache.get(degree);
    if (!divisor) {
      divisor = rsDivisor(degree);
      divisorCache.set(degree, divisor);
    }
    eccBlocks.push(rsRemainder(chunk, divisor));
  }

  const result: number[] = [];
  const maxData = Math.max(...dataBlocks.map((block) => block.length));
  for (let i = 0; i < maxData; i += 1) {
    for (const block of dataBlocks) if (i < block.length) result.push(block[i]);
  }
  const maxEcc = Math.max(...eccBlocks.map((block) => block.length));
  for (let i = 0; i < maxEcc; i += 1) {
    for (const block of eccBlocks) if (i < block.length) result.push(block[i]);
  }
  return result;
}

/* ── 행렬 만들기 ─────────────────────────────────────────────────────── */

export type QrMatrix = {
  size: number;
  version: number;
  /** `modules[row][col]` — true가 검은 칸. */
  modules: boolean[][];
};

function buildMatrix(text: string, mask: number): QrMatrix {
  const bytes = new TextEncoder().encode(text);

  let version = 0;
  for (let candidate = MIN_VERSION; candidate <= MAX_VERSION; candidate += 1) {
    const capacityBits = dataCodewordCount(candidate) * 8;
    const headerBits = 4 + (candidate <= 9 ? 8 : 16);
    if (headerBits + bytes.length * 8 <= capacityBits) {
      version = candidate;
      break;
    }
  }
  if (!version) {
    throw new Error(`QR 데이터가 너무 깁니다(최대 버전 ${MAX_VERSION}).`);
  }

  // 1) 데이터 비트 → 코드워드
  const capacityBits = dataCodewordCount(version) * 8;
  const bits = buildDataBits(bytes, version);
  for (let i = 0; i < 4 && bits.length < capacityBits; i += 1) bits.push(0); // 종료자
  while (bits.length % 8 !== 0) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
    data.push(byte);
  }
  const padBytes = [0xec, 0x11];
  for (let i = 0; data.length < dataCodewordCount(version); i += 1) data.push(padBytes[i % 2]);
  const codewords = addErrorCorrection(data, version);

  // 2) 함수 패턴
  const size = version * 4 + 17;
  const modules: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const isFunction: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));

  const setFunction = (x: number, y: number, dark: boolean) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    modules[y][x] = dark;
    isFunction[y][x] = true;
  };

  // 타이밍 패턴
  for (let i = 0; i < size; i += 1) {
    setFunction(6, i, i % 2 === 0);
    setFunction(i, 6, i % 2 === 0);
  }

  // 파인더 패턴 + 분리자
  const drawFinder = (centerX: number, centerY: number) => {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const distance = Math.max(Math.abs(dx), Math.abs(dy));
        setFunction(centerX + dx, centerY + dy, distance !== 2 && distance !== 4);
      }
    }
  };
  drawFinder(3, 3);
  drawFinder(size - 4, 3);
  drawFinder(3, size - 4);

  // 정렬 패턴
  const positions = ALIGNMENT_POSITIONS[version];
  const last = positions.length - 1;
  for (let i = 0; i <= last; i += 1) {
    for (let j = 0; j <= last; j += 1) {
      // 파인더와 겹치는 세 모서리는 건너뛴다.
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const distance = Math.max(Math.abs(dx), Math.abs(dy));
          setFunction(positions[i] + dx, positions[j] + dy, distance !== 1);
        }
      }
    }
  }

  // 포맷 정보(오류정정 M · 마스크 값)
  const formatData = (0b00 << 3) | mask; // M = 0b00
  let remainder = formatData;
  for (let i = 0; i < 10; i += 1) remainder = (remainder << 1) ^ ((remainder >>> 9) * 0x537);
  const formatBits = ((formatData << 10) | remainder) ^ 0x5412;
  for (let i = 0; i <= 5; i += 1) setFunction(8, i, bit(formatBits, i));
  setFunction(8, 7, bit(formatBits, 6));
  setFunction(8, 8, bit(formatBits, 7));
  setFunction(7, 8, bit(formatBits, 8));
  for (let i = 9; i < 15; i += 1) setFunction(14 - i, 8, bit(formatBits, i));
  for (let i = 0; i < 8; i += 1) setFunction(size - 1 - i, 8, bit(formatBits, i));
  for (let i = 8; i < 15; i += 1) setFunction(8, size - 15 + i, bit(formatBits, i));
  setFunction(8, size - 8, true); // 항상 검은 모듈

  // 버전 정보(7 이상)
  if (version >= 7) {
    let versionRemainder = version;
    for (let i = 0; i < 12; i += 1) versionRemainder = (versionRemainder << 1) ^ ((versionRemainder >>> 11) * 0x1f25);
    const versionBits = (version << 12) | versionRemainder;
    for (let i = 0; i < 18; i += 1) {
      const dark = bit(versionBits, i);
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunction(a, b, dark);
      setFunction(b, a, dark);
    }
  }

  // 3) 코드워드 배치(오른쪽 아래부터 두 칸씩 지그재그)
  let index = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vertical = 0; vertical < size; vertical += 1) {
      for (let j = 0; j < 2; j += 1) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vertical : vertical;
        if (!isFunction[y][x] && index < codewords.length * 8) {
          modules[y][x] = bit(codewords[index >>> 3], 7 - (index & 7));
          index += 1;
        }
      }
    }
  }

  // 4) 마스크 적용
  const maskRule = (x: number, y: number): boolean => {
    switch (mask) {
      case 0:
        return (x + y) % 2 === 0;
      case 1:
        return y % 2 === 0;
      case 2:
        return x % 3 === 0;
      case 3:
        return (x + y) % 3 === 0;
      case 4:
        return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
      case 5:
        return ((x * y) % 2) + ((x * y) % 3) === 0;
      case 6:
        return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
      case 7:
        return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
      default:
        return false;
    }
  };
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!isFunction[y][x] && maskRule(x, y)) modules[y][x] = !modules[y][x];
    }
  }

  return { size, version, modules };
}

/** 흰 여백(quiet zone)까지 포함한 행렬. 기본 4칸. */
export function makeQrMatrix(text: string, options: { mask?: number; border?: number } = {}): QrMatrix {
  const mask = options.mask ?? 0;
  const border = options.border ?? 4;
  const core = buildMatrix(text, mask);
  const size = core.size + border * 2;
  const modules = Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => {
      const sourceY = y - border;
      const sourceX = x - border;
      if (sourceY < 0 || sourceX < 0 || sourceY >= core.size || sourceX >= core.size) return false;
      return core.modules[sourceY][sourceX];
    }),
  );
  return { size, version: core.version, modules };
}

/**
 * SVG 문자열. `color`는 검은 칸 색, `background`가 있으면 바탕을 채운다.
 * 한 줄짜리 `<path>`로 그려서 화면·인쇄 모두 선명하다.
 */
export function makeQrSvg(text: string, options: { color?: string; background?: string; border?: number } = {}) {
  const matrix = makeQrMatrix(text, { border: options.border ?? 4 });
  const { size, modules } = matrix;
  const path: string[] = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (modules[y][x]) path.push(`M${x} ${y}h1v1h-1z`);
    }
  }
  const background = options.background ? `<rect width="${size}" height="${size}" fill="${options.background}"/>` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img">` +
    background +
    `<path d="${path.join("")}" fill="${options.color ?? "#0F172A"}"/>` +
    `</svg>`
  );
}
