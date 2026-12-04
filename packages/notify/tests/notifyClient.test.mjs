import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NotifyClient,
  createNotifyClient,
  sendNotifyEmail,
  sendNotifyMessage,
  getDocTimestampMs,
  isFingerprintLive,
  detectFingerprintEvent,
  DEFAULT_EMAIL_ENDPOINT,
  DEFAULT_MESSAGE_ENDPOINT,
  sendPing,
} from '../dist/index.js';

test('NotifyClient sends apiKey in POST JSON body for email and message', async () => {
  const calls = [];
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async (url, init) => {
    calls.push({
      url: String(url),
      method: init?.method,
      headers: init?.headers,
      body: JSON.parse(String(init?.body || '{}')),
    });
    return new Response(
      JSON.stringify({
        success: true,
        severity: 'success',
        message: 'ok',
        messageId: 'msg_1',
        sentCount: 1,
        data: { id: 'email_1' },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    const client = new NotifyClient({ apiKey: 'pk_live_nx_test123' });

    const emailRes = await client.email({
      to: 'hello@goldlabel.pro',
      subject: 'Test Subject',
      body: 'Test Body',
    });
    assert.equal(emailRes.success, true);
    assert.equal(emailRes.id, 'email_1');
    assert.equal(calls[0].url, DEFAULT_EMAIL_ENDPOINT);
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[0].body.apiKey, 'pk_live_nx_test123');
    assert.equal(calls[0].body.to, 'hello@goldlabel.pro');

    const msgRes = await client.message({
      title: 'Realtime Msg',
      body: 'Hello Firestore',
    });
    assert.equal(msgRes.success, true);
    assert.equal(calls[1].url, DEFAULT_MESSAGE_ENDPOINT);
    assert.equal(calls[1].body.apiKey, 'pk_live_nx_test123');
    assert.equal(calls[1].body.body, 'Hello Firestore');

    // Test createNotifyClient factory and sendEmail / sendMessage aliases
    const factoryClient = createNotifyClient({ apiKey: 'pk_live_factory' });
    await factoryClient.sendEmail({ to: 'factory@test.com', subject: 'F' });
    assert.equal(calls[2].url, DEFAULT_EMAIL_ENDPOINT);
    assert.equal(calls[2].body.apiKey, 'pk_live_factory');

    await factoryClient.sendMessage({ body: 'FMsg' });
    assert.equal(calls[3].url, DEFAULT_MESSAGE_ENDPOINT);
    assert.equal(calls[3].body.apiKey, 'pk_live_factory');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('standalone functions reject missing apiKey', async () => {
  await assert.rejects(
    () => sendNotifyEmail({ apiKey: '', to: 'a@b.com', subject: 'Hi' }),
    /apiKey is required/
  );
  await assert.rejects(
    () => sendNotifyMessage({ apiKey: '', body: 'Body' }),
    /apiKey is required/
  );
});

test('Firestore helpers parse timestamps and detect live fingerprints and operator events', () => {
  const now = Date.now();
  assert.equal(getDocTimestampMs(now), now);
  assert.equal(getDocTimestampMs({ toMillis: () => 12345 }), 12345);
  assert.equal(
    isFingerprintLive({ id: 'd1', deviceId: 'd1', lastSeen: now - 5000 }, 35000),
    true
  );
  assert.equal(
    isFingerprintLive({ id: 'd2', deviceId: 'd2', lastSeen: now - 60000 }, 35000),
    false
  );

  // Routine heartbeat should not trigger operator event
  assert.equal(
    detectFingerprintEvent(
      { id: 'd1', deviceId: 'd1', pingCount: 1, lastSeen: now - 10000 },
      { id: 'd1', deviceId: 'd1', pingCount: 2, lastSeen: now }
    ),
    null
  );

  // Operator saving a change to name/notes/status triggers event
  const ev = detectFingerprintEvent(
    { id: 'd1', deviceId: 'd1', name: '', status: 'active' },
    { id: 'd1', deviceId: 'd1', name: 'Lead Dev MacBook', status: 'trusted' }
  );
  assert.ok(ev);
  assert.deepEqual(ev.changedFields, ['name', 'status']);
  assert.equal(ev.summary, 'Device named "Lead Dev MacBook"');
});

test('sendPing passes PingResult with isNew to onSuccess', async () => {
  const originalFetch = globalThis.fetch;
  const originalWindow = globalThis.window;
  const dispatchedEvents = [];

  globalThis.window = {
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: (ev) => {
      dispatchedEvents.push(ev);
      return true;
    },
    location: { hostname: 'localhost' },
    localStorage: { getItem: () => null, setItem: () => {} },
    sessionStorage: { getItem: () => null, setItem: () => {} },
    navigator: { userAgent: 'test-agent', language: 'en-US' },
    screen: { width: 1920, height: 1080, colorDepth: 24 },
  };

  globalThis.fetch = async (_url, _init) => {
    return new Response(
      JSON.stringify({
        success: true,
        deviceId: 'dev_test_456',
        isNew: true,
        message: 'Fingerprint telemetry recorded successfully',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    let successTelemetry = null;
    let successResult = null;

    let pingError = null;
    const res = await sendPing({
      apiKey: 'pk_live_nx_test',
      endpoint: 'https://private.goldlabel.pro/api/notify/ping',
      force: true,
      onSuccess: (telemetry, result) => {
        successTelemetry = telemetry;
        successResult = result;
      },
      onError: (err) => {
        pingError = err;
      },
    });

    if (!res) {
      throw pingError || new Error('res is null with no error');
    }

    assert.ok(res);
    assert.equal(successTelemetry.apiKey, 'pk_live_nx_test');
    assert.ok(successResult);
    assert.equal(successResult.success, true);
    assert.equal(successResult.isNew, true);
    assert.equal(successResult.deviceId, 'dev_test_456');
    assert.equal(successTelemetry.isSessionStart, true);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalWindow !== undefined) {
      globalThis.window = originalWindow;
    } else {
      delete globalThis.window;
    }
  }
});

test('sendPing dispatches notify:fingerprint-revisit event when isRevisit is returned', async () => {
  const originalFetch = globalThis.fetch;
  const originalWindow = globalThis.window;
  const dispatchedEvents = [];

  globalThis.window = {
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: (ev) => {
      dispatchedEvents.push(ev);
      return true;
    },
    location: { hostname: 'goldlabel.pro', origin: 'https://goldlabel.pro' },
    localStorage: { getItem: () => null, setItem: () => {} },
    sessionStorage: { getItem: () => null, setItem: () => {} },
    navigator: { userAgent: 'test-agent', language: 'en-US' },
    screen: { width: 1920, height: 1080, colorDepth: 24 },
  };

  globalThis.fetch = async (_url, _init) => {
    return new Response(
      JSON.stringify({
        success: true,
        deviceId: 'dev_test_revisit_789',
        isNew: false,
        isRevisit: true,
        message: 'Revisit recorded',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    let successTelemetry = null;
    let successResult = null;

    await sendPing({
      apiKey: 'pk_live_goldlabel',
      endpoint: 'https://private.goldlabel.pro/api/notify/ping',
      force: true,
      onSuccess: (telemetry, result) => {
        successTelemetry = telemetry;
        successResult = result;
      },
    });

    assert.ok(successTelemetry);
    assert.ok(successResult);
    assert.equal(successResult.isRevisit, true);
    assert.equal(dispatchedEvents.length, 1);
    assert.equal(dispatchedEvents[0].type, 'notify:fingerprint-revisit');
    assert.equal(dispatchedEvents[0].detail.result.isRevisit, true);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalWindow !== undefined) {
      globalThis.window = originalWindow;
    } else {
      delete globalThis.window;
    }
  }
});

test('DEFAULT_FIREBASE_WEB_CONFIG defines valid project configuration without missing projectId', async () => {
  const { DEFAULT_FIREBASE_WEB_CONFIG } = await import('../dist/index.js');
  assert.ok(DEFAULT_FIREBASE_WEB_CONFIG.projectId, 'projectId must be defined in default Firebase config');
  assert.ok(DEFAULT_FIREBASE_WEB_CONFIG.apiKey, 'apiKey must be defined in default Firebase config');
  assert.ok(DEFAULT_FIREBASE_WEB_CONFIG.appId, 'appId must be defined in default Firebase config');
});

test('sendTemplatedEmail suppresses dispatch when CI_SKIP_TEST_EMAILS is true', async () => {
  const previous = process.env.CI_SKIP_TEST_EMAILS;
  try {
    process.env.CI_SKIP_TEST_EMAILS = 'true';
    const { sendTemplatedEmail } = await import('../dist/index.js');
    const result = await sendTemplatedEmail({
      apiKey: 'test-key',
      payload: { to: 'nobody@goldlabel.pro', subject: 'Test' },
    });
    assert.equal(result.id, 'simulated-ci-test-email');
  } finally {
    if (previous !== undefined) {
      process.env.CI_SKIP_TEST_EMAILS = previous;
    } else {
      delete process.env.CI_SKIP_TEST_EMAILS;
    }
  }
});
