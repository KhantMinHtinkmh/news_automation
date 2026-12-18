const assert = require('node:assert/strict');
const test = require('node:test');
const desk = require('../lib/news-desk');
const { buildWorkflows } = require('../scripts/build-workflows');

test('story ids are stable 12-character hex and ignore tracking params', () => {
  const first = desk.storyId('https://example.com/story?utm_source=rss&id=1');
  const second = desk.storyId('https://example.com/story?id=1');
  assert.equal(first, second);
  assert.match(first, /^[0-9a-f]{12}$/);
});

test('collector keeps the newest unseen stories inside the window', () => {
  const now = Date.now();
  const items = [
    { title: 'Old', link: 'https://example.com/old', isoDate: new Date(now - 48 * 3600 * 1000).toISOString() },
    { title: 'New A', link: 'https://example.com/a?utm_medium=rss', isoDate: new Date(now - 2 * 3600 * 1000).toISOString(), contentSnippet: '<b>Hello</b>' },
    { title: 'New B', link: 'https://example.com/b', isoDate: new Date(now - 1 * 3600 * 1000).toISOString() },
    { title: 'New C', link: 'https://example.com/c', isoDate: new Date(now - 30 * 60 * 1000).toISOString() },
    { title: 'Seen', link: 'https://example.com/b', isoDate: new Date(now - 1 * 3600 * 1000).toISOString() },
  ];
  const seen = [desk.storyId('https://example.com/b')];
  const picked = desk.selectFeedItems(items, {
    lookbackHours: 12,
    maxPerFeed: 2,
    seenIds: seen,
    sourceName: 'BBC World',
    language: 'en',
  });
  assert.deepEqual(picked.map((row) => row.title), ['New C', 'New A']);
  assert.equal(picked[1].snippet, 'Hello');
  assert.equal(picked[0].source, 'BBC World');
  assert.equal(picked[0].status, 'new');
});

test('worker retries a stuck draft and sends unsent copy before new stories', () => {
  const now = Date.parse('2026-12-18T04:00:00Z');
  const rows = [
    { id: 'a', status: 'new', url: 'https://example.com/a', title: 'A', published_at: '2026-12-18T01:00:00Z' },
    { id: 'b', status: 'pending_review', url: 'https://example.com/b', title: 'B', headline_my: 'ခေါင်းစဉ်', telegram_message_id: '', published_at: '2026-12-18T00:00:00Z' },
    { id: 'c', status: 'drafting', url: 'https://example.com/c', title: 'C', published_at: '2026-12-18T02:00:00Z', updated_at: '2026-12-18T03:50:00Z' },
    { id: 'd', status: 'drafting', url: 'https://example.com/d', title: 'D', published_at: '2026-12-18T02:30:00Z', updated_at: '2026-12-18T02:00:00Z' },
    { id: 'e', status: 'approved', url: 'https://example.com/e', title: 'E', published_at: '2026-12-18T01:30:00Z' },
  ];
  const work = desk.pickWork(rows, 3, now, '123');
  assert.deepEqual(work.map((row) => row.id), ['b', 'a', 'd']);
  assert.equal(work[0].resendOnly, true);
  assert.equal(work[1].resendOnly, false);
  assert.deepEqual(desk.pickWork(rows, 3, now, '').map((row) => row.id), ['a', 'd']);
});

test('draft parser accepts JSON wrapped in extra text', () => {
  const draft = desk.parseDraft('Here you go:\n```json\n{"headline":"ခေါင်းစဉ်","body":"စာကိုယ်","facebook":"ဖေ့စ်ဘွတ်"}\n```');
  assert.equal(draft.headline, 'ခေါင်းစဉ်');
  assert.equal(draft.body, 'စာကိုယ်');
  assert.equal(desk.parseDraft('{"headline":"only"}'), null);
});

test('telegram buttons and replies become desk actions', () => {
  const button = desk.interpretTelegram({
    callback_query: {
      id: 'q1',
      data: 'publish:abc123',
      message: { message_id: 9, chat: { id: 42 } },
    },
  });
  assert.equal(button.action, 'publish');
  assert.equal(button.storyId, 'abc123');
  const reply = desk.interpretTelegram({
    message: { text: 'ခေါင်းစဉ်အသစ်\n\nစာကိုယ်အသစ်', chat: { id: 42 }, reply_to_message: { message_id: 9 } },
  });
  assert.equal(reply.kind, 'edit');
  assert.equal(desk.interpretTelegram({ message: { text: '/start', chat: { id: 1 } } }).kind, 'ignore');
});

test('publish waits for a page id and a draft, and a Facebook error does not mark the row published', () => {
  const story = { id: 'abc', status: 'pending_review', title: 'T', headline_my: 'ခေါင်းစဉ်', body_my: 'စာ', facebook_my: 'ဖေ့စ်', url: 'https://example.com/t', source: 'BBC' };
  const missingPage = desk.decide({ kind: 'callback', action: 'publish', chatId: 1, messageId: 2 }, story, '');
  assert.equal(missingPage.shouldPublish, false);
  assert.match(missingPage.telegramText, /facebookPageId/);
  const ready = desk.decide({ kind: 'callback', action: 'publish', chatId: 1, messageId: 2 }, story, '999');
  assert.equal(ready.shouldPublish, true);
  assert.equal(ready.patch.status, 'published');
  const failed = desk.applyFacebookResult(ready, { error: { message: 'token expired' } });
  assert.equal(failed.updateSheet, false);
  assert.match(failed.telegramText, /token expired/);
  const edit = desk.decide({ kind: 'edit', text: 'ခေါင်းစဉ်အသစ်\n\nစာကိုယ်အသစ်', chatId: 1, messageId: 2 }, story, '999');
  assert.equal(edit.patch.headline_my, 'ခေါင်းစဉ်အသစ်');
  assert.equal(edit.patch.body_my, 'စာကိုယ်အသစ်');
  assert.equal(edit.patch.status, 'pending_review');
});

test('photo cleanup tokens expire and cannot be reused', () => {
  const now = Date.parse('2026-12-18T04:00:00Z');
  const rows = [
    { token: 'fresh', story_id: 's1', expires_at: '2026-12-18T05:00:00Z', used: 'FALSE' },
    { token: 'old', story_id: 's2', expires_at: '2026-12-18T03:00:00Z', used: 'FALSE' },
    { token: 'spent', story_id: 's3', expires_at: '2026-12-18T05:00:00Z', used: 'TRUE' },
  ];
  assert.equal(desk.validateReservation('fresh', rows, now).authorized, true);
  assert.equal(desk.validateReservation('old', rows, now).reason, 'expired');
  assert.equal(desk.validateReservation('spent', rows, now).reason, 'already used');
  assert.equal(desk.validateReservation('missing', rows, now).reason, 'unknown token');
});

test('workflow files are importable and every code node parses', () => {
  const flows = buildWorkflows();
  assert.equal(flows.length, 4);
  const dollar = () => ({
    all: () => [],
    first: () => ({ json: {} }),
    item: { json: {} },
    isExecuted: false,
  });
    const starts = new Set([
      'n8n-nodes-base.scheduleTrigger',
      'n8n-nodes-base.manualTrigger',
      'n8n-nodes-base.telegramTrigger',
      'n8n-nodes-base.webhook',
      'n8n-nodes-base.stickyNote',
    ]);
    for (const flow of flows) {
    const names = new Set(flow.nodes.map((node) => node.name));
    assert.equal(names.size, flow.nodes.length);
    const incoming = new Set();
    for (const outputs of Object.values(flow.connections)) {
      for (const output of outputs.main) {
        for (const edge of output) incoming.add(edge.node);
      }
    }
    for (const node of flow.nodes) {
      if (starts.has(node.type)) continue;
      assert.equal(incoming.has(node.name), true, `${flow.name} / ${node.name} has no input`);
    }
    for (const [from, outputs] of Object.entries(flow.connections)) {
      assert.equal(names.has(from), true);
      for (const output of outputs.main) {
        for (const edge of output) assert.equal(names.has(edge.node), true);
      }
    }
    for (const node of flow.nodes) {
      if (!node.type.endsWith('.code')) continue;
      new Function('$', '$json', '$input', '$execution', '$getWorkflowStaticData', '$now', node.parameters.jsCode);
      assert.match(node.parameters.jsCode, /function storyId/);
    }
  }
});
