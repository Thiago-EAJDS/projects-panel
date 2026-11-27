import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPixPayload, crc16, tlv, toPixAscii } from '../../src/lib/pix.ts';
import { donate } from '../../src/config/site.ts';

test('crc16 matches the CRC-16/CCITT-FALSE check value', () => {
  // Standard check value for "123456789".
  assert.equal(crc16('123456789'), '29B1');
});

test('reproduces the static BR Code example from the BCB manual', () => {
  const expected =
    '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-426655440000' +
    '5204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D';
  const payload = buildPixPayload({
    key: '123e4567-e12b-12d1-a456-426655440000',
    name: 'Fulano de Tal',
    city: 'BRASILIA',
  });
  assert.equal(payload, expected);
});

test('strips accents and truncates name (25) and city (15)', () => {
  assert.equal(toPixAscii('Thiago Araújo'), 'Thiago Araujo');
  const payload = buildPixPayload({
    key: 'k',
    name: 'José da Conceição Albuquerque Neto',
    city: 'São José dos Campos',
  });
  assert.match(payload, /5925Jose da Conceicao Albuque/);
  assert.match(payload, /6015SAO JOSE DOS CA/);
});

test('payload ends with a valid CRC over everything before it', () => {
  const payload = buildPixPayload({ key: donate.pix.key, name: donate.pix.receiverName, city: donate.pix.city });
  assert.ok(payload.startsWith('000201'));
  assert.ok(payload.includes('0014br.gov.bcb.pix0136a12b1380-8f63-4e60-a290-eb628c22cb1b'));
  assert.ok(payload.includes('5913THIAGO ARAUJO6008TERESINA'));
  assert.equal(payload.slice(-4), crc16(payload.slice(0, -4)));
});

test('rejects invalid input', () => {
  assert.throws(() => tlv('1', 'x'));
  assert.throws(() => tlv('01', 'x'.repeat(100)));
  assert.throws(() => buildPixPayload({ key: '', name: 'a', city: 'b' }));
  assert.throws(() => buildPixPayload({ key: 'k', name: 'a', city: 'b', txid: 'bad id!' }));
});
