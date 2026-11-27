/**
 * QR code as an SVG string, generated at BUILD time (no client JS, no network).
 * Output is produced by us from a trusted payload, so it is safe to inline.
 */
import QRCode from 'qrcode';

export interface QrOptions {
  /** Accessible name; rendered as <title> + role="img". */
  label: string;
  margin?: number;
}

export async function qrSvg(payload: string, { label, margin = 2 }: QrOptions): Promise<string> {
  const svg = await QRCode.toString(payload, { type: 'svg', errorCorrectionLevel: 'M', margin });
  const safeLabel = label.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  return svg
    .replace('<svg ', `<svg role="img" aria-label="${safeLabel}" `)
    .replace(/>/, `><title>${safeLabel}</title>`);
}
