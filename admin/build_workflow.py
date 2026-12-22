#!/usr/bin/env python3
import json
from pathlib import Path

html = Path("/agent/repos/news_automation/admin/desk.html").read_text()
build_js = "return [{ json: { html: " + json.dumps(html) + " } }];"

gate_js = r'''
function settingsFrom(rows) {
  const settings = {};
  for (const row of rows) settings[row.json.config_key] = row.json.config_value;
  return settings;
}
function pageOf(story) {
  return String(story.page || "") === "page2" ? "page2" : "page1";
}
function publicStory(story) {
  return {
    id: story.id,
    status: story.status || "",
    page: pageOf(story),
    lane: story.lane || "",
    source: story.source || "",
    title: story.title || "",
    url: story.url || "",
    headline_my: story.headline_my || "",
    body_my: story.body_my || "",
    facebook_my: story.facebook_my || "",
    image_url: story.image_url || "",
    error: story.error || "",
    published_at: story.published_at || ""
  };
}
function boundary(ch) {
  return !/[a-z0-9]/.test(ch);
}
function hasPhrase(hay, phrase) {
  let from = 0;
  while (from < hay.length) {
    const at = hay.indexOf(phrase, from);
    if (at < 0) return false;
    const before = at === 0 ? " " : hay[at - 1];
    const afterIndex = at + phrase.length;
    const after = afterIndex >= hay.length ? " " : hay[afterIndex];
    if (boundary(before) && boundary(after)) return true;
    from = at + 1;
  }
  return false;
}
function hasMyanmarScript(text) {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 4096 && code <= 4255) return true;
  }
  return false;
}
const MYANMAR_PHRASES = ["myanmar", "burma", "burmese", "yangon", "rangoon", "naypyidaw", "nay pyi taw", "naypyitaw", "mandalay", "rakhine", "arakan", "rohingya", "tatmadaw", "irrawaddy", "ayeyarwady", "ayeyarwaddy", "sit-tat", "sit tat", "min aung hlaing", "aung san suu kyi", "sagaing", "magway", "tanintharyi", "kayin", "kayah", "kachin", "chin state", "shan state", "karen state", "mon state", "myanmar now", "bbc burmese"];
function mentionsMyanmar(parts) {
  const hay = parts.filter(Boolean).join(" ").toLowerCase();
  return MYANMAR_PHRASES.some((phrase) => hasPhrase(hay, phrase));
}
function isMyanmarNews(parts) {
  const text = parts.filter(Boolean).join(" ");
  if (hasMyanmarScript(text)) return true;
  return mentionsMyanmar(parts);
}
function fail(action, error, statusCode, authorized) {
  return [{ json: { ok: false, authorized: authorized !== false, action: action, error: error, statusCode: statusCode, response: { ok: false, error: error } } }];
}
const req = $("Admin API").first().json || {};
const body = req.body || {};
const settings = settingsFrom($("Read Config").all());
const stories = $("Read Stories").all().map((item) => item.json).filter((row) => row && row.id);
const password = String(body.password || "");
const action = String(body.action || "");
const expected = String(settings.adminPassword || "");
if (!expected || password !== expected) {
  return fail(action, "Wrong password.", 401, false);
}
const desk = {
  publishMode: String(settings.publishMode || "check"),
  page1Connected: Boolean(String(settings.facebookPageId || "").trim()) && String(settings.facebookPosting || "") === "on",
  page2Connected: Boolean(String(settings.facebookPageId2 || "").trim()) && String(settings.facebookPosting || "") === "on",
  page1Waiting: stories.filter((story) => story.status === "pending_review" && pageOf(story) === "page1").length,
  page2Waiting: stories.filter((story) => story.status === "pending_review" && pageOf(story) === "page2").length,
  thinkTankBusy: String(settings.thinkTankBusy || "off")
};
if (action === "login" || action === "desk") {
  return [{ json: { ok: true, authorized: true, action: action, statusCode: 200, response: { ok: true, desk: desk, stories: stories.filter((story) => story.status === "pending_review").map(publicStory) } } }];
}
if (action === "mode") {
  const mode = String(body.mode || "") === "auto" ? "auto" : "check";
  return [{ json: { ok: true, authorized: true, action: "mode", mode: mode, statusCode: 200, response: { ok: true, mode: mode } } }];
}
if (action === "think") {
  return [{ json: { ok: true, authorized: true, action: "think", statusCode: 200, response: { ok: true } } }];
}
const story = stories.find((row) => String(row.id) === String(body.id || ""));
if (!story) {
  return fail(action, "Story not found.", 404, true);
}
if (action === "edit") {
  const headline = String(body.headline_my || "").trim();
  const text = String(body.body_my || "").trim();
  const facebook = String(body.facebook_my || "").trim() || [headline, text, story.source, story.url].filter(Boolean).join("\n\n");
  if (!headline || !text) {
    return fail("edit", "Headline and body are required.", 400, true);
  }
  const blocked = isMyanmarNews([story.source, story.title, story.snippet, story.url, story.language]) || mentionsMyanmar([headline, text, facebook]);
  if (blocked) {
    return [{ json: { ok: true, authorized: true, action: "edit", storyId: story.id, headline_my: headline, body_my: text, facebook_my: facebook, blocked: true, statusCode: 200, response: { ok: true, blocked: true } } }];
  }
  return [{ json: { ok: true, authorized: true, action: "edit", storyId: story.id, headline_my: headline, body_my: text, facebook_my: facebook, blocked: false, statusCode: 200, response: { ok: true } } }];
}
if (action === "reject") {
  return [{ json: { ok: true, authorized: true, action: "reject", storyId: story.id, statusCode: 200, response: { ok: true } } }];
}
if (action === "publish") {
  const page = pageOf(story);
  const pageId = page === "page2" ? String(settings.facebookPageId2 || "").trim() : String(settings.facebookPageId || "").trim();
  const posting = String(settings.facebookPosting || "").trim();
  const headline = String(story.headline_my || "").trim();
  const image = String(story.image_url || "").trim();
  const caption = String(story.facebook_my || "").trim() || [story.headline_my, story.body_my, story.source, story.url].filter(Boolean).join("\n\n");
  const blocked = isMyanmarNews([story.source, story.title, story.snippet, story.url, story.language]) || mentionsMyanmar([story.headline_my, story.body_my, story.facebook_my]);
  if (blocked) {
    return fail("publish", "Myanmar news is not covered.", 400, true);
  }
  if (story.status !== "pending_review") {
    return fail("publish", "This draft is not waiting for review.", 400, true);
  }
  if (!headline) {
    return fail("publish", "This draft has no headline.", 400, true);
  }
  if (posting !== "on" || !pageId) {
    return fail("publish", (page === "page2" ? "Page 2" : "Page 1") + " is not connected yet.", 400, true);
  }
  return [{ json: { ok: true, authorized: true, action: "publish", storyId: story.id, pageId: pageId, caption: caption, image: image, link: String(story.url || ""), hasImage: image.indexOf("http") === 0, statusCode: 200 } }];
}
return fail(action, "Unknown action.", 400, true);
'''

publish_result_js = r'''
const item = $input.first() || {};
const body = item.json || {};
function readNodeError(name) {
  try {
    const err = $(name).item && $(name).item.error;
    return err && typeof err === "object" ? err : null;
  } catch (e) {
    return null;
  }
}
const nodeError = (item.error && typeof item.error === "object" ? item.error : null) || readNodeError("Post Photo") || readNodeError("Post Text") || {};
const nested = body.error && typeof body.error === "object" ? body.error : null;
const id = String(body.id || body.post_id || "");
const failed = Boolean(body.error) || Boolean(nodeError.message) || Boolean(nodeError.description) || !id;
const message = String(nodeError.description || nodeError.message || (nested && (nested.message || nested.description)) || (typeof body.error === "string" ? body.error : "") || (failed ? "Facebook did not accept the post." : ""));
const prepared = $("Gate").first().json || {};
return [{ json: { ok: !failed, postId: id, error: message, storyId: prepared.storyId, statusCode: failed ? 502 : 200, response: failed ? { ok: false, error: message } : { ok: true, postId: id } } }];
'''

code = f'''
const pageWebhook = trigger({{
  type: 'n8n-nodes-base.webhook',
  version: 2.3,
  config: {{
    name: 'Admin Page',
    parameters: {{
      httpMethod: 'GET',
      path: 'news-desk',
      responseMode: 'responseNode',
      options: {{ allowedOrigins: '*' }}
    }}
  }}
}});
const apiWebhook = trigger({{
  type: 'n8n-nodes-base.webhook',
  version: 2.3,
  config: {{
    name: 'Admin API',
    parameters: {{
      httpMethod: 'POST',
      path: 'news-desk/api',
      responseMode: 'responseNode',
      options: {{ allowedOrigins: '*' }}
    }}
  }}
}});
const buildPage = node({{
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {{
    name: 'Build Page',
    parameters: {{
      mode: 'runOnceForAllItems',
      jsCode: {json.dumps(build_js)}
    }}
  }}
}});
const respondHtml = node({{
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {{
    name: 'Respond HTML',
    parameters: {{
      respondWith: 'text',
      responseBody: expr('{{{{ $json.html }}}}'),
      options: {{
        responseHeaders: {{
          entries: [{{ name: 'Content-Type', value: 'text/html; charset=utf-8' }}]
        }}
      }}
    }}
  }}
}});
const readConfig = node({{
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {{
    name: 'Read Config',
    parameters: {{
      resource: 'row',
      operation: 'get',
      dataTableId: {{ __rl: true, mode: 'id', value: 'fLbmJKQfU03ddb8Y', cachedResultName: 'News Desk Config' }},
      matchType: 'allConditions',
      returnAll: true
    }},
    executeOnce: true
  }}
}});
const readStories = node({{
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {{
    name: 'Read Stories',
    parameters: {{
      resource: 'row',
      operation: 'get',
      dataTableId: {{ __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' }},
      matchType: 'allConditions',
      returnAll: true
    }},
    executeOnce: true
  }}
}});
const gate = node({{
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {{
    name: 'Gate',
    parameters: {{
      mode: 'runOnceForAllItems',
      jsCode: {json.dumps(gate_js)}
    }}
  }}
}});
const isAuthorized = ifElse({{
  version: 2.4,
  config: {{
    name: 'Is Authorized',
    parameters: {{
      conditions: {{
        options: {{ caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }},
        conditions: [{{ leftValue: expr('{{{{ $json.authorized }}}}'), rightValue: true, operator: {{ type: 'boolean', operation: 'equals' }} }}],
        combinator: 'and'
      }}
    }}
  }}
}});
const isOk = ifElse({{
  version: 2.4,
  config: {{
    name: 'Is Ok',
    parameters: {{
      conditions: {{
        options: {{ caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }},
        conditions: [{{ leftValue: expr('{{{{ $json.ok }}}}'), rightValue: true, operator: {{ type: 'boolean', operation: 'equals' }} }}],
        combinator: 'and'
      }}
    }}
  }}
}});
const routeAction = switchCase({{
  version: 3.5,
  config: {{
    name: 'Route Action',
    parameters: {{
      mode: 'rules',
      rules: {{
        values: [
          {{ outputKey: 'login', conditions: {{ options: {{ caseSensitive: true, leftValue: '', typeValidation: 'strict' }}, conditions: [{{ leftValue: expr('{{{{ $json.action }}}}'), rightValue: 'login', operator: {{ type: 'string', operation: 'equals' }} }}], combinator: 'and' }} }},
          {{ outputKey: 'desk', conditions: {{ options: {{ caseSensitive: true, leftValue: '', typeValidation: 'strict' }}, conditions: [{{ leftValue: expr('{{{{ $json.action }}}}'), rightValue: 'desk', operator: {{ type: 'string', operation: 'equals' }} }}], combinator: 'and' }} }},
          {{ outputKey: 'edit', conditions: {{ options: {{ caseSensitive: true, leftValue: '', typeValidation: 'strict' }}, conditions: [{{ leftValue: expr('{{{{ $json.action }}}}'), rightValue: 'edit', operator: {{ type: 'string', operation: 'equals' }} }}], combinator: 'and' }} }},
          {{ outputKey: 'reject', conditions: {{ options: {{ caseSensitive: true, leftValue: '', typeValidation: 'strict' }}, conditions: [{{ leftValue: expr('{{{{ $json.action }}}}'), rightValue: 'reject', operator: {{ type: 'string', operation: 'equals' }} }}], combinator: 'and' }} }},
          {{ outputKey: 'publish', conditions: {{ options: {{ caseSensitive: true, leftValue: '', typeValidation: 'strict' }}, conditions: [{{ leftValue: expr('{{{{ $json.action }}}}'), rightValue: 'publish', operator: {{ type: 'string', operation: 'equals' }} }}], combinator: 'and' }} }},
          {{ outputKey: 'mode', conditions: {{ options: {{ caseSensitive: true, leftValue: '', typeValidation: 'strict' }}, conditions: [{{ leftValue: expr('{{{{ $json.action }}}}'), rightValue: 'mode', operator: {{ type: 'string', operation: 'equals' }} }}], combinator: 'and' }} }},
          {{ outputKey: 'think', conditions: {{ options: {{ caseSensitive: true, leftValue: '', typeValidation: 'strict' }}, conditions: [{{ leftValue: expr('{{{{ $json.action }}}}'), rightValue: 'think', operator: {{ type: 'string', operation: 'equals' }} }}], combinator: 'and' }} }}
        ]
      }},
      options: {{ fallbackOutput: 'extra' }}
    }}
  }}
}});
const saveEdit = node({{
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {{
    name: 'Save Edit',
    parameters: {{
      resource: 'row',
      operation: 'update',
      dataTableId: {{ __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' }},
      matchType: 'allConditions',
      filters: {{ conditions: [{{ keyName: 'id', condition: 'eq', keyValue: expr('{{{{ $json.storyId }}}}') }}] }},
      columns: {{ mappingMode: 'defineBelow', value: {{ headline_my: expr('{{{{ $json.headline_my }}}}'), body_my: expr('{{{{ $json.body_my }}}}'), facebook_my: expr('{{{{ $json.facebook_my }}}}'), status: expr('{{{{ $json.blocked ? "rejected" : "pending_review" }}}}'), error: expr('{{{{ $json.blocked ? "Myanmar news is not covered." : "" }}}}') }} }}
    }}
  }}
}});
const saveReject = node({{
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {{
    name: 'Save Reject',
    parameters: {{
      resource: 'row',
      operation: 'update',
      dataTableId: {{ __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' }},
      matchType: 'allConditions',
      filters: {{ conditions: [{{ keyName: 'id', condition: 'eq', keyValue: expr('{{{{ $json.storyId }}}}') }}] }},
      columns: {{ mappingMode: 'defineBelow', value: {{ status: 'rejected', error: '' }} }}
    }}
  }}
}});
const saveMode = node({{
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {{
    name: 'Save Mode',
    parameters: {{
      resource: 'row',
      operation: 'update',
      dataTableId: {{ __rl: true, mode: 'id', value: 'fLbmJKQfU03ddb8Y', cachedResultName: 'News Desk Config' }},
      matchType: 'allConditions',
      filters: {{ conditions: [{{ keyName: 'config_key', condition: 'eq', keyValue: 'publishMode' }}] }},
      columns: {{ mappingMode: 'defineBelow', value: {{ config_value: expr('{{{{ $json.mode }}}}') }} }}
    }}
  }}
}});
const runThink = node({{
  type: 'n8n-nodes-base.executeWorkflow',
  version: 1.4,
  config: {{
    name: 'Run Think Tank',
    parameters: {{
      source: 'database',
      workflowId: {{ __rl: true, mode: 'id', value: 'Fle8PVC5Q3i7X9Jh', cachedResultName: 'News Desk - Think Tank' }},
      mode: 'once',
      options: {{ waitForSubWorkflow: true }}
    }},
    onError: 'continueRegularOutput'
  }}
}});
const hasPhoto = ifElse({{
  version: 2.4,
  config: {{
    name: 'Has Photo',
    parameters: {{
      conditions: {{
        options: {{ caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }},
        conditions: [{{ leftValue: expr('{{{{ $json.hasImage }}}}'), rightValue: true, operator: {{ type: 'boolean', operation: 'equals' }} }}],
        combinator: 'and'
      }}
    }}
  }}
}});
const postPhoto = node({{
  type: 'n8n-nodes-base.facebookGraphApi',
  version: 1.1,
  config: {{
    name: 'Post Photo',
    parameters: {{
      httpRequestMethod: 'POST',
      graphApiVersion: 'v23.0',
      node: expr('{{{{ $json.pageId }}}}'),
      edge: 'photos',
      options: {{ queryParameters: {{ parameter: [{{ name: 'caption', value: expr('{{{{ $json.caption }}}}') }}, {{ name: 'url', value: expr('{{{{ $json.image }}}}') }}] }} }}
    }},
    credentials: {{ facebookGraphApi: {{ id: 'ns2ZyAKiP1okK2IQ', name: 'Facebook Graph account' }} }},
    onError: 'continueRegularOutput'
  }}
}});
const postText = node({{
  type: 'n8n-nodes-base.facebookGraphApi',
  version: 1.1,
  config: {{
    name: 'Post Text',
    parameters: {{
      httpRequestMethod: 'POST',
      graphApiVersion: 'v23.0',
      node: expr('{{{{ $json.pageId }}}}'),
      edge: 'feed',
      options: {{ queryParameters: {{ parameter: [{{ name: 'message', value: expr('{{{{ $json.caption }}}}') }}, {{ name: 'link', value: expr('{{{{ $json.link }}}}') }}] }} }}
    }},
    credentials: {{ facebookGraphApi: {{ id: 'ns2ZyAKiP1okK2IQ', name: 'Facebook Graph account' }} }},
    onError: 'continueRegularOutput'
  }}
}});
const publishResult = node({{
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {{
    name: 'Publish Result',
    parameters: {{
      mode: 'runOnceForAllItems',
      jsCode: {json.dumps(publish_result_js)}
    }}
  }}
}});
const posted = ifElse({{
  version: 2.4,
  config: {{
    name: 'Posted',
    parameters: {{
      conditions: {{
        options: {{ caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }},
        conditions: [{{ leftValue: expr('{{{{ $json.ok }}}}'), rightValue: true, operator: {{ type: 'boolean', operation: 'equals' }} }}],
        combinator: 'and'
      }}
    }}
  }}
}});
const savePublished = node({{
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {{
    name: 'Save Published',
    parameters: {{
      resource: 'row',
      operation: 'update',
      dataTableId: {{ __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' }},
      matchType: 'allConditions',
      filters: {{ conditions: [{{ keyName: 'id', condition: 'eq', keyValue: expr('{{{{ $json.storyId }}}}') }}] }},
      columns: {{ mappingMode: 'defineBelow', value: {{ status: 'published', error: '' }} }}
    }}
  }}
}});
const savePublishError = node({{
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {{
    name: 'Save Publish Error',
    parameters: {{
      resource: 'row',
      operation: 'update',
      dataTableId: {{ __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' }},
      matchType: 'allConditions',
      filters: {{ conditions: [{{ keyName: 'id', condition: 'eq', keyValue: expr('{{{{ $("Publish Result").first().json.storyId }}}}') }}] }},
      columns: {{ mappingMode: 'defineBelow', value: {{ error: expr('{{{{ $("Publish Result").first().json.error }}}}') }} }}
    }}
  }}
}});
const respondOk = node({{
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {{
    name: 'Respond Ok',
    parameters: {{
      respondWith: 'json',
      responseBody: expr('{{{{ $("Gate").first().json.response }}}}'),
      options: {{ responseCode: 200 }}
    }}
  }}
}});
const respondAfterWrite = node({{
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {{
    name: 'Respond After Write',
    parameters: {{
      respondWith: 'json',
      responseBody: expr('{{{{ $("Gate").first().json.response }}}}'),
      options: {{ responseCode: 200 }}
    }}
  }}
}});
const respondPublish = node({{
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {{
    name: 'Respond Publish',
    parameters: {{
      respondWith: 'json',
      responseBody: expr('{{{{ $("Publish Result").first().json.response }}}}'),
      options: {{ responseCode: expr('{{{{ $("Publish Result").first().json.statusCode }}}}') }}
    }}
  }}
}});
const respondError = node({{
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {{
    name: 'Respond Error',
    parameters: {{
      respondWith: 'json',
      responseBody: expr('{{{{ $json.response || {{ ok: false, error: $json.error || "Request failed." }} }}}}'),
      options: {{ responseCode: expr('{{{{ $json.statusCode || 400 }}}}') }}
    }}
  }}
}});

export default workflow('news-desk-admin', 'News Desk - Admin', {{
  settings: {{ timezone: 'Asia/Yangon', executionOrder: 'v1', executionTimeout: 900 }}
}})
  .add(pageWebhook)
  .to(buildPage)
  .to(respondHtml)
  .add(apiWebhook)
  .to(readConfig)
  .to(readStories)
  .to(gate)
  .to(isAuthorized
    .onFalse(respondError)
    .onTrue(isOk
      .onFalse(respondError)
      .onTrue(routeAction
        .onCase(0, respondOk)
        .onCase(1, respondOk)
        .onCase(2, saveEdit.to(respondAfterWrite))
        .onCase(3, saveReject.to(respondAfterWrite))
        .onCase(4, hasPhoto.onTrue(postPhoto.to(publishResult)).onFalse(postText.to(publishResult)))
        .onCase(5, saveMode.to(respondAfterWrite))
        .onCase(6, runThink.to(respondAfterWrite))
        .onCase(7, respondError)
      )
    )
  )
  .add(publishResult)
  .to(posted.onTrue(savePublished.to(respondPublish)).onFalse(savePublishError.to(respondPublish)))
  .group('Serve the desk', [buildPage, respondHtml], {{ description: 'Returns the private News Desk page.' }})
  .group('Read the request', [readConfig, readStories, gate], {{ description: 'Loads settings and stories, then checks the password and action.' }})
  .group('Save desk changes', [saveEdit, saveReject, saveMode, runThink, respondAfterWrite], {{ description: 'Saves an edit, reject, mode change, or think-tank run.' }})
  .group('Publish to Facebook', [hasPhoto, postPhoto, postText, publishResult, posted, savePublished, savePublishError, respondPublish], {{ description: 'Posts the selected draft to Page 1 or Page 2 and records the result.' }});
'''

Path("/tmp/news_desk_admin_workflow.ts").write_text(code)
print("wrote", len(code))
