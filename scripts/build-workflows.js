const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SPREADSHEET_ID = '1dQVihM8BHMkWFqEW_oL__FVS2sH2JLl3h4ZEbzLZaUo';
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`;

const STORY_FIELDS = [
  'id',
  'status',
  'source',
  'language',
  'title',
  'url',
  'snippet',
  'published_at',
  'headline_my',
  'body_my',
  'facebook_my',
  'image_url',
  'telegram_chat_id',
  'telegram_message_id',
  'error',
  'created_at',
  'updated_at',
];

function libSource() {
  const file = fs.readFileSync(path.join(__dirname, '..', 'lib', 'news-desk.js'), 'utf8');
  return file.replace(/\nif \(typeof module[\s\S]*$/, '\n');
}

function code(name, position, jsCode, mode) {
  return {
    id: crypto.randomUUID(),
    name,
    type: 'n8n-nodes-base.code',
    typeVersion: 2,
    position,
    parameters: {
      mode: mode || 'runOnceForAllItems',
      language: 'javaScript',
      jsCode: `${libSource()}\n${jsCode.trim()}\n`,
    },
  };
}

function sticky(name, position, content, width, height) {
  return {
    id: crypto.randomUUID(),
    name,
    type: 'n8n-nodes-base.stickyNote',
    typeVersion: 1,
    position,
    parameters: { content, width: width || 420, height: height || 220, color: 5 },
  };
}

function triggerPair(scheduleParams) {
  return [
    {
      id: crypto.randomUUID(),
      name: 'Every cycle',
      type: 'n8n-nodes-base.scheduleTrigger',
      typeVersion: 1.2,
      position: [0, 280],
      parameters: { rule: { interval: [scheduleParams] } },
    },
    {
      id: crypto.randomUUID(),
      name: 'Run once',
      type: 'n8n-nodes-base.manualTrigger',
      typeVersion: 1,
      position: [0, 480],
      parameters: {},
    },
  ];
}

function sheets(name, position, operation, sheetName, columns) {
  const parameters = {
    operation,
    documentId: { __rl: true, mode: 'id', value: SPREADSHEET_ID },
    sheetName: { __rl: true, mode: 'name', value: sheetName },
    options: {},
  };
  if (columns) parameters.columns = columns;
  return {
    id: crypto.randomUUID(),
    name,
    type: 'n8n-nodes-base.googleSheets',
    typeVersion: 4.5,
    position,
    parameters,
    credentials: { googleSheetsOAuth2Api: { name: 'Google Sheets account' } },
    onError: 'continueRegularOutput',
    alwaysOutputData: operation === 'read',
  };
}

function schema(fields) {
  return fields.map((id) => ({
    id,
    displayName: id,
    required: false,
    defaultMatch: false,
    display: true,
    type: 'string',
    canBeUsedToMatch: true,
  }));
}

function definedColumns(fields, expressions, matching) {
  const value = {};
  for (const field of fields) value[field] = expressions[field];
  return {
    mappingMode: 'defineBelow',
    value,
    matchingColumns: matching || [],
    schema: schema(fields),
  };
}

function link(connections, from, to, fromIndex) {
  const output = fromIndex || 0;
  if (!connections[from]) connections[from] = { main: [] };
  while (connections[from].main.length <= output) connections[from].main.push([]);
  const targets = Array.isArray(to) ? to : [to];
  for (const target of targets) {
    connections[from].main[output].push({ node: target, type: 'main', index: 0 });
  }
}

function workflow(name, nodes, connections) {
  return {
    name,
    nodes,
    connections,
    settings: { executionOrder: 'v1', timezone: 'Asia/Yangon' },
    staticData: null,
    pinData: {},
  };
}

function collector() {
  const [schedule, manual] = triggerPair({ field: 'minutes', minutesInterval: 30 });
  const nodes = [
    schedule,
    manual,
    sticky(
      'How the collector works',
      [-40, 40],
      `## Source collector\n\nEvery 30 minutes this reads **Sources** in the [News Desk sheet](${SHEET_URL}), drops stories older than the lookback window, and appends new rows to **Stories**.\n\nAdd a wire by inserting a row. Set enabled to TRUE or FALSE.\n\nTurn US wires on from the sheet when you want them. BBC, Guardian, Al Jazeera, the Myanmar desks, and the other enabled rows already run.`,
      460,
      230,
    ),
    sheets('Read Config', [260, 360], 'read', 'Config'),
    sheets('Read Seen', [500, 360], 'read', 'Seen'),
    code(
      'Pack desk',
      [740, 360],
      `const cfg = configMap($('Read Config').all().map((item) => item.json));
const seenIds = [];
for (const item of $input.all()) {
  if (item.json && item.json.id && item.json.url) seenIds.push(String(item.json.id));
}
return [{ json: { cfg, seenIds } }];`,
    ),
    sheets('Read Sources', [980, 360], 'read', 'Sources'),
    code(
      'Enabled sources',
      [1220, 360],
      `const sources = [];
for (const item of $input.all()) {
  const row = item.json || {};
  if (String(row.enabled).toLowerCase() !== 'true') continue;
  if (!row.rss_url || !row.name) continue;
  sources.push({ json: row });
}
return sources;`,
    ),
    {
      id: crypto.randomUUID(),
      name: 'Loop Feeds',
      type: 'n8n-nodes-base.splitInBatches',
      typeVersion: 3,
      position: [1460, 360],
      parameters: { batchSize: 1, options: {} },
    },
    {
      id: crypto.randomUUID(),
      name: 'RSS Read',
      type: 'n8n-nodes-base.rssFeedRead',
      typeVersion: 1.1,
      position: [1700, 460],
      parameters: { url: '={{ $json.rss_url }}', options: {} },
      onError: 'continueRegularOutput',
      alwaysOutputData: true,
      retryOnFail: true,
      maxTries: 2,
      waitBetweenTries: 3000,
    },
    code(
      'Tag Source',
      [1940, 460],
      `const source = $('Loop Feeds').item.json || {};
return {
  json: {
    ...$json,
    sourceName: source.name || 'RSS',
    sourceLanguage: source.language || '',
  },
};`,
      'runOnceForEachItem',
    ),
    code(
      'Keep Fresh',
      [2180, 460],
      `const pack = $('Pack Desk').first().json;
const tagged = $input.all().map((item) => item.json);
const memory = $getWorkflowStaticData('global');
const runId = typeof $execution === 'undefined' ? 'run' : String($execution.id);
if (memory.seenRun !== runId) {
  memory.seenRun = runId;
  memory.extraSeen = [];
}
const picked = selectFeedItems(tagged, {
  lookbackHours: pack.cfg.lookbackHours,
  maxPerFeed: pack.cfg.maxPerFeed,
  seenIds: [...(pack.seenIds || []), ...(memory.extraSeen || [])],
  sourceName: (tagged.find((row) => row.sourceName) || {}).sourceName || 'RSS',
  language: (tagged.find((row) => row.sourceLanguage) || {}).sourceLanguage || '',
});
memory.extraSeen = [...(memory.extraSeen || []), ...picked.map((row) => row.id)];
return picked.map((row) => ({ json: row }));`,
    ),
    code('Batch Done', [1940, 680], 'return [{ json: { done: true } }];'),
    sheets(
      'Append Story',
      [2420, 360],
      'append',
      'Stories',
      definedColumns(
        STORY_FIELDS,
        Object.fromEntries(STORY_FIELDS.map((field) => [field, `={{ $json.${field} }}`])),
      ),
    ),
    sheets(
      'Append Seen',
      [2420, 560],
      'append',
      'Seen',
      definedColumns(['id', 'url', 'seen_at'], {
        id: '={{ $json.id }}',
        url: '={{ $json.url }}',
        seen_at: '={{ $json.created_at }}',
      }),
    ),
    {
      id: crypto.randomUUID(),
      name: 'Collector finished',
      type: 'n8n-nodes-base.noOp',
      typeVersion: 1,
      position: [1700, 240],
      parameters: {},
    },
  ];
  const connections = {};
  link(connections, 'Every cycle', 'Read Config');
  link(connections, 'Run once', 'Read Config');
  link(connections, 'Read Config', 'Read Seen');
  link(connections, 'Read Seen', 'Pack desk');
  link(connections, 'Pack desk', 'Read Sources');
  link(connections, 'Read Sources', 'Enabled sources');
  link(connections, 'Enabled sources', 'Loop Feeds');
  link(connections, 'Loop Feeds', 'Collector finished', 0);
  link(connections, 'Loop Feeds', 'RSS Read', 1);
  link(connections, 'RSS Read', ['Tag Source', 'Batch Done']);
  link(connections, 'Tag Source', 'Keep Fresh');
  link(connections, 'Keep Fresh', ['Append Story', 'Append Seen']);
  link(connections, 'Batch Done', 'Loop Feeds');
  return workflow('News Desk - Source Collector', nodes, connections);
}

function httpNode(name, position, parameters, credential) {
  const node = {
    id: crypto.randomUUID(),
    name,
    type: 'n8n-nodes-base.httpRequest',
    typeVersion: 4.2,
    position,
    parameters,
    onError: 'continueRegularOutput',
    retryOnFail: true,
    maxTries: 2,
    waitBetweenTries: 2000,
  };
  if (credential) node.credentials = credential;
  return node;
}

function ifNode(name, position, expression, expected) {
  return {
    id: crypto.randomUUID(),
    name,
    type: 'n8n-nodes-base.if',
    typeVersion: 2.2,
    position,
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 },
        combinator: 'and',
        conditions: [
          {
            id: crypto.randomUUID(),
            leftValue: expression,
            rightValue: expected,
            operator: { type: 'string', operation: 'equals' },
          },
        ],
      },
      options: {},
    },
  };
}

function telegramSend(name, position, extra) {
  return {
    id: crypto.randomUUID(),
    name,
    type: 'n8n-nodes-base.telegram',
    typeVersion: 1.2,
    position,
    parameters: {
      resource: 'message',
      operation: 'sendMessage',
      chatId: '={{ $json.chatId }}',
      text: '={{ $json.telegramText }}',
      replyMarkup: 'inlineKeyboard',
      inlineKeyboard: {
        rows: [
          {
            row: {
              buttons: [
                { text: 'Approve', additionalFields: { callback_data: "={{ 'approve:' + $json.id }}" } },
                { text: 'Reject', additionalFields: { callback_data: "={{ 'reject:' + $json.id }}" } },
              ],
            },
          },
          {
            row: {
              buttons: [
                { text: 'Publish', additionalFields: { callback_data: "={{ 'publish:' + $json.id }}" } },
              ],
            },
          },
        ],
      },
      additionalFields: { appendAttribution: false },
      ...extra,
    },
    credentials: { telegramApi: { name: 'News Desk bot' } },
    onError: 'continueRegularOutput',
  };
}

function worker() {
  const [schedule, manual] = triggerPair({ field: 'minutes', minutesInterval: 15 });
  const storyUpdate = definedColumns(
    ['id', 'status', 'headline_my', 'body_my', 'facebook_my', 'error', 'updated_at'],
    {
      id: '={{ $json.id }}',
      status: '={{ $json.status }}',
      headline_my: '={{ $json.headline_my }}',
      body_my: '={{ $json.body_my }}',
      facebook_my: '={{ $json.facebook_my }}',
      error: '={{ $json.error }}',
      updated_at: '={{ $json.updated_at }}',
    },
    ['id'],
  );
  const nodes = [
    schedule,
    manual,
    sticky(
      'How the writer works',
      [-40, 40],
      `## AI worker\n\nPicks up to 3 new stories, reads the article, and writes a Burmese headline, body, and Facebook caption in one pass.\n\nNothing is posted from this workflow. It sends the draft to Telegram when **telegramChatId** is filled in on Config.\n\nLLM credential is Header Auth. Name: \`Authorization\`. Value: \`Bearer <key>\`. Point Config llmBaseUrl and llmModel at OpenAI or at Gemini's OpenAI-compatible endpoint.`,
      480,
      250,
    ),
    sheets('Read Config', [260, 360], 'read', 'Config'),
    sheets('Read Stories', [500, 360], 'read', 'Stories'),
    code(
      'Pick Work',
      [740, 360],
      `const cfg = configMap($('Read Config').all().map((item) => item.json));
const rows = $input.all().map((item) => item.json).filter((row) => row && row.id);
const work = pickWork(rows, cfg.maxDraftsPerRun, Date.now(), cfg.telegramChatId);
return work.map((row) => ({ json: { ...row, chatId: cfg.telegramChatId, deskName: cfg.deskName || 'News Desk' } }));`,
    ),
    {
      id: crypto.randomUUID(),
      name: 'One Story',
      type: 'n8n-nodes-base.splitInBatches',
      typeVersion: 3,
      position: [980, 360],
      parameters: { batchSize: 1, options: {} },
    },
    ifNode('Needs a draft?', [1220, 460], "={{ $json.resendOnly ? 'resend' : 'draft' }}", 'draft'),
    sheets(
      'Mark Drafting',
      [1460, 360],
      'update',
      'Stories',
      definedColumns(
        ['id', 'status', 'updated_at'],
        {
          id: '={{ $json.id }}',
          status: 'drafting',
          updated_at: '={{ $now.toISO() }}',
        },
        ['id'],
      ),
    ),
    httpNode('Fetch Article', [1700, 360], {
      method: 'GET',
      url: "={{ $('One Story').item.json.url }}",
      sendHeaders: true,
      headerParameters: {
        parameters: [{ name: 'User-Agent', value: 'NewsDeskBot/1.0 (+https://github.com/KhantMinHtinkmh/news_automation)' }],
      },
      options: { timeout: 20000, response: { response: { responseFormat: 'text' } } },
    }),
    code(
      'Prepare Prompt',
      [1940, 360],
      `const story = $('One Story').item.json;
const cfg = configMap($('Read Config').all().map((item) => item.json));
const html = typeof $json.data === 'string' ? $json.data : '';
const extracted = htmlToText(html);
const sourceText = extracted.length > 200 ? extracted : (story.snippet || story.title);
const request = llmRequest(story, sourceText, cfg);
const base = String(cfg.llmBaseUrl || 'https://api.openai.com/v1').replace(/\\/$/, '');
return {
  json: {
    ...story,
    chatId: cfg.telegramChatId || '',
    deskName: cfg.deskName || 'News Desk',
    llmUrl: base + '/chat/completions',
    llmRequest: request,
  },
};`,
      'runOnceForEachItem',
    ),
    httpNode(
      'Write Draft',
      [2180, 360],
      {
        method: 'POST',
        url: '={{ $json.llmUrl }}',
        authentication: 'genericCredentialType',
        genericAuthType: 'httpHeaderAuth',
        sendBody: true,
        specifyBody: 'json',
        jsonBody: '={{ JSON.stringify($json.llmRequest) }}',
        options: { timeout: 60000 },
      },
      { httpHeaderAuth: { name: 'LLM Authorization' } },
    ),
    code(
      'Parse Draft',
      [2420, 360],
      `const story = $('Prepare Prompt').item.json;
const payload = $input.item.json;
const content = payload.choices && payload.choices[0] && payload.choices[0].message
  ? payload.choices[0].message.content
  : '';
const draft = parseDraft(content);
const now = new Date().toISOString();
if (!draft) {
  const reason = payload.error ? JSON.stringify(payload.error).slice(0, 300) : 'The model did not return a headline and body.';
  return {
    json: {
      id: story.id,
      status: 'error',
      headline_my: '',
      body_my: '',
      facebook_my: '',
      error: reason,
      updated_at: now,
      canSend: 'no',
      chatId: story.chatId,
      telegramText: '',
    },
  };
}
const saved = {
  ...story,
  headline_my: draft.headline,
  body_my: draft.body,
  facebook_my: draft.facebook,
};
return {
  json: {
    id: story.id,
    status: 'pending_review',
    headline_my: draft.headline,
    body_my: draft.body,
    facebook_my: draft.facebook,
    error: story.chatId ? '' : 'Add telegramChatId in Config. The draft is waiting in the sheet.',
    updated_at: now,
    canSend: story.chatId ? 'yes' : 'no',
    chatId: story.chatId,
    telegramText: draftMessage(saved, story.deskName),
  },
};`,
      'runOnceForEachItem',
    ),
    sheets('Save Draft', [2660, 360], 'update', 'Stories', storyUpdate),
    ifNode('Send to Telegram?', [2900, 360], "={{ $json.canSend }}", 'yes'),
    {
      id: crypto.randomUUID(),
      name: 'Outgoing',
      type: 'n8n-nodes-base.noOp',
      typeVersion: 1,
      position: [3140, 300],
      parameters: {},
    },
    code(
      'Resend Payload',
      [1460, 620],
      `const story = $json;
return {
  json: {
    id: story.id,
    canSend: story.chatId ? 'yes' : 'no',
    chatId: story.chatId,
    telegramText: draftMessage(story, story.deskName),
  },
};`,
      'runOnceForEachItem',
    ),
    code(
      'After Save',
      [2880, 360],
      `return { json: $('Parse Draft').item.json };`,
      'runOnceForEachItem',
    ),
    telegramSend('Send Draft', [3140, 460]),
    code(
      'Message Id',
      [3380, 460],
      `const story = $('Outgoing').item.json;
const messageId = $json.message_id || ($json.result && $json.result.message_id) || '';
return {
  json: {
    id: story.id,
    telegram_chat_id: String($json.chat && $json.chat.id ? $json.chat.id : story.chatId || ''),
    telegram_message_id: String(messageId),
    updated_at: new Date().toISOString(),
  },
};`,
      'runOnceForEachItem',
    ),
    sheets(
      'Save Message',
      [3620, 460],
      'update',
      'Stories',
      definedColumns(
        ['id', 'telegram_chat_id', 'telegram_message_id', 'updated_at'],
        {
          id: '={{ $json.id }}',
          telegram_chat_id: '={{ $json.telegram_chat_id }}',
          telegram_message_id: '={{ $json.telegram_message_id }}',
          updated_at: '={{ $json.updated_at }}',
        },
        ['id'],
      ),
    ),
    {
      id: crypto.randomUUID(),
      name: 'Writer finished',
      type: 'n8n-nodes-base.noOp',
      typeVersion: 1,
      position: [1220, 220],
      parameters: {},
    },
  ];
  const connections = {};
  link(connections, 'Every cycle', 'Read Config');
  link(connections, 'Run once', 'Read Config');
  link(connections, 'Read Config', 'Read Stories');
  link(connections, 'Read Stories', 'Pick Work');
  link(connections, 'Pick Work', 'One Story');
  link(connections, 'One Story', 'Writer finished', 0);
  link(connections, 'One Story', 'Needs a draft?', 1);
  link(connections, 'Needs a draft?', 'Mark Drafting', 0);
  link(connections, 'Needs a draft?', 'Resend Payload', 1);
  link(connections, 'Mark Drafting', 'Fetch Article');
  link(connections, 'Fetch Article', 'Prepare Prompt');
  link(connections, 'Prepare Prompt', 'Write Draft');
  link(connections, 'Write Draft', 'Parse Draft');
  link(connections, 'Parse Draft', 'Save Draft');
  link(connections, 'Save Draft', 'After Save');
  link(connections, 'After Save', 'Send to Telegram?');
  link(connections, 'Send to Telegram?', 'Outgoing', 0);
  link(connections, 'Send to Telegram?', 'One Story', 1);
  link(connections, 'Resend Payload', 'Outgoing');
  link(connections, 'Outgoing', 'Send Draft');
  link(connections, 'Send Draft', 'Message Id');
  link(connections, 'Message Id', 'Save Message');
  link(connections, 'Save Message', 'One Story');
  return workflow('News Desk - AI Worker', nodes, connections);
}

function publisher() {
  const keyboard = {
    rows: [
      {
        row: {
          buttons: [
            { text: 'Approve', additionalFields: { callback_data: "={{ 'approve:' + ($json.story && $json.story.id ? $json.story.id : '') }}" } },
            { text: 'Reject', additionalFields: { callback_data: "={{ 'reject:' + ($json.story && $json.story.id ? $json.story.id : '') }}" } },
          ],
        },
      },
      {
        row: {
          buttons: [{ text: 'Publish', additionalFields: { callback_data: "={{ 'publish:' + ($json.story && $json.story.id ? $json.story.id : '') }}" } }],
        },
      },
    ],
  };
  const nodes = [
    {
      id: crypto.randomUUID(),
      name: 'Telegram Trigger',
      type: 'n8n-nodes-base.telegramTrigger',
      typeVersion: 1.2,
      position: [0, 360],
      parameters: { updates: ['message', 'callback_query'], additionalFields: {} },
      credentials: { telegramApi: { name: 'News Desk bot' } },
    },
    sticky(
      'How the desk actions work',
      [-40, 40],
      `## Telegram approval and Facebook\n\nActivate this workflow after the bot token is saved. Buttons update the story. Publish posts to the Facebook Page in Config.\n\nReply to a desk message to edit it. First line is the headline, then a blank line, then the body.\n\nFacebook credential is Query Auth. Parameter name: \`access_token\`. Value: the Page access token.`,
      460,
      230,
    ),
    code(
      'Interpret',
      [280, 360],
      `const update = interpretTelegram($input.first().json);
if (update.kind === 'ignore') return [];
return [{ json: update }];`,
    ),
    ifNode('Is a button?', [520, 360], "={{ $json.kind }}", 'callback'),
    {
      id: crypto.randomUUID(),
      name: 'Answer Button',
      type: 'n8n-nodes-base.telegram',
      typeVersion: 1.2,
      position: [760, 240],
      parameters: {
        resource: 'callback',
        operation: 'answerQuery',
        queryId: '={{ $json.queryId }}',
        additionalFields: { text: 'Received' },
      },
      credentials: { telegramApi: { name: 'News Desk bot' } },
    },
    sheets('Read Config', [1000, 360], 'read', 'Config'),
    sheets('Read Stories', [1240, 360], 'read', 'Stories'),
    code(
      'Decide',
      [1480, 360],
      `const update = $('Interpret').first().json;
const cfg = configMap($('Read Config').all().map((item) => item.json));
const rows = $input.all().map((item) => item.json);
let story = null;
if (update.kind === 'callback') story = rows.find((row) => row.id === update.storyId) || null;
if (update.kind === 'edit') {
  story = rows.find((row) => String(row.telegram_message_id) === String(update.replyTo)) || null;
}
const decision = decide(update, story, cfg.facebookPageId || '');
return [{
  json: {
    ...decision,
    pageId: cfg.facebookPageId || '',
    shouldPublishFlag: decision.shouldPublish ? 'yes' : 'no',
    updateSheetFlag: decision.updateSheet ? 'yes' : 'no',
  },
}];`,
    ),
    ifNode('Publish?', [1720, 360], "={{ $json.shouldPublishFlag }}", 'yes'),
    httpNode(
      'Post to Facebook',
      [1960, 240],
      {
        method: 'POST',
        url: "={{ 'https://graph.facebook.com/v21.0/' + $json.pageId + ($json.imageUrl ? '/photos' : '/feed') }}",
        authentication: 'genericCredentialType',
        genericAuthType: 'httpQueryAuth',
        sendBody: true,
        specifyBody: 'json',
        jsonBody:
          "={{ JSON.stringify($json.imageUrl ? { url: $json.imageUrl, caption: $json.fbMessage } : { message: $json.fbMessage, link: $json.fbLink }) }}",
        options: { timeout: 30000 },
      },
      { httpQueryAuth: { name: 'Facebook page token' } },
    ),
    code(
      'Fold Facebook',
      [2200, 240],
      `const decision = $('Decide').first().json;
const folded = applyFacebookResult(decision, $input.first().json);
return [{
  json: {
    ...folded,
    updateSheetFlag: folded.updateSheet ? 'yes' : 'no',
  },
}];`,
    ),
    ifNode('Save the row?', [2440, 360], "={{ $json.updateSheetFlag }}", 'yes'),
    sheets(
      'Update Story',
      [2680, 240],
      'update',
      'Stories',
      definedColumns(
        ['id', 'status', 'headline_my', 'body_my', 'facebook_my', 'error', 'updated_at'],
        {
          id: '={{ $json.patch.id }}',
          status: '={{ $json.patch.status }}',
          headline_my: '={{ $json.patch.headline_my }}',
          body_my: '={{ $json.patch.body_my }}',
          facebook_my: '={{ $json.patch.facebook_my }}',
          error: '={{ $json.patch.error }}',
          updated_at: '={{ $json.patch.updated_at }}',
        },
        ['id'],
      ),
    ),
    code(
      'Restore Decision',
      [2860, 240],
      `let decision = $('Decide').first().json;
try {
  if ($('Fold Facebook').isExecuted) decision = $('Fold Facebook').first().json;
} catch (error) {}
return [{ json: decision }];`,
    ),
    {
      id: crypto.randomUUID(),
      name: 'Edit Desk Message',
      type: 'n8n-nodes-base.telegram',
      typeVersion: 1.2,
      position: [2920, 360],
      parameters: {
        resource: 'message',
        operation: 'editMessageText',
        messageType: 'message',
        chatId: '={{ $json.chatId }}',
        messageId: '={{ $json.messageId }}',
        text: '={{ $json.telegramText }}',
        replyMarkup: "={{ $json.keepButtons ? 'inlineKeyboard' : 'none' }}",
        inlineKeyboard: keyboard,
        additionalFields: { appendAttribution: false },
      },
      credentials: { telegramApi: { name: 'News Desk bot' } },
    },
  ];
  const connections = {};
  link(connections, 'Telegram Trigger', 'Interpret');
  link(connections, 'Interpret', 'Is a button?');
  link(connections, 'Is a button?', 'Answer Button', 0);
  link(connections, 'Is a button?', 'Read Config', 1);
  link(connections, 'Answer Button', 'Read Config');
  link(connections, 'Read Config', 'Read Stories');
  link(connections, 'Read Stories', 'Decide');
  link(connections, 'Decide', 'Publish?');
  link(connections, 'Publish?', 'Post to Facebook', 0);
  link(connections, 'Publish?', 'Save the row?', 1);
  link(connections, 'Post to Facebook', 'Fold Facebook');
  link(connections, 'Fold Facebook', 'Save the row?');
  link(connections, 'Save the row?', 'Update Story', 0);
  link(connections, 'Save the row?', 'Edit Desk Message', 1);
  link(connections, 'Update Story', 'Restore Decision');
  link(connections, 'Restore Decision', 'Edit Desk Message');
  return workflow('News Desk - Telegram and Facebook', nodes, connections);
}

function photoAuth() {
  const nodes = [
    {
      id: crypto.randomUUID(),
      name: 'Cleanup Request',
      type: 'n8n-nodes-base.webhook',
      typeVersion: 2,
      position: [0, 300],
      parameters: {
        httpMethod: 'POST',
        path: 'photo-cleanup-auth',
        responseMode: 'responseNode',
        options: {},
      },
      webhookId: 'photo-cleanup-auth',
    },
    sticky(
      'How photo cleanup is authorized',
      [-40, 40],
      `## Photo cleanup authorization\n\nA photo tool calls this webhook before it edits a picture.\n\nPOST \`{ "token": "..." }\`.\n\nThe token must match an unused row in **PhotoReservations** whose expires_at is still in the future. A valid token is marked used.`,
      440,
      200,
    ),
    code(
      'Read Token',
      [280, 300],
      `const incoming = $input.first().json;
const body = incoming.body || incoming;
return [{ json: { token: String(body.token || '').trim() } }];`,
    ),
    sheets('Read Reservations', [520, 300], 'read', 'PhotoReservations'),
    code(
      'Validate Reservation',
      [760, 300],
      `const token = $('Read Token').first().json.token;
const rows = $input.all().map((item) => item.json);
const result = validateReservation(token, rows, Date.now());
return [{ json: { ...result, authorizedFlag: result.authorized ? 'yes' : 'no' } }];`,
    ),
    ifNode('Authorized?', [1000, 300], "={{ $json.authorizedFlag }}", 'yes'),
    sheets(
      'Mark Used',
      [1240, 180],
      'update',
      'PhotoReservations',
      definedColumns(
        ['token', 'used'],
        { token: '={{ $json.token }}', used: 'TRUE' },
        ['token'],
      ),
    ),
    {
      id: crypto.randomUUID(),
      name: 'Allow',
      type: 'n8n-nodes-base.respondToWebhook',
      typeVersion: 1.1,
      position: [1480, 180],
      parameters: {
        respondWith: 'json',
        responseBody: "={{ JSON.stringify({ authorized: true, story_id: $('Validate Reservation').item.json.story_id }) }}",
        options: { responseCode: 200 },
      },
    },
    {
      id: crypto.randomUUID(),
      name: 'Deny',
      type: 'n8n-nodes-base.respondToWebhook',
      typeVersion: 1.1,
      position: [1240, 420],
      parameters: {
        respondWith: 'json',
        responseBody: "={{ JSON.stringify({ authorized: false, reason: $json.reason }) }}",
        options: { responseCode: 403 },
      },
    },
  ];
  const connections = {};
  link(connections, 'Cleanup Request', 'Read Token');
  link(connections, 'Read Token', 'Read Reservations');
  link(connections, 'Read Reservations', 'Validate Reservation');
  link(connections, 'Validate Reservation', 'Authorized?');
  link(connections, 'Authorized?', 'Mark Used', 0);
  link(connections, 'Authorized?', 'Deny', 1);
  link(connections, 'Mark Used', 'Allow');
  return workflow('News Desk - Photo Cleanup Authorization', nodes, connections);
}

function buildWorkflows() {
  return [collector(), worker(), publisher(), photoAuth()];
}

function writeWorkflows() {
  const outDir = path.join(__dirname, '..', 'workflows');
  fs.mkdirSync(outDir, { recursive: true });
  const files = [
    ['01-source-collector.json', collector()],
    ['02-ai-worker.json', worker()],
    ['03-telegram-and-facebook.json', publisher()],
    ['04-photo-cleanup-authorization.json', photoAuth()],
  ];
  for (const [name, flow] of files) {
    fs.writeFileSync(path.join(outDir, name), `${JSON.stringify(flow, null, 2)}\n`);
  }
  return files.map(([name]) => name);
}

if (require.main === module) {
  const written = writeWorkflows();
  for (const name of written) console.log(name);
}

module.exports = { buildWorkflows, writeWorkflows, SPREADSHEET_ID };
