import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  ProspectTracker,
  useProspectTracker,
  useProspect,
  trackProspectVisit,
  trackProspectContactAction,
  trackCurrentProspectContact,
  getStoredProspect,
  saveStoredProspect,
  clearStoredProspect,
  interpolateProspectCopy,
  resolveProspectEndpoint,
  isAutomatedCrawlerOrBot,
  DEFAULT_PROSPECT_TRACK_ENDPOINT,
  Ping,
} from '../dist/index.js';

test('ProspectTracker exports are present and correctly typed', () => {
  assert.equal(typeof ProspectTracker, 'function');
  assert.equal(typeof useProspectTracker, 'function');
  assert.equal(typeof useProspect, 'function');
  assert.equal(typeof trackProspectVisit, 'function');
  assert.equal(typeof trackProspectContactAction, 'function');
  assert.equal(typeof trackCurrentProspectContact, 'function');
  assert.equal(typeof getStoredProspect, 'function');
  assert.equal(typeof saveStoredProspect, 'function');
  assert.equal(typeof clearStoredProspect, 'function');
  assert.equal(typeof interpolateProspectCopy, 'function');
  assert.equal(typeof resolveProspectEndpoint, 'function');
  assert.equal(typeof isAutomatedCrawlerOrBot, 'function');
});

test('resolveProspectEndpoint resolves default and variants correctly', () => {
  assert.equal(
    resolveProspectEndpoint(),
    DEFAULT_PROSPECT_TRACK_ENDPOINT
  );
  assert.equal(
    resolveProspectEndpoint('https://private.goldlabel.pro/api/notify/ping'),
    'https://private.goldlabel.pro/api/prospects/track/click'
  );
  assert.equal(
    resolveProspectEndpoint('https://custom.domain.com/notify/ping'),
    'https://custom.domain.com/prospects/track/click'
  );
  assert.equal(
    resolveProspectEndpoint('https://custom.domain.com/prospects/track/click'),
    'https://custom.domain.com/prospects/track/click'
  );
});

test('interpolateProspectCopy replaces placeholders correctly', () => {
  const template = 'Hello {{name}}, welcome from {{company}} for {{role}}!';
  const interpolated = interpolateProspectCopy(template, {
    id: 'pros_123',
    name: 'Ada Lovelace',
    company: 'Analytical Engine Corp',
    role: 'Lead Architect',
  });
  assert.equal(
    interpolated,
    'Hello Ada Lovelace, welcome from Analytical Engine Corp for Lead Architect!'
  );

  const fallback = interpolateProspectCopy(template, null);
  assert.equal(fallback, 'Hello , welcome from Your Team for !');
});

test('ProspectTracker renders null by default during SSR and matches static markup', () => {
  const html = renderToStaticMarkup(React.createElement(ProspectTracker));
  assert.equal(html, '');

  const htmlDev = renderToStaticMarkup(
    React.createElement(ProspectTracker, { showDevOutput: true })
  );
  assert.match(htmlDev, /data-testid="prospect-tracker-active"/);
});

test('Ping accepts trackProspects and prospectEndpoint props seamlessly', () => {
  const html = renderToStaticMarkup(
    React.createElement(Ping, {
      apiKey: 'test-key',
      trackProspects: true,
      prospectEndpoint: 'https://private.goldlabel.pro/api/prospects/track/click',
    })
  );
  assert.equal(typeof html, 'string');
});
