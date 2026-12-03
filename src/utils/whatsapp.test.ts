import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_WA_MESSAGE,
  HOTLINE_DISPLAY,
  HOTLINE_E164,
  WHATSAPP_QUICK_TOPICS,
  buildWhatsAppChatUrl,
  buildWhatsAppCopyText,
  formatWhatsAppPayload,
} from './whatsapp.ts';

test('buildWhatsAppChatUrl targets 6282137192562 with default message when empty', () => {
  const url = buildWhatsAppChatUrl('   ');
  assert.ok(url.startsWith(`https://wa.me/${HOTLINE_E164}?text=`));
  assert.equal(decodeURIComponent(url.split('?text=')[1]), DEFAULT_WA_MESSAGE);
});

test('buildWhatsAppChatUrl includes optional pseudonym alias and encodes special chars safely', () => {
  const url = buildWhatsAppChatUrl('Butuh bantuan & info #darurat?', 'Rani');
  assert.ok(url.startsWith('https://wa.me/6282137192562?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.equal(decoded, 'Halo, saya Rani.\n\nButuh bantuan & info #darurat?');
  assert.ok(!url.includes('#darurat'));
});

test('formatWhatsAppPayload and copy text preserve hotline display number', () => {
  const payload = formatWhatsAppPayload('Tolong hubungi saya', '');
  assert.equal(payload, 'Tolong hubungi saya');
  const copy = buildWhatsAppCopyText('Tolong hubungi saya', 'Sinta');
  assert.ok(copy.includes(HOTLINE_DISPLAY));
  assert.ok(copy.includes('+6282137192562'));
  assert.ok(copy.includes('Halo, saya Sinta.'));
  assert.equal(WHATSAPP_QUICK_TOPICS.length, 4);
});
