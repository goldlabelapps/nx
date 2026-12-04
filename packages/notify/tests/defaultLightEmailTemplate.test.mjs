import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDefaultLightEmailHtml,
  buildDefaultLightEmailText,
  buildProspectEmailHtml,
  buildProspectEmailText,
} from '../dist/email/templates/defaultLightEmailTemplate.js';

test('buildDefaultLightEmailHtml - renders light mode palette and structure', () => {
  const html = buildDefaultLightEmailHtml({
    prospectName: 'Carl Cox',
    prospectEmail: 'carl@carlcox.com',
    token: 'prospect_token_777',
    appName: 'NX° Private',
    appUrl: 'https://private.goldlabel.pro',
    pitchUrl: 'https://listingslab.com/carl-cox?p=prospect_token_777',
    summaryText: 'Personalised presentation for Carl Cox Skiddle integration.',
    notes: 'Key follow-up regarding Q4 booking system.',
  });

  // 1. Light theme background & container
  assert.match(html, /background-color:#f1f5f9/);
  assert.match(html, /background-color:#ffffff/);
  assert.match(html, /border:1px solid #e2e8f0/);
  assert.match(html, /valign="top"/);
  assert.match(html, /vertical-align:top;/);

  // 2. Footer chip (greyscale, centered, labelled "Unsubscribe")
  assert.doesNotMatch(html, /Sent by WolfPack/);
  assert.match(html, /text-align:center;/);
  assert.match(html, /background-color:#f1f5f9/);
  assert.match(html, /color:#64748b/);
  assert.match(html, /font-size:10px/);
  assert.doesNotMatch(html, /text-transform:uppercase;/);

  // 3. Title & Heading (with no avatar set, shows nothing)
  assert.match(html, /Special Pitch for Carl Cox/);
  assert.doesNotMatch(html, /Active Pitch/);
  assert.doesNotMatch(html, /<img /);

  // 4. Content and notes
  assert.match(html, /Personalised presentation for Carl Cox Skiddle integration\./);
  assert.match(html, /text-align:center;" align="center">/);
  assert.match(html, /Key follow-up regarding Q4 booking system\./);

  // 5. CTA button linking to pitchUrl (friendly emerald green)
  assert.match(html, /View Your Pitch →/);
  assert.match(html, /href="https:\/\/listingslab\.com\/carl-cox\?p=prospect_token_777"/);
  assert.match(html, /background-color:#10b981/);
  assert.match(html, /linear-gradient\(135deg, #10b981 0%, #059669 100%\)/);

  // 6. Unsubscribe chip and absence of separate text link
  assert.match(html, /href="https:\/\/listingslab\.com\/unsubscribe\?email=carl%40carlcox\.com&amp;id=prospect_token_777"/);
  assert.match(html, /Unsubscribe/);
  assert.doesNotMatch(html, /font-size:11px;color:#94a3b8;/);
});

test('buildDefaultLightEmailText - plaintext fallback representation', () => {
  const text = buildDefaultLightEmailText({
    prospectName: 'Carl Cox',
    prospectEmail: 'carl@carlcox.com',
    token: 'prospect_token_777',
    appName: 'NX° Private',
    appUrl: 'https://private.goldlabel.pro',
    pitchUrl: 'https://listingslab.com/carl-cox?p=prospect_token_777',
    summaryText: 'Personalised presentation for Carl Cox Skiddle integration.',
  });

  assert.doesNotMatch(text, /\[🐺 WolfPack\]/);
  assert.match(text, /Special Pitch for Carl Cox - NX° Private/);
  assert.match(text, /Recipient: Carl Cox/);
  assert.match(text, /Access Token: prospect_token_777/);
  assert.match(text, /https:\/\/listingslab\.com\/carl-cox\?p=prospect_token_777/);
  assert.doesNotMatch(text, /Sent by WolfPack/);
  assert.match(text, /Unsubscribe: https:\/\/listingslab\.com\/unsubscribe\?email=carl%40carlcox\.com&id=prospect_token_777/);
});

test('buildProspectEmailHtml and buildProspectEmailText - alias verification', () => {
  assert.equal(typeof buildProspectEmailHtml, 'function');
  assert.equal(typeof buildProspectEmailText, 'function');

  const html = buildProspectEmailHtml({
    name: 'Skiddle Partner',
    ctaUrl: 'https://listingslab.com/carl-cox',
  });
  assert.match(html, /Special Pitch for Skiddle Partner/);
  assert.match(html, /background-color:#ffffff/);
});

test('buildDefaultLightEmailHtml - includes centered avatar icon and centered title when provided', () => {
  const html = buildDefaultLightEmailHtml({
    prospectName: 'Carl Cox',
    avatar: 'https://listingslab.com/carl-cox/avatar.jpg',
  });
  assert.match(html, /<img src="https:\/\/listingslab\.com\/carl-cox\/avatar\.jpg" alt="Carl Cox" width="48" height="48"/);
  assert.match(html, /<h1 style="[^"]*text-align:center;/);

  const htmlWithoutAvatar = buildDefaultLightEmailHtml({
    prospectName: 'Carl Cox',
  });
  assert.doesNotMatch(htmlWithoutAvatar, /<img /);
});

test('buildDefaultLightEmailHtml and buildDefaultLightEmailText accept icon and message props', () => {
  const customMessage = 'Exclusive invitation to join the pioneer group.';
  const iconUrl = 'https://example.com/icon.png';
  const html = buildDefaultLightEmailHtml({
    prospectName: 'Carl Cox',
    icon: iconUrl,
    message: customMessage,
  });

  assert.match(html, /<img src="https:\/\/example\.com\/icon\.png" alt="Carl Cox" width="48" height="48"/);
  assert.match(html, /Exclusive invitation to join the pioneer group\./);

  const text = buildDefaultLightEmailText({
    prospectName: 'Carl Cox',
    message: customMessage,
  });
  assert.match(text, /Exclusive invitation to join the pioneer group\./);
});

test('buildDefaultLightEmailHtml rewrites large data: URI to prospect avatar endpoint to prevent Gmail 102KB clipping', () => {
  const largeDataUri = 'data:image/png;base64,' + 'A'.repeat(2000);
  const html = buildDefaultLightEmailHtml({
    prospectName: 'Carl Cox',
    avatar: largeDataUri,
    token: 'pros_xyz_888',
  });

  assert.match(html, /<img src="https:\/\/private\.goldlabel\.pro\/api\/prospects\/pros_xyz_888\/avatar"/);
  assert.doesNotMatch(html, /data:image\/png;base64/);
});

test('buildDefaultLightEmailHtml embeds open tracking pixel when trackingPixelUrl is supplied', () => {
  const trackingPixelUrl = 'https://private.goldlabel.pro/api/prospects/track/open?pid=pros_123';
  const htmlWithPixel = buildDefaultLightEmailHtml({
    prospectName: 'Carl Cox',
    trackingPixelUrl,
  });
  assert.match(htmlWithPixel, /<img src="https:\/\/private\.goldlabel\.pro\/api\/prospects\/track\/open\?pid=pros_123"/);

  const htmlWithoutPixel = buildDefaultLightEmailHtml({
    prospectName: 'Carl Cox',
  });
  assert.doesNotMatch(htmlWithoutPixel, /\/api\/prospects\/track\/open/);
});
