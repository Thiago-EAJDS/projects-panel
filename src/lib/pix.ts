/**
 * Static Pix BR Code (EMV MPM) payload, per the BCB "Manual de Padrões para
 * Iniciação do Pix". No amount (field 54): the payer types it.
 * Pure module: runs under `node --test`.
 */

export interface PixInput {
  key: string;
  name: string;
  city: string;
  /** Field 62/05. Static codes without a registered txid use "***". */
  txid?: string;
}

/** CRC16-CCITT-FALSE: poly 0x1021, init 0xFFFF, no reflection, no xorout. Uppercase hex, 4 chars. */
export function crc16(input: string): string {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(input)) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Strips diacritics and anything outside printable ASCII, collapses spaces. */
export function toPixAscii(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\x20-\x7e]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** EMV TLV: 2-digit id + 2-digit length + value. */
export function tlv(id: string, value: string): string {
  if (!/^\d{2}$/.test(id)) throw new Error(`Invalid EMV id "${id}"`);
  if (value.length === 0 || value.length > 99) {
    throw new Error(`EMV field ${id} must have 1..99 chars (got ${value.length})`);
  }
  return `${id}${String(value.length).padStart(2, '0')}${value}`;
}

export function buildPixPayload({ key, name, city, txid = '***' }: PixInput): string {
  const cleanKey = key.trim();
  if (!cleanKey || /[^\x21-\x7e]/.test(cleanKey)) throw new Error('Pix key must be non-empty ASCII');
  if (!/^(\*\*\*|[A-Za-z0-9]{1,25})$/.test(txid)) throw new Error(`Invalid Pix txid "${txid}"`);

  const cleanName = toPixAscii(name).slice(0, 25).trim();
  const cleanCity = toPixAscii(city).toUpperCase().slice(0, 15).trim();
  if (!cleanName) throw new Error('Pix receiver name is empty after sanitising');
  if (!cleanCity) throw new Error('Pix city is empty after sanitising');

  const merchantAccount = tlv('00', 'br.gov.bcb.pix') + tlv('01', cleanKey);
  const body =
    tlv('00', '01') +
    tlv('26', merchantAccount) +
    tlv('52', '0000') +
    tlv('53', '986') +
    tlv('58', 'BR') +
    tlv('59', cleanName) +
    tlv('60', cleanCity) +
    tlv('62', tlv('05', txid)) +
    '6304';
  return body + crc16(body);
}
