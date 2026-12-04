import test from 'node:test';
import assert from 'node:assert/strict';
import { buildShareEmailHtml } from '../dist/email/templates/shareEmailTemplate.js';

test('buildShareEmailHtml - defaults and structure', () => {
  const html = buildShareEmailHtml({
    url: 'https://gpxroute.pro/james-wards-lunch',
    title: "James Ward's Lunch",
    description: "Explore James Ward's Lunch in 3D satellite view on GpxRoute°",
  });

  // 1. Logo uses actual favicon image
  assert.match(html, /<img\s+src="https:\/\/gpxroute\.pro\/png\/favicon\.png"/);
  assert.match(html, /alt="GpxRoute°"/);

  // 2. Keeps View Route button
  assert.match(html, /View Route\s*→/);
  assert.match(html, /href="https:\/\/gpxroute\.pro\/james-wards-lunch"/);

  // 3. Replaces description with message when message is present
  // In this test, no message, so description is shown
  assert.match(html, /Explore James Ward&#39;s Lunch in 3D satellite view on GpxRoute°/);

  // 4. Alert section is removed
  assert.doesNotMatch(html, /Message from/);
  assert.doesNotMatch(html, /background-color:\s*#f0fdf4/);

  // 5. "Or open this link in your browser" is removed
  assert.doesNotMatch(html, /Or open this link in your browser/);

  // 6. Contains link to GPX licensing page
  assert.match(html, /href="https:\/\/gpxroute\.pro\/licensing"/);
  assert.match(html, /Licence GpxRoute°/);

  // 7. Contains Powered by NX° linking to https://nx.goldlabel.pro/
  assert.match(html, /Powered by\s*<a\s+href="https:\/\/nx\.goldlabel\.pro\/"/);
  assert.match(html, /NX°\s*<\/a>/);
});

test('buildShareEmailHtml - message replaces description when present', () => {
  const html = buildShareEmailHtml({
    url: 'https://gpxroute.pro/james-wards-lunch',
    title: "James Ward's Lunch",
    description: "Explore James Ward's Lunch in 3D satellite view on GpxRoute°",
    message: 'here is a message from chris',
    senderEmail: 'listingslab@gmail.com',
  });

  // Message replaces description
  assert.match(html, /here is a message from chris/);
  assert.doesNotMatch(html, /Explore James Ward/);

  // Still no alert box
  assert.doesNotMatch(html, /Message from/);
  assert.doesNotMatch(html, /listingslab@gmail\.com/);
});
