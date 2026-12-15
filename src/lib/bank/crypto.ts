/**
 * 비밀 프롬프트 뱅크 — 비밀번호 해시와 Access Key 생성.
 *
 * - 비밀번호는 PBKDF2-SHA256(210,000회)로만 저장한다. 평문은 어디에도 남기지 않는다.
 * - Access Key는 32자 알파벳(0·O·1·I 제외)에서 12자를 뽑아 BIZ-XXXX-XXXX-XXXX 형식으로 만든다.
 *   60비트라 추측으로 뚫기 어렵고, 사람이 전화로 읽어 줄 수 있는 형태다.
 * - Workers와 Node 모두에서 도는 WebCrypto만 쓴다.
 */

const KEY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const PBKDF2_ITERATIONS = 210_000;

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return bytes;
}

async function pbkdf2(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const baseKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  // TS 5.7의 typed array 제네릭과 WebCrypto의 BufferSource 요구를 맞춘다.
  // salt는 항상 이 함수가 새로 만든 Uint8Array라 ArrayBuffer를 가진다.
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: salt as unknown as BufferSource, iterations, hash: "SHA-256" },
    baseKey,
    256,
  );
  return new Uint8Array(bits);
}

/** 저장 형식: pbkdf2$반복수$염기64$해시 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await pbkdf2(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toBase64(salt)}$${toBase64(derived)}`;
}

/** 저장된 해시와 비교한다. 형식이 깨졌으면 false. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 10_000) return false;
  try {
    const salt = fromBase64(parts[2]);
    const expected = fromBase64(parts[3]);
    const derived = await pbkdf2(password, salt, iterations);
    if (derived.length !== expected.length) return false;
    // 길이가 같으므로 단순 비교로 충분하지만, 타이밍 차이를 줄이기 위해 XOR 누적.
    let diff = 0;
    for (let i = 0; i < derived.length; i += 1) diff |= derived[i] ^ expected[i];
    return diff === 0;
  } catch {
    return false;
  }
}

function randomKeyChars(length: number): string {
  const bytes = randomBytes(length);
  let result = "";
  for (const byte of bytes) result += KEY_ALPHABET[byte % KEY_ALPHABET.length];
  return result;
}

/** BIZ-XXXX-XXXX-XXXX */
export function generateAccessKey(): string {
  const raw = randomKeyChars(12);
  return `BIZ-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

/**
 * 사람이 붙여넣은 코드를 정규화한다.
 * - 앞뒤 공백, 가운데 공백, 소문자, 하이픈 누락을 모두 같은 코드로 본다.
 * - BIZ 접두어가 없어도 12자면 붙여 준다.
 */
export function normalizeAccessKey(input: unknown): string {
  if (typeof input !== "string") return "";
  const cleaned = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const body = cleaned.startsWith("BIZ") ? cleaned.slice(3) : cleaned;
  if (body.length !== 12) return cleaned ? `BIZ${body}` : "";
  return `BIZ-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
}

/** 세션 토큰·주문 id용 16진 문자열. */
export function randomToken(bytes = 24): string {
  return Array.from(randomBytes(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** BANK-20261210-7K3Q */
export function newOrderNo(now = new Date()): string {
  const date = now.toISOString().slice(0, 10).replace(/-/g, "");
  return `BANK-${date}-${randomKeyChars(4)}`;
}
