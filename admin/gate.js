function settingsFrom(rows) {
  const settings = {};
  for (const row of rows) settings[row.json.config_key] = row.json.config_value;
  return settings;
}
function rowsFrom(name) {
  try {
    return $(name).all().map((item) => item.json).filter((row) => row && row.id);
  } catch (error) {
    return [];
  }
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
    published_at: story.published_at || "",
    createdAt: story.createdAt || "",
    updatedAt: story.updatedAt || ""
  };
}
function yangonDay(value) {
  const time = Date.parse(value || "");
  if (!Number.isFinite(time)) return "";
  return new Date(time + 6.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
function todayYangon() {
  return new Date(Date.now() + 6.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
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
const pending = rowsFrom("Read Stories").filter((story) => story.status === "pending_review");
const published = rowsFrom("Read Published");
const rejected = rowsFrom("Read Rejected");
const page2Rows = rowsFrom("Read Page 2");
const history = published.concat(rejected).sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""))).slice(0, 60);
const today = todayYangon();
const page2Today = { tech: 0, economy: 0, books: 0, health: 0, parenting: 0 };
for (const story of page2Rows) {
  const lane = String(story.lane || "");
  if (!Object.prototype.hasOwnProperty.call(page2Today, lane)) continue;
  if (["new", "drafting", "pending_review", "published"].indexOf(String(story.status || "")) < 0) continue;
  if (yangonDay(story.createdAt || story.updatedAt || story.published_at) !== today) continue;
  page2Today[lane] += 1;
}
const action = String(body.action || "");
const desk = {
  publishMode: String(settings.publishMode || "check"),
  page1Name: String(settings.page1Name || "Page 1").trim() || "Page 1",
  page2Name: String(settings.page2Name || "Page 2").trim() || "Page 2",
  page1Connected: Boolean(String(settings.facebookPageId || "").trim()) && String(settings.facebookPosting || "") === "on",
  page2Connected: Boolean(String(settings.facebookPageId2 || "").trim()) && String(settings.facebookPosting || "") === "on",
  page1Waiting: pending.filter((story) => pageOf(story) === "page1").length,
  page2Waiting: pending.filter((story) => pageOf(story) === "page2").length,
  thinkTankBusy: String(settings.thinkTankBusy || "off"),
  collectorLastAt: String(settings.collectorLastAt || ""),
  collectorLastStatus: String(settings.collectorLastStatus || ""),
  collectorFailedFeeds: String(settings.collectorFailedFeeds || ""),
  collectorSaved: String(settings.collectorSaved || ""),
  collectorCleaned: String(settings.collectorCleaned || ""),
  page2Today: page2Today
};
if (action === "login" || action === "desk") {
  return [{ json: { ok: true, authorized: true, action: action, statusCode: 200, response: { ok: true, desk: desk, stories: pending.map(publicStory), history: history.map(publicStory) } } }];
}
if (action === "mode") {
  const mode = String(body.mode || "") === "auto" ? "auto" : "check";
  return [{ json: { ok: true, authorized: true, action: "mode", mode: mode, statusCode: 200, response: { ok: true, mode: mode } } }];
}
if (action === "think") {
  const busy = String(settings.thinkTankBusy || "");
  if (busy.indexOf("on:") === 0) {
    const at = Date.parse(busy.slice(3));
    if (Number.isFinite(at) && Date.now() - at < 25 * 60 * 1000) {
      return fail("think", "The think tank desk is already reading the institutes.", 409, true);
    }
  }
  return [{ json: { ok: true, authorized: true, action: "think", statusCode: 200, response: { ok: true, started: true } } }];
}
if (action === "rename") {
  const page1Name = String(body.page1Name || "").trim();
  const page2Name = String(body.page2Name || "").trim();
  if (!page1Name || !page2Name) {
    return fail("rename", "Both page names are required.", 400, true);
  }
  if (page1Name.length > 40 || page2Name.length > 40) {
    return fail("rename", "Page names must be 40 characters or fewer.", 400, true);
  }
  return [{ json: { ok: true, authorized: true, action: "rename", page1Name: page1Name, page2Name: page2Name, statusCode: 200, response: { ok: true, page1Name: page1Name, page2Name: page2Name } } }];
}
if (action === "connect") {
  const facebookPageId2 = String(body.facebookPageId2 || "").trim();
  if (facebookPageId2 && !/^\d{5,20}$/.test(facebookPageId2)) {
    return fail("connect", "Page 2 Facebook ID must be the numeric Page ID.", 400, true);
  }
  const page2Connected = Boolean(facebookPageId2) && String(settings.facebookPosting || "") === "on";
  return [{ json: { ok: true, authorized: true, action: "connect", facebookPageId2: facebookPageId2, statusCode: 200, response: { ok: true, page2Connected: page2Connected } } }];
}
if (action === "bulk") {
  const storyIds = pending.filter((story) => pageOf(story) === "page1" && String(story.lane || "") === "opinion" && yangonDay(story.createdAt) && yangonDay(story.createdAt) < today).map((story) => story.id);
  return [{ json: { ok: true, authorized: true, action: "bulk", storyIds: storyIds, rejected: storyIds.length, statusCode: 200, response: { ok: true, rejected: storyIds.length } } }];
}
const story = pending.find((row) => String(row.id) === String(body.id || ""));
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
    return fail("publish", (page === "page2" ? desk.page2Name : desk.page1Name) + " is not connected yet.", 400, true);
  }
  return [{ json: { ok: true, authorized: true, action: "publish", storyId: story.id, pageId: pageId, caption: caption, image: image, link: String(story.url || ""), hasImage: image.indexOf("http") === 0, statusCode: 200 } }];
}
return fail(action, "Unknown action.", 400, true);
