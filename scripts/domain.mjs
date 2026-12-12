import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

export function validateOrigin(value) {
  const input = value?.trim();
  if (!input) throw new Error('Production requires PUBLIC_ORIGIN. Set the canonical HTTPS origin first.');
  const invalid = () => {
    throw new Error('PUBLIC_ORIGIN must be an HTTPS domain without credentials, port, path, query or fragment.');
  };
  if (!/^https:\/\/[^/?#@\\:\s]+\/?$/i.test(input)) invalid();
  let url;
  try { url = new URL(input); } catch { invalid(); }
  const labels = url.hostname.split('.');
  if (labels.length < 2 || url.hostname.length > 253 ||
      !labels.every(s => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s)) ||
      /^[0-9]+$/.test(labels.at(-1)) ||
      ['local','localhost','example','invalid','test'].includes(labels.at(-1))) invalid();
  return url.origin;
}

export function productionOrigin() {
  const file = '.env.production.local';
  const values = existsSync(file) ? parseEnv(readFileSync(file, 'utf8')) : {};
  if (process.env.PUBLIC_PREVIEW_ORIGIN?.trim() || values.PUBLIC_PREVIEW_ORIGIN?.trim()) {
    throw new Error('Unset PUBLIC_PREVIEW_ORIGIN before a production build.');
  }
  return validateOrigin(process.env.PUBLIC_ORIGIN?.trim() || values.PUBLIC_ORIGIN);
}
