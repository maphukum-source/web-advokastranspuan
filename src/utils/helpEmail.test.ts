import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_HELP_RECIPIENT_EMAIL,
  buildHelpEmailContent,
  buildHelpMailtoUrl,
  escapeHtml,
  sanitizeEmailHeader,
} from './helpEmail.ts';

test('DEFAULT_HELP_RECIPIENT_EMAIL targets mapmaipendipsikologi@gmail.com', () => {
  assert.equal(DEFAULT_HELP_RECIPIENT_EMAIL, 'mapmaipendipsikologi@gmail.com');
});

test('sanitizeEmailHeader removes CR/LF injection sequences cleanly', () => {
  const injected = 'Rara\r\nBcc: attacker@evil.test\nSubject: Hijacked';
  const cleaned = sanitizeEmailHeader(injected);
  assert.ok(!cleaned.includes('\r'));
  assert.ok(!cleaned.includes('\n'));
  assert.equal(cleaned, 'Rara Bcc: attacker@evil.test Subject: Hijacked');
});

test('buildHelpEmailContent escapes HTML tags in user input and marks urgent requests', () => {
  const result = buildHelpEmailContent({
    referenceId: 'ADV-9A2F1C',
    alias: 'Sinta <script>alert(1)</script>',
    topik: 'Pendampingan hukum',
    kontak: '0812-3456-7890',
    cerita: 'Butuh bantuan <b>segera</b> & pendampingan.',
    darurat: true,
    createdAt: '2026-12-02T14:30:00.000Z',
  });

  assert.match(result.subject, /^\[DARURAT\] Permintaan Bantuan ADV-9A2F1C/);
  assert.match(result.text, /0812-3456-7890/);
  assert.ok(!result.html.includes('<script>'));
  assert.ok(result.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(result.html.includes('PRIORITAS DARURAT'));
  assert.equal(escapeHtml(`"a" & 'b'`), '&quot;a&quot; &amp; &#39;b&#39;');
});

test('buildHelpMailtoUrl creates properly encoded mailto link for recipient', () => {
  const url = buildHelpMailtoUrl({
    referenceId: 'ADV-123456',
    alias: 'Rara',
    topik: 'Konseling psikososial',
    kontak: 'rara@example.org',
    cerita: 'Ingin menjadwalkan konseling.',
    darurat: false,
    createdAt: '2026-12-02T14:30:00.000Z',
  });

  assert.ok(url.startsWith('mailto:mapmaipendipsikologi%40gmail.com?subject='));
  assert.ok(url.includes('ADV-123456'));
});
