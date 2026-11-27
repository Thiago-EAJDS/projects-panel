/**
 * Generates public/ads.txt from PUBLIC_ADSENSE_CLIENT (runs before dev/build).
 * Without a client: writes a comment-only file (valid, declares no sellers).
 * Usage: node scripts/gen-ads-txt.ts
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

try {
  process.loadEnvFile();
} catch {
  // no .env: use the real environment
}

const GOOGLE_TAG_ID = 'f08c47fec0942fa0';
const target = fileURLToPath(new URL('../public/ads.txt', import.meta.url));
const client = (process.env['PUBLIC_ADSENSE_CLIENT'] ?? '').trim();

let content: string;
if (!client) {
  content = '# ads.txt — PUBLIC_ADSENSE_CLIENT not set; no authorized sellers declared.\n';
  console.log('[ads.txt] PUBLIC_ADSENSE_CLIENT empty: wrote comment-only public/ads.txt');
} else {
  const match = /^(?:ca-)?(pub-\d{16})$/.exec(client);
  if (!match) {
    console.error(`[ads.txt] Invalid PUBLIC_ADSENSE_CLIENT "${client}" (expected ca-pub-<16 digits>)`);
    process.exit(1);
  }
  content = `google.com, ${match[1]}, DIRECT, ${GOOGLE_TAG_ID}\n`;
  console.log(`[ads.txt] wrote public/ads.txt for ${match[1]}`);
}

mkdirSync(fileURLToPath(new URL('../public/', import.meta.url)), { recursive: true });
writeFileSync(target, content);
