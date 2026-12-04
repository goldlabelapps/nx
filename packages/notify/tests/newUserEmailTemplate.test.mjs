import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNewUserEmailHtml, buildNewUserEmailText } from '../dist/email/templates/newUserEmailTemplate.js';

test('buildNewUserEmailHtml - defaults and structure matching echopay styling', () => {
  const html = buildNewUserEmailHtml({
    uid: 'test-uid-123',
    email: 'jane@example.com',
    displayName: 'Jane Doe',
    appName: 'Ed Tech',
    appUrl: 'https://ed-tech.co',
    appLogoUrl: 'https://ed-tech.co/png/favicon.png',
  });

  // 1. Dark theme background
  assert.match(html, /background-color:#0b0f17/);
  assert.match(html, /background-color:#111827/);

  // 2. Pill badge
  assert.match(html, /✦ New User/);
  assert.match(html, /rgba\(245,158,11,0\.12\)/);

  // 3. App branding and logos
  assert.match(html, /https:\/\/ed-tech\.co\/png\/favicon\.png/);
  assert.match(html, /Ed Tech/);

  // 4. User identifier & details
  assert.match(html, /jane@example\.com/);
  assert.match(html, /test-uid-123/);
  assert.match(html, /Active/);

  // 5. CTA button
  assert.match(html, /Open Ed Tech →/);
  assert.match(html, /href="https:\/\/ed-tech\.co\/?/);

  // 6. Footer attribution
  assert.match(html, /Sent with NX°/);
  assert.match(html, /href="https:\/\/nx\.goldlabel\.pro\/"/);
});

test('buildNewUserEmailText - plaintext fallback', () => {
  const text = buildNewUserEmailText({
    uid: 'test-uid-123',
    email: 'jane@example.com',
    displayName: 'Jane Doe',
    appName: 'GoldLabel',
    appUrl: 'https://goldlabel.pro',
  });

  assert.match(text, /\[New User\]/);
  assert.match(text, /New User Registration - GoldLabel/);
  assert.match(text, /jane@example\.com/);
  assert.match(text, /test-uid-123/);
  assert.match(text, /https:\/\/goldlabel\.pro/);
});
