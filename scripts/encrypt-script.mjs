// 발표 대본(content/script.md)을 암호로 잠가 lib/script.enc.ts 에 씁니다.
// 사용: SCRIPT_PASSWORD='<암호>' node scripts/encrypt-script.mjs   (그다음 npm run build)
// 암호는 어느 파일에도 저장하지 않습니다. 사이트에는 잠긴 값만 들어가고, 원문(content/)은 배포에서 빠집니다.
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const password = process.env.SCRIPT_PASSWORD;
if (!password) {
  console.error('SCRIPT_PASSWORD 환경 변수로 암호를 넘겨 주세요.');
  process.exit(1);
}

const ITER = 600_000; // PBKDF2-SHA256 반복 횟수 (브라우저에서 푸는 데 1초 안쪽)
const text = readFileSync(new URL('../content/script.md', import.meta.url), 'utf8');
const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));

const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
  base,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt'],
);
const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text)));

const b64 = (u) => Buffer.from(u).toString('base64');
const payload = { v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), data: b64(data) };
const out = `// 자동 생성 파일입니다. 직접 고치지 말고 scripts/encrypt-script.mjs 로 다시 만드세요.
// 발표 대본을 AES-GCM(256비트) + PBKDF2-SHA256(${ITER.toLocaleString('en-US')}회)로 잠근 값이며, 암호 없이는 풀 수 없습니다.
export const SCRIPT_CIPHER = ${JSON.stringify(payload, null, 2)} as const;
`;
writeFileSync(new URL('../lib/script.enc.ts', import.meta.url), out);
console.log(`잠금 완료: 원문 ${text.length.toLocaleString('en-US')}자 → 암호문 ${data.length.toLocaleString('en-US')}바이트`);
