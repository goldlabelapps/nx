import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPromoShareEmailHtml,
  buildPromoShareEmailText,
} from '../dist/email/templates/promoShareEmailTemplate.js';

test('buildPromoShareEmailHtml - renders full size image, center-aligned message, View Promo CTA, and Skiddle homepage search button green without chips or Sent via Skiddle Promo', () => {
  const html = buildPromoShareEmailHtml({
    eventName: 'Warehouse Project Opening',
    heading: 'Check out Warehouse Project Opening on Skiddle!',
    imageUrl: 'https://example.com/whp-flyer.jpg',
    message: 'Can you believe this lineup? We have to go!',
    ctaLabel: 'View Promo',
    ctaUrl: 'https://www.skiddle.com/promo/43032215',
    appName: 'Skiddle',
    appLogoUrl: 'https://www.skiddle.com/favicon.ico',
    sentUsingLabel: 'Skiddle Promo',
    sentUsingUrl: 'https://www.skiddle.com',
  });

  // 1. Heading is rendered and centered
  assert.match(html, /<h1[^>]*text-align:center;[^>]*>\s*Check out Warehouse Project Opening on Skiddle!\s*<\/h1>/);

  // 2. Full size hero image (NOT a 48x48 icon)
  assert.match(html, /<img[^>]*src="https:\/\/example\.com\/whp-flyer\.jpg"/);
  assert.match(html, /max-width:536px;/);
  assert.match(html, /width:100%;/);
  assert.doesNotMatch(html, /width="48" height="48"/);

  // 3. Center-aligned message
  assert.match(html, /text-align:center;word-break:break-word;/);
  assert.match(html, /Can you believe this lineup\? We have to go!/);

  // 4. CTA button labeled "View Promo"
  assert.match(html, /View Promo/);
  assert.doesNotMatch(html, /View Event on Skiddle/);
  assert.match(html, /href="https:\/\/www\.skiddle\.com\/promo\/43032215"/);

  // 5. CTA button color is #00d26a (Skiddle homepage search button green)
  assert.match(html, /background-color:#00d26a/);

  // 6. No green badge chip rendered
  assert.doesNotMatch(html, /background-color:#e6fbf0/);
  assert.doesNotMatch(html, /🎟️/);

  // 7. No "Sent via Skiddle Promo" in footer
  assert.doesNotMatch(html, /Sent via Skiddle Promo/);
  assert.match(html, /Sent using <a/);
  assert.match(html, /Skiddle Promo/);
});

test('buildPromoShareEmailHtml - handles default fallback values and text version', () => {
  const html = buildPromoShareEmailHtml({
    eventName: 'Defected London',
    ctaUrl: 'https://www.skiddle.com/promo/123',
  });

  // Default CTA label is View Promo
  assert.match(html, /View Promo/);
  // Default button color is #00d26a
  assert.match(html, /background-color:#00d26a/);
  // Default fallback invitation message
  assert.match(html, /You&#39;ve been invited to check out Defected London on Skiddle\./);
  // No image rendered if not provided
  assert.doesNotMatch(html, /<img src=""/);

  // Text version test
  const text = buildPromoShareEmailText({
    eventName: 'Defected London',
    ctaUrl: 'https://www.skiddle.com/promo/123',
  });

  assert.match(text, /Check out Defected London on Skiddle!/);
  assert.match(text, /View Promo: https:\/\/www\.skiddle\.com\/promo\/123/);
});
