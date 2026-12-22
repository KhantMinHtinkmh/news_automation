const pageWebhook = trigger({
  type: 'n8n-nodes-base.webhook',
  version: 2.3,
  config: {
    name: 'Admin Page',
    parameters: {
      httpMethod: 'GET',
      path: 'news-desk',
      responseMode: 'responseNode',
      options: { allowedOrigins: '*' }
    }
  }
});
const apiWebhook = trigger({
  type: 'n8n-nodes-base.webhook',
  version: 2.3,
  config: {
    name: 'Admin API',
    parameters: {
      httpMethod: 'POST',
      path: 'news-desk/api',
      responseMode: 'responseNode',
      options: { allowedOrigins: '*' }
    }
  }
});
const buildPage = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Build Page',
    parameters: {
      mode: 'runOnceForAllItems',
      jsCode: "return [{ json: { html: \"<!DOCTYPE html>\\n<html lang=\\\"en\\\">\\n<head>\\n  <meta charset=\\\"UTF-8\\\">\\n  <meta name=\\\"viewport\\\" content=\\\"width=device-width, initial-scale=1.0\\\">\\n  <title>News Desk</title>\\n  <link rel=\\\"preconnect\\\" href=\\\"https://fonts.googleapis.com\\\">\\n  <link rel=\\\"preconnect\\\" href=\\\"https://fonts.gstatic.com\\\" crossorigin>\\n  <link href=\\\"https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,650&family=Outfit:wght@400;500;600&family=Noto+Sans+Myanmar:wght@400;600&display=swap\\\" rel=\\\"stylesheet\\\">\\n  <style>\\n    :root {\\n      --bg: #101114;\\n      --paper: #181a1f;\\n      --ink: #f3efe6;\\n      --muted: #9b9488;\\n      --line: #2b2e36;\\n      --accent: #3dba96;\\n      --accent-soft: #17352d;\\n      --warn: #f0b089;\\n      --danger: #fb7185;\\n      --shadow: 0 24px 60px rgba(0, 0, 0, 0.35);\\n    }\\n    * { box-sizing: border-box; }\\n    html, body { margin: 0; min-height: 100%; }\\n    body {\\n      font-family: Outfit, \\\"Noto Sans Myanmar\\\", sans-serif;\\n      background:\\n        radial-gradient(circle at top left, rgba(61, 186, 150, 0.12), transparent 32%),\\n        radial-gradient(circle at 90% 8%, rgba(251, 113, 133, 0.08), transparent 26%),\\n        var(--bg);\\n      color: var(--ink);\\n    }\\n    button, input, textarea, select { font: inherit; }\\n    .panel, .story, .editor, .board, .health {\\n      background: var(--paper);\\n      border: 1px solid var(--line);\\n      box-shadow: var(--shadow);\\n    }\\n    .eyebrow {\\n      letter-spacing: 0.16em;\\n      text-transform: uppercase;\\n      font-size: 12px;\\n      color: var(--accent);\\n      font-weight: 600;\\n    }\\n    h1, h2, h3 { font-family: Fraunces, serif; margin: 0; }\\n    label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 8px; }\\n    input, textarea, select {\\n      width: 100%;\\n      border: 1px solid var(--line);\\n      background: #12141a;\\n      border-radius: 14px;\\n      padding: 12px 14px;\\n      color: var(--ink);\\n    }\\n    textarea { min-height: 120px; resize: vertical; line-height: 1.55; }\\n    .btn {\\n      border: 0;\\n      border-radius: 999px;\\n      padding: 11px 16px;\\n      cursor: pointer;\\n      font-weight: 600;\\n    }\\n    .btn:disabled { opacity: 0.55; cursor: wait; }\\n    .btn-accent { background: var(--accent); color: #082018; }\\n    .btn-ghost { background: transparent; color: var(--ink); border: 1px solid var(--line); }\\n    .btn-danger { background: #3a1820; color: var(--danger); }\\n    .app { display: grid; grid-template-columns: 290px 1fr; min-height: 100vh; }\\n    .side {\\n      padding: 28px 20px;\\n      border-right: 1px solid var(--line);\\n      background: rgba(16, 17, 20, 0.88);\\n    }\\n    .brand { margin-bottom: 28px; }\\n    .brand h2 { font-size: 30px; }\\n    .nav-btn {\\n      width: 100%;\\n      text-align: left;\\n      background: transparent;\\n      border: 0;\\n      border-radius: 16px;\\n      padding: 14px;\\n      margin-bottom: 8px;\\n      cursor: pointer;\\n      color: var(--ink);\\n    }\\n    .nav-btn.active { background: var(--accent-soft); }\\n    .nav-btn strong { display: block; }\\n    .nav-btn span { color: var(--muted); font-size: 13px; }\\n    .rename, .connect-box {\\n      margin-top: 22px;\\n      padding-top: 18px;\\n      border-top: 1px solid var(--line);\\n      display: grid;\\n      gap: 12px;\\n    }\\n    .rename .btn, .connect-box .btn { width: 100%; }\\n    .note { color: var(--muted); font-size: 13px; min-height: 18px; }\\n    .main { padding: 24px; }\\n    .topbar {\\n      display: flex;\\n      justify-content: space-between;\\n      gap: 16px;\\n      align-items: center;\\n      margin-bottom: 16px;\\n    }\\n    .pills { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }\\n    .pill {\\n      border-radius: 999px;\\n      padding: 8px 12px;\\n      background: #12141a;\\n      border: 1px solid var(--line);\\n      font-size: 13px;\\n    }\\n    .health, .board {\\n      border-radius: 18px;\\n      padding: 14px 16px;\\n      margin-bottom: 14px;\\n      box-shadow: none;\\n    }\\n    .health { color: var(--muted); font-size: 13px; line-height: 1.5; }\\n    .board { display: none; }\\n    .board.show { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; }\\n    .slot {\\n      background: #12141a;\\n      border: 1px solid var(--line);\\n      border-radius: 14px;\\n      padding: 10px 12px;\\n    }\\n    .slot strong { display: block; font-size: 18px; }\\n    .slot span { color: var(--muted); font-size: 12px; }\\n    .toolbar {\\n      display: flex;\\n      gap: 8px;\\n      flex-wrap: wrap;\\n      margin-bottom: 14px;\\n      align-items: center;\\n    }\\n    .toolbar input, .toolbar select { width: auto; min-width: 160px; }\\n    .tabs { display: flex; gap: 8px; }\\n    .tab.active { background: var(--accent-soft); border-color: var(--accent); }\\n    .layout {\\n      display: grid;\\n      grid-template-columns: 1fr;\\n      gap: 18px;\\n      min-height: calc(100vh - 220px);\\n    }\\n    .layout.open { grid-template-columns: minmax(280px, 380px) 1fr; }\\n    .panel, .editor { border-radius: 24px; padding: 16px; }\\n    .editor { display: none; }\\n    .layout.open .editor {\\n      display: flex;\\n      flex-direction: column;\\n      max-height: calc(100vh - 220px);\\n      overflow: hidden;\\n    }\\n    .editor-scroll { overflow: auto; min-height: 0; flex: 1; }\\n    .story {\\n      width: 100%;\\n      text-align: left;\\n      border-radius: 18px;\\n      padding: 14px;\\n      margin-bottom: 10px;\\n      box-shadow: none;\\n      color: var(--ink);\\n    }\\n    .story.active { border-color: var(--accent); background: var(--accent-soft); }\\n    .story-open {\\n      width: 100%;\\n      text-align: left;\\n      background: transparent;\\n      border: 0;\\n      padding: 0;\\n      color: inherit;\\n      cursor: pointer;\\n    }\\n    .story h3 { font-size: 18px; margin: 0 0 6px; line-height: 1.35; }\\n    .story-actions {\\n      display: flex;\\n      gap: 8px;\\n      flex-wrap: wrap;\\n      margin-top: 10px;\\n    }\\n    .story-actions .btn { padding: 8px 12px; font-size: 13px; }\\n    .meta { color: var(--muted); font-size: 13px; }\\n    .my { font-family: \\\"Noto Sans Myanmar\\\", Outfit, sans-serif; }\\n    .editor-head { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 16px; }\\n    .fields { display: grid; gap: 14px; }\\n    .actions {\\n      display: flex;\\n      gap: 8px;\\n      flex-wrap: wrap;\\n      margin-top: 16px;\\n      padding-top: 16px;\\n      border-top: 1px solid var(--line);\\n      background: var(--paper);\\n      flex: none;\\n    }\\n    .read-copy { white-space: pre-wrap; line-height: 1.6; margin: 0 0 14px; }\\n    .read-label { color: var(--muted); font-size: 13px; margin-bottom: 8px; }\\n    .empty { color: var(--muted); padding: 28px 8px; line-height: 1.5; }\\n    .status-note { margin-top: 12px; color: var(--muted); font-size: 14px; }\\n    .status-note a { color: var(--accent); }\\n    .photo {\\n      width: 100%;\\n      max-height: 220px;\\n      object-fit: cover;\\n      border-radius: 16px;\\n      margin-bottom: 14px;\\n      background: #12141a;\\n    }\\n    .preview {\\n      white-space: pre-wrap;\\n      background: #12141a;\\n      border: 1px solid var(--line);\\n      border-radius: 16px;\\n      padding: 14px;\\n      line-height: 1.55;\\n      min-height: 90px;\\n    }\\n    .boot { padding: 40px 24px; color: var(--muted); }\\n    .hint { color: var(--muted); font-size: 12px; margin-top: 10px; }\\n    @media (max-width: 900px) {\\n      .app, .layout, .layout.open, .board.show { grid-template-columns: 1fr; }\\n      .layout.open .editor { max-height: none; }\\n      .side { border-right: 0; border-bottom: 1px solid var(--line); }\\n      .topbar { align-items: flex-start; flex-direction: column; }\\n      .toolbar input, .toolbar select { width: 100%; }\\n    }\\n  </style>\\n</head>\\n<body>\\n  <div class=\\\"app\\\" id=\\\"appView\\\">\\n    <aside class=\\\"side\\\">\\n      <div class=\\\"brand\\\">\\n        <div class=\\\"eyebrow\\\">Admin</div>\\n        <h2>News Desk</h2>\\n      </div>\\n      <button class=\\\"nav-btn active\\\" data-page=\\\"page1\\\">\\n        <strong id=\\\"page1Nav\\\">Page 1</strong>\\n        <span id=\\\"page1Count\\\">General news</span>\\n      </button>\\n      <button class=\\\"nav-btn\\\" data-page=\\\"page2\\\">\\n        <strong id=\\\"page2Nav\\\">Page 2</strong>\\n        <span id=\\\"page2Count\\\">Tech, economy, books, health</span>\\n      </button>\\n      <div class=\\\"rename\\\">\\n        <div class=\\\"eyebrow\\\">Page names</div>\\n        <div>\\n          <label for=\\\"page1Name\\\">First page</label>\\n          <input id=\\\"page1Name\\\" maxlength=\\\"40\\\">\\n        </div>\\n        <div>\\n          <label for=\\\"page2Name\\\">Second page</label>\\n          <input id=\\\"page2Name\\\" maxlength=\\\"40\\\">\\n        </div>\\n        <button class=\\\"btn btn-accent\\\" id=\\\"renameBtn\\\">Save names</button>\\n        <div class=\\\"note\\\" id=\\\"renameNote\\\"></div>\\n      </div>\\n      <div class=\\\"connect-box\\\" id=\\\"page2ConnectBox\\\">\\n        <div class=\\\"eyebrow\\\">Page 2 Facebook</div>\\n        <div>\\n          <label for=\\\"facebookPageId2\\\">Page ID</label>\\n          <input id=\\\"facebookPageId2\\\" inputmode=\\\"numeric\\\" placeholder=\\\"Facebook Page ID\\\">\\n        </div>\\n        <button class=\\\"btn btn-ghost\\\" id=\\\"connectBtn\\\">Save Page 2 ID</button>\\n        <div class=\\\"note\\\" id=\\\"connectNote\\\"></div>\\n      </div>\\n    </aside>\\n    <main class=\\\"main\\\">\\n      <div class=\\\"topbar\\\">\\n        <div>\\n          <div class=\\\"eyebrow\\\" id=\\\"pageEyebrow\\\">Page 1</div>\\n          <h2 id=\\\"pageTitle\\\">Waiting drafts</h2>\\n        </div>\\n        <div class=\\\"pills\\\">\\n          <div class=\\\"pill\\\" id=\\\"modePill\\\">Check mode</div>\\n          <div class=\\\"pill\\\" id=\\\"connectPill\\\">Page ready</div>\\n          <div class=\\\"pill\\\" id=\\\"updatedPill\\\">Updated just now</div>\\n          <button class=\\\"btn btn-ghost\\\" id=\\\"modeBtn\\\">Switch mode</button>\\n          <button class=\\\"btn btn-accent\\\" id=\\\"publishAllBtn\\\">Publish all</button>\\n          <button class=\\\"btn btn-ghost\\\" id=\\\"thinkBtn\\\">Run think tank</button>\\n        </div>\\n      </div>\\n      <div class=\\\"health\\\" id=\\\"healthBox\\\">Collector status will appear here.</div>\\n      <div class=\\\"board\\\" id=\\\"page2Board\\\"></div>\\n      <div class=\\\"toolbar\\\">\\n        <div class=\\\"tabs\\\">\\n          <button class=\\\"btn btn-ghost tab active\\\" data-view=\\\"queue\\\">Queue</button>\\n          <button class=\\\"btn btn-ghost tab\\\" data-view=\\\"history\\\">History</button>\\n        </div>\\n        <input id=\\\"searchBox\\\" placeholder=\\\"Search drafts\\\">\\n        <select id=\\\"laneFilter\\\">\\n          <option value=\\\"\\\">All lanes</option>\\n        </select>\\n        <button class=\\\"btn btn-danger\\\" id=\\\"bulkBtn\\\">Reject old opinion</button>\\n      </div>\\n      <div class=\\\"layout\\\">\\n        <section class=\\\"panel\\\" id=\\\"queue\\\"><div class=\\\"boot\\\">Opening the desk...</div></section>\\n        <section class=\\\"editor\\\" id=\\\"editor\\\"></section>\\n      </div>\\n      <div class=\\\"hint\\\">Click a title to review the post. Publish, Reject, and Edit sit beside each title. Publish all posts every waiting draft on this page. J/K move between posts.</div>\\n    </main>\\n  </div>\\n\\n  <script>\\n    const API = location.pathname.replace(/\\\\/$/, \\\"\\\") + \\\"/api\\\";\\n    const PAGE2_SLOTS = [\\n      { lane: \\\"tech\\\", need: 2, label: \\\"Tech\\\" },\\n      { lane: \\\"economy\\\", need: 2, label: \\\"Economy\\\" },\\n      { lane: \\\"books\\\", need: 1, label: \\\"Books\\\" },\\n      { lane: \\\"health\\\", need: 1, label: \\\"Health\\\" },\\n      { lane: \\\"parenting\\\", need: 1, label: \\\"Parenting\\\" }\\n    ];\\n    const state = {\\n      page: \\\"page1\\\",\\n      view: \\\"queue\\\",\\n      stories: [],\\n      history: [],\\n      selected: null,\\n      desk: null,\\n      busy: false,\\n      dirty: false,\\n      editing: false,\\n      query: \\\"\\\",\\n      lane: \\\"\\\",\\n      updatedAt: 0\\n    };\\n\\n    async function api(action, extra) {\\n      const res = await fetch(API, {\\n        method: \\\"POST\\\",\\n        headers: { \\\"Content-Type\\\": \\\"application/json\\\" },\\n        body: JSON.stringify(Object.assign({ action: action }, extra || {}))\\n      });\\n      let data = {};\\n      try { data = await res.json(); } catch (error) { throw new Error(\\\"The desk did not return a readable reply.\\\"); }\\n      if (!res.ok || data.ok === false) throw new Error(data.error || \\\"Request failed\\\");\\n      return data;\\n    }\\n\\n    function pageName(page) {\\n      const desk = state.desk || {};\\n      if (page === \\\"page2\\\") return desk.page2Name || \\\"Page 2\\\";\\n      return desk.page1Name || \\\"Page 1\\\";\\n    }\\n\\n    function pageOf(story) {\\n      return story && story.page === \\\"page2\\\" ? \\\"page2\\\" : \\\"page1\\\";\\n    }\\n\\n    function matchesFilters(story) {\\n      const lane = String(story.lane || \\\"news\\\");\\n      if (state.lane && lane !== state.lane) return false;\\n      const q = state.query.trim().toLowerCase();\\n      if (!q) return true;\\n      const hay = [story.headline_my, story.title, story.source, story.lane, story.body_my, story.facebook_my].join(\\\" \\\").toLowerCase();\\n      return hay.indexOf(q) >= 0;\\n    }\\n\\n    function visibleStories() {\\n      const source = state.view === \\\"history\\\" ? state.history : state.stories;\\n      return source.filter(function (story) {\\n        return pageOf(story) === state.page && matchesFilters(story);\\n      });\\n    }\\n\\n    function pageConnected() {\\n      const desk = state.desk || {};\\n      return state.page === \\\"page2\\\" ? Boolean(desk.page2Connected) : Boolean(desk.page1Connected);\\n    }\\n\\n    function thinkBusy() {\\n      const busy = String((state.desk && state.desk.thinkTankBusy) || \\\"\\\");\\n      if (busy.indexOf(\\\"on:\\\") !== 0) return false;\\n      const at = Date.parse(busy.slice(3));\\n      return Number.isFinite(at) && Date.now() - at < 25 * 60 * 1000;\\n    }\\n\\n    function confirmLeave() {\\n      if (!state.dirty) return true;\\n      return confirm(\\\"You have unsaved edits. Leave this draft anyway?\\\");\\n    }\\n\\n    function markClean() {\\n      state.dirty = false;\\n    }\\n\\n    function currentEditorValues() {\\n      const story = state.selected || {};\\n      const headline = document.getElementById(\\\"headline\\\");\\n      const body = document.getElementById(\\\"body\\\");\\n      const facebook = document.getElementById(\\\"facebook\\\");\\n      return {\\n        headline_my: headline ? headline.value : (story.headline_my || \\\"\\\"),\\n        body_my: body ? body.value : (story.body_my || \\\"\\\"),\\n        facebook_my: facebook ? facebook.value : (story.facebook_my || \\\"\\\")\\n      };\\n    }\\n\\n    function renderLaneFilter() {\\n      const select = document.getElementById(\\\"laneFilter\\\");\\n      const lanes = {};\\n      state.stories.concat(state.history).forEach(function (story) {\\n        if (pageOf(story) === state.page) lanes[story.lane || \\\"news\\\"] = true;\\n      });\\n      const current = state.lane;\\n      select.innerHTML = '<option value=\\\"\\\">All lanes</option>' + Object.keys(lanes).sort().map(function (lane) {\\n        return '<option value=\\\"' + escapeAttr(lane) + '\\\"' + (lane === current ? \\\" selected\\\" : \\\"\\\") + \\\">\\\" + escapeHtml(lane) + \\\"</option>\\\";\\n      }).join(\\\"\\\");\\n    }\\n\\n    function renderQueue() {\\n      const queue = document.getElementById(\\\"queue\\\");\\n      const items = visibleStories();\\n      if (!items.length) {\\n        queue.innerHTML = '<div class=\\\"empty\\\">' + (state.view === \\\"history\\\" ? \\\"No history on this page yet.\\\" : \\\"No drafts waiting on this page.\\\") + \\\"</div>\\\";\\n        return;\\n      }\\n      const publishDisabled = pageConnected() ? \\\"\\\" : \\\" disabled\\\";\\n      queue.innerHTML = items.map(function (story) {\\n        const active = state.selected && state.selected.id === story.id ? \\\" active\\\" : \\\"\\\";\\n        const status = state.view === \\\"history\\\" ? \\\" \\u00b7 \\\" + escapeHtml(story.status || \\\"\\\") : \\\"\\\";\\n        const actions = state.view === \\\"history\\\" ? \\\"\\\" :\\n          '<div class=\\\"story-actions\\\">' +\\n          '<button class=\\\"btn btn-accent\\\" data-publish=\\\"' + story.id + '\\\"' + publishDisabled + \\\">Publish</button>\\\" +\\n          '<button class=\\\"btn btn-danger\\\" data-reject=\\\"' + story.id + '\\\">Reject</button>' +\\n          '<button class=\\\"btn btn-ghost\\\" data-edit=\\\"' + story.id + '\\\">Edit</button>' +\\n          \\\"</div>\\\";\\n        return '<div class=\\\"story' + active + '\\\"><button class=\\\"story-open\\\" data-id=\\\"' + story.id + '\\\"><div class=\\\"meta\\\">' +\\n          escapeHtml(story.lane || \\\"news\\\") + \\\" \\u00b7 \\\" + escapeHtml(story.source || \\\"\\\") + status + '</div><h3 class=\\\"my\\\">' +\\n          escapeHtml(story.headline_my || story.title || \\\"Untitled\\\") + \\\"</h3></button>\\\" + actions + \\\"</div>\\\";\\n      }).join(\\\"\\\");\\n    }\\n\\n    function renderEditor() {\\n      const layout = document.querySelector(\\\".layout\\\");\\n      const editor = document.getElementById(\\\"editor\\\");\\n      const story = state.selected;\\n      if (!story) {\\n        layout.classList.remove(\\\"open\\\");\\n        editor.innerHTML = \\\"\\\";\\n        return;\\n      }\\n      layout.classList.add(\\\"open\\\");\\n      const photo = story.image_url && String(story.image_url).indexOf(\\\"http\\\") === 0\\n        ? '<img class=\\\"photo\\\" src=\\\"' + escapeAttr(story.image_url) + '\\\" alt=\\\"\\\">'\\n        : \\\"\\\";\\n      const sourceLink = story.url\\n        ? '<a href=\\\"' + escapeAttr(story.url) + '\\\" target=\\\"_blank\\\" rel=\\\"noreferrer\\\">Open source</a>'\\n        : \\\"\\\";\\n      const historyView = state.view === \\\"history\\\" || story.status !== \\\"pending_review\\\";\\n      const publishDisabled = pageConnected() ? \\\"\\\" : \\\" disabled\\\";\\n      const preview = story.facebook_my || [story.headline_my, story.body_my, story.source, story.url].filter(Boolean).join(\\\"\\\\n\\\\n\\\");\\n      const reading =\\n        '<div class=\\\"read-label\\\">Post</div>' +\\n        '<p class=\\\"read-copy my\\\">' + escapeHtml(story.body_my || \\\"\\\") + \\\"</p>\\\" +\\n        '<div class=\\\"read-label\\\">Facebook caption</div>' +\\n        '<div class=\\\"preview my\\\" id=\\\"captionPreview\\\">' + escapeHtml(preview) + \\\"</div>\\\";\\n      const editing =\\n        '<div class=\\\"fields\\\">' +\\n        '<div><label>Headline</label><input id=\\\"headline\\\" class=\\\"my\\\" value=\\\"' + escapeAttr(story.headline_my || \\\"\\\") + '\\\"></div>' +\\n        '<div><label>Body</label><textarea id=\\\"body\\\" class=\\\"my\\\">' + escapeHtml(story.body_my || \\\"\\\") + \\\"</textarea></div>\\\" +\\n        '<div><label>Facebook caption</label><textarea id=\\\"facebook\\\">' + escapeHtml(story.facebook_my || \\\"\\\") + \\\"</textarea></div>\\\" +\\n        '<div><label>Caption preview</label><div class=\\\"preview my\\\" id=\\\"captionPreview\\\">' + escapeHtml(preview) + \\\"</div></div>\\\" +\\n        \\\"</div>\\\";\\n      editor.innerHTML =\\n        '<div class=\\\"editor-scroll\\\">' +\\n        photo +\\n        '<div class=\\\"editor-head\\\"><div><div class=\\\"eyebrow\\\">' + escapeHtml(pageName(pageOf(story))) +\\n        \\\" \\u00b7 \\\" + escapeHtml(story.lane || \\\"news\\\") + '</div><h2 class=\\\"my\\\">' + escapeHtml(story.headline_my || story.title || \\\"\\\") +\\n        '</h2></div><div class=\\\"meta\\\">' + escapeHtml(story.source || \\\"\\\") + (story.status ? \\\" \\u00b7 \\\" + escapeHtml(story.status) : \\\"\\\") + \\\"</div></div>\\\" +\\n        (historyView || !state.editing ? reading : editing) +\\n        '<div class=\\\"status-note\\\" id=\\\"editorNote\\\">' + escapeHtml(story.error || \\\"\\\") + (story.error && sourceLink ? \\\" \\u00b7 \\\" : \\\"\\\") + sourceLink + \\\"</div>\\\" +\\n        \\\"</div>\\\" +\\n        (historyView\\n          ? '<div class=\\\"actions\\\"><button class=\\\"btn btn-ghost\\\" id=\\\"closeBtn\\\">Close</button></div>'\\n          : '<div class=\\\"actions\\\">' +\\n            '<button class=\\\"btn btn-accent\\\" id=\\\"publishBtn\\\"' + publishDisabled + \\\">Publish</button>\\\" +\\n            '<button class=\\\"btn btn-danger\\\" id=\\\"rejectBtn\\\">Reject</button>' +\\n            (state.editing\\n              ? '<button class=\\\"btn btn-ghost\\\" id=\\\"saveBtn\\\">Save edit</button>'\\n              : '<button class=\\\"btn btn-ghost\\\" id=\\\"editBtn\\\">Edit</button>') +\\n            '<button class=\\\"btn btn-ghost\\\" id=\\\"closeBtn\\\">Close</button>' +\\n            \\\"</div>\\\");\\n    }\\n\\n    function renderBoard() {\\n      const board = document.getElementById(\\\"page2Board\\\");\\n      const desk = state.desk || {};\\n      if (state.page !== \\\"page2\\\") {\\n        board.classList.remove(\\\"show\\\");\\n        board.innerHTML = \\\"\\\";\\n        return;\\n      }\\n      const counts = desk.page2Today || {};\\n      board.classList.add(\\\"show\\\");\\n      board.innerHTML = PAGE2_SLOTS.map(function (slot) {\\n        const have = Number(counts[slot.lane] || 0);\\n        return '<div class=\\\"slot\\\"><span>' + slot.label + '</span><strong>' + have + \\\" / \\\" + slot.need + \\\"</strong></div>\\\";\\n      }).join(\\\"\\\");\\n    }\\n\\n    function renderHealth() {\\n      const desk = state.desk || {};\\n      const last = desk.collectorLastAt ? formatWhen(desk.collectorLastAt) : \\\"not recorded yet\\\";\\n      const failed = desk.collectorFailedFeeds ? \\\" Failed feeds: \\\" + desk.collectorFailedFeeds + \\\".\\\" : \\\"\\\";\\n      const cleaned = desk.collectorCleaned ? \\\" Removed \\\" + desk.collectorCleaned + \\\" old collected stories.\\\" : \\\"\\\";\\n      document.getElementById(\\\"healthBox\\\").textContent =\\n        \\\"Collector last finished \\\" + last +\\n        (desk.collectorLastStatus ? \\\" \\u00b7 \\\" + desk.collectorLastStatus : \\\"\\\") +\\n        (desk.collectorSaved ? \\\" \\u00b7 saved \\\" + desk.collectorSaved + \\\" stories\\\" : \\\"\\\") +\\n        \\\".\\\" + failed + cleaned +\\n        (thinkBusy() ? \\\" Think tank is reading the institutes.\\\" : \\\"\\\");\\n    }\\n\\n    function formatWhen(value) {\\n      const date = new Date(value);\\n      if (Number.isNaN(date.getTime())) return value;\\n      return date.toLocaleString(\\\"en-GB\\\", { timeZone: \\\"Asia/Yangon\\\", hour12: false });\\n    }\\n\\n    function renderDesk() {\\n      const desk = state.desk || {};\\n      document.getElementById(\\\"page1Nav\\\").textContent = pageName(\\\"page1\\\");\\n      document.getElementById(\\\"page2Nav\\\").textContent = pageName(\\\"page2\\\");\\n      document.getElementById(\\\"page1Count\\\").textContent = (desk.page1Waiting || 0) + \\\" waiting\\\";\\n      document.getElementById(\\\"page2Count\\\").textContent = (desk.page2Waiting || 0) + \\\" waiting\\\";\\n      document.getElementById(\\\"pageEyebrow\\\").textContent = pageName(state.page);\\n      document.getElementById(\\\"pageTitle\\\").textContent = state.view === \\\"history\\\"\\n        ? \\\"Published and rejected\\\"\\n        : (state.page === \\\"page2\\\" ? \\\"Tech, economy, books, health, parenting\\\" : \\\"General news\\\");\\n      document.getElementById(\\\"modePill\\\").textContent = desk.publishMode === \\\"auto\\\" ? \\\"Auto mode\\\" : \\\"Check mode\\\";\\n      document.getElementById(\\\"connectPill\\\").textContent = pageConnected() ? \\\"Facebook connected\\\" : \\\"Facebook not connected\\\";\\n      document.getElementById(\\\"updatedPill\\\").textContent = state.updatedAt ? \\\"Updated \\\" + formatWhen(state.updatedAt) : \\\"Updated just now\\\";\\n      document.getElementById(\\\"thinkBtn\\\").textContent = thinkBusy() ? \\\"Think tank running...\\\" : \\\"Run think tank\\\";\\n      document.getElementById(\\\"thinkBtn\\\").disabled = thinkBusy();\\n      document.getElementById(\\\"bulkBtn\\\").style.display = state.page === \\\"page1\\\" && state.view === \\\"queue\\\" ? \\\"\\\" : \\\"none\\\";\\n      const waitingHere = state.stories.filter(function (story) { return pageOf(story) === state.page; }).length;\\n      document.getElementById(\\\"publishAllBtn\\\").style.display = state.view === \\\"queue\\\" ? \\\"\\\" : \\\"none\\\";\\n      document.getElementById(\\\"publishAllBtn\\\").disabled = state.busy || !pageConnected() || waitingHere === 0;\\n      document.getElementById(\\\"publishAllBtn\\\").textContent = waitingHere ? \\\"Publish all (\\\" + waitingHere + \\\")\\\" : \\\"Publish all\\\";\\n      document.getElementById(\\\"page2ConnectBox\\\").style.display = state.page === \\\"page2\\\" ? \\\"grid\\\" : \\\"none\\\";\\n      if (document.activeElement !== document.getElementById(\\\"page1Name\\\")) {\\n        document.getElementById(\\\"page1Name\\\").value = pageName(\\\"page1\\\");\\n      }\\n      if (document.activeElement !== document.getElementById(\\\"page2Name\\\")) {\\n        document.getElementById(\\\"page2Name\\\").value = pageName(\\\"page2\\\");\\n      }\\n      document.querySelectorAll(\\\".nav-btn\\\").forEach(function (btn) {\\n        btn.classList.toggle(\\\"active\\\", btn.dataset.page === state.page);\\n      });\\n      document.querySelectorAll(\\\".tab\\\").forEach(function (btn) {\\n        btn.classList.toggle(\\\"active\\\", btn.dataset.view === state.view);\\n      });\\n      renderLaneFilter();\\n      renderHealth();\\n      renderBoard();\\n      renderQueue();\\n      if (!state.dirty) renderEditor();\\n      else document.querySelector(\\\".layout\\\").classList.toggle(\\\"open\\\", Boolean(state.selected));\\n    }\\n\\n    function applyDesk(data) {\\n      state.desk = data.desk || state.desk;\\n      state.stories = data.stories || [];\\n      state.history = data.history || [];\\n      state.updatedAt = Date.now();\\n      if (state.selected) {\\n        const pool = state.view === \\\"history\\\" ? state.history : state.stories;\\n        state.selected = pool.find(function (story) { return story.id === state.selected.id; }) || null;\\n        if (!state.selected) markClean();\\n      }\\n      renderDesk();\\n    }\\n\\n    async function refresh() {\\n      const data = await api(\\\"desk\\\");\\n      applyDesk(data);\\n    }\\n\\n    function escapeHtml(value) {\\n      return String(value || \\\"\\\").replace(/&/g, \\\"&amp;\\\").replace(/</g, \\\"&lt;\\\").replace(/>/g, \\\"&gt;\\\");\\n    }\\n    function escapeAttr(value) {\\n      return escapeHtml(value).replace(/\\\"/g, \\\"&quot;\\\");\\n    }\\n\\n    function selectStory(id, editing) {\\n      if (!confirmLeave()) return;\\n      const pool = state.view === \\\"history\\\" ? state.history : state.stories;\\n      state.selected = pool.find(function (story) { return String(story.id) === String(id); }) || null;\\n      state.editing = Boolean(editing) && state.view !== \\\"history\\\";\\n      markClean();\\n      renderDesk();\\n    }\\n\\n    function findStory(id) {\\n      return state.stories.find(function (story) { return String(story.id) === String(id); }) || null;\\n    }\\n\\n    function dropWaiting(story) {\\n      state.stories = state.stories.filter(function (row) { return row.id !== story.id; });\\n      if (state.selected && state.selected.id === story.id) {\\n        state.selected = null;\\n        state.editing = false;\\n        markClean();\\n      }\\n      if (state.desk) {\\n        if (pageOf(story) === \\\"page2\\\") state.desk.page2Waiting = Math.max(0, (state.desk.page2Waiting || 1) - 1);\\n        else state.desk.page1Waiting = Math.max(0, (state.desk.page1Waiting || 1) - 1);\\n      }\\n    }\\n\\n    async function rejectStory(story) {\\n      if (!confirm(\\\"Reject this draft?\\\")) return false;\\n      await api(\\\"reject\\\", { id: story.id });\\n      state.history.unshift(Object.assign({}, story, { status: \\\"rejected\\\" }));\\n      dropWaiting(story);\\n      renderDesk();\\n      return true;\\n    }\\n\\n    async function publishStory(story) {\\n      if (!pageConnected()) throw new Error(pageName(state.page) + \\\" is not connected yet.\\\");\\n      if (!confirm(\\\"Publish this draft to \\\" + pageName(state.page) + \\\"?\\\")) return false;\\n      if (state.selected && state.selected.id === story.id && state.dirty) {\\n        const values = currentEditorValues();\\n        await api(\\\"edit\\\", Object.assign({ id: story.id }, values));\\n        story.headline_my = values.headline_my;\\n        story.body_my = values.body_my;\\n        story.facebook_my = values.facebook_my;\\n        markClean();\\n      }\\n      await api(\\\"publish\\\", { id: story.id });\\n      state.history.unshift(Object.assign({}, story, { status: \\\"published\\\" }));\\n      dropWaiting(story);\\n      renderDesk();\\n      return true;\\n    }\\n\\n    function moveSelection(step) {\\n      const items = visibleStories();\\n      if (!items.length) return;\\n      const index = items.findIndex(function (story) { return state.selected && story.id === state.selected.id; });\\n      const next = items[Math.max(0, Math.min(items.length - 1, (index < 0 ? 0 : index + step)))];\\n      if (next) selectStory(next.id);\\n    }\\n\\n    document.querySelectorAll(\\\".nav-btn\\\").forEach(function (btn) {\\n      btn.addEventListener(\\\"click\\\", function () {\\n        if (!confirmLeave()) return;\\n        state.page = btn.dataset.page;\\n        state.selected = null;\\n        state.editing = false;\\n        state.lane = \\\"\\\";\\n        markClean();\\n        renderDesk();\\n      });\\n    });\\n\\n    document.querySelectorAll(\\\".tab\\\").forEach(function (btn) {\\n      btn.addEventListener(\\\"click\\\", function () {\\n        if (!confirmLeave()) return;\\n        state.view = btn.dataset.view;\\n        state.selected = null;\\n        state.editing = false;\\n        markClean();\\n        renderDesk();\\n      });\\n    });\\n\\n    document.getElementById(\\\"searchBox\\\").addEventListener(\\\"input\\\", function () {\\n      state.query = this.value;\\n      renderQueue();\\n    });\\n\\n    document.getElementById(\\\"laneFilter\\\").addEventListener(\\\"change\\\", function () {\\n      state.lane = this.value;\\n      renderQueue();\\n    });\\n\\n    document.getElementById(\\\"queue\\\").addEventListener(\\\"click\\\", async function (event) {\\n      const publishBtn = event.target.closest(\\\"[data-publish]\\\");\\n      const rejectBtn = event.target.closest(\\\"[data-reject]\\\");\\n      const editBtn = event.target.closest(\\\"[data-edit]\\\");\\n      const openBtn = event.target.closest(\\\"[data-id]\\\");\\n      if (state.busy) return;\\n      try {\\n        if (publishBtn) {\\n          const story = findStory(publishBtn.dataset.publish);\\n          if (!story) return;\\n          state.busy = true;\\n          await publishStory(story);\\n          return;\\n        }\\n        if (rejectBtn) {\\n          const story = findStory(rejectBtn.dataset.reject);\\n          if (!story) return;\\n          state.busy = true;\\n          await rejectStory(story);\\n          return;\\n        }\\n        if (editBtn) {\\n          selectStory(editBtn.dataset.edit, true);\\n          return;\\n        }\\n        if (openBtn) selectStory(openBtn.dataset.id);\\n      } catch (error) {\\n        alert(error.message);\\n      } finally {\\n        state.busy = false;\\n      }\\n    });\\n\\n    document.getElementById(\\\"editor\\\").addEventListener(\\\"input\\\", function (event) {\\n      if ([\\\"headline\\\", \\\"body\\\", \\\"facebook\\\"].indexOf(event.target.id) >= 0) {\\n        state.dirty = true;\\n        const preview = document.getElementById(\\\"captionPreview\\\");\\n        if (preview) preview.textContent = document.getElementById(\\\"facebook\\\").value;\\n      }\\n    });\\n\\n    document.getElementById(\\\"editor\\\").addEventListener(\\\"click\\\", async function (event) {\\n      const story = state.selected;\\n      if (!story || state.busy) return;\\n      const note = document.getElementById(\\\"editorNote\\\");\\n      try {\\n        if (event.target.id === \\\"closeBtn\\\") {\\n          if (!confirmLeave()) return;\\n          state.selected = null;\\n          state.editing = false;\\n          markClean();\\n          renderDesk();\\n          return;\\n        }\\n        if (event.target.id === \\\"editBtn\\\") {\\n          state.editing = true;\\n          renderDesk();\\n          return;\\n        }\\n        if (event.target.id === \\\"saveBtn\\\") {\\n          state.busy = true;\\n          const values = currentEditorValues();\\n          await api(\\\"edit\\\", Object.assign({ id: story.id }, values));\\n          story.headline_my = values.headline_my;\\n          story.body_my = values.body_my;\\n          story.facebook_my = values.facebook_my;\\n          state.editing = false;\\n          markClean();\\n          renderDesk();\\n          const savedNote = document.getElementById(\\\"editorNote\\\");\\n          if (savedNote) savedNote.textContent = \\\"Edit saved.\\\";\\n        }\\n        if (event.target.id === \\\"rejectBtn\\\") {\\n          state.busy = true;\\n          await rejectStory(story);\\n        }\\n        if (event.target.id === \\\"publishBtn\\\") {\\n          state.busy = true;\\n          await publishStory(story);\\n        }\\n      } catch (error) {\\n        if (note) note.textContent = error.message;\\n      }\\n      state.busy = false;\\n    });\\n\\n    document.getElementById(\\\"renameBtn\\\").addEventListener(\\\"click\\\", async function () {\\n      const note = document.getElementById(\\\"renameNote\\\");\\n      note.textContent = \\\"\\\";\\n      this.disabled = true;\\n      try {\\n        const page1Name = document.getElementById(\\\"page1Name\\\").value;\\n        const page2Name = document.getElementById(\\\"page2Name\\\").value;\\n        await api(\\\"rename\\\", { page1Name: page1Name, page2Name: page2Name });\\n        if (state.desk) {\\n          state.desk.page1Name = page1Name.trim();\\n          state.desk.page2Name = page2Name.trim();\\n        }\\n        renderDesk();\\n        note.textContent = \\\"Names saved.\\\";\\n      } catch (error) {\\n        note.textContent = error.message;\\n      }\\n      this.disabled = false;\\n    });\\n\\n    document.getElementById(\\\"connectBtn\\\").addEventListener(\\\"click\\\", async function () {\\n      const note = document.getElementById(\\\"connectNote\\\");\\n      note.textContent = \\\"\\\";\\n      this.disabled = true;\\n      try {\\n        const facebookPageId2 = document.getElementById(\\\"facebookPageId2\\\").value.trim();\\n        const data = await api(\\\"connect\\\", { facebookPageId2: facebookPageId2 });\\n        if (state.desk) state.desk.page2Connected = Boolean(data.page2Connected);\\n        renderDesk();\\n        note.textContent = data.page2Connected ? \\\"Page 2 Facebook ID saved.\\\" : \\\"Page 2 ID cleared.\\\";\\n      } catch (error) {\\n        note.textContent = error.message;\\n      }\\n      this.disabled = false;\\n    });\\n\\n    document.getElementById(\\\"modeBtn\\\").addEventListener(\\\"click\\\", async function () {\\n      const next = state.desk && state.desk.publishMode === \\\"auto\\\" ? \\\"check\\\" : \\\"auto\\\";\\n      if (next === \\\"auto\\\" && !confirm(\\\"Switch to Auto mode? New drafts can publish without review.\\\")) return;\\n      this.disabled = true;\\n      try {\\n        await api(\\\"mode\\\", { mode: next });\\n        if (state.desk) state.desk.publishMode = next;\\n        renderDesk();\\n      } catch (error) {\\n        alert(error.message);\\n      }\\n      this.disabled = false;\\n    });\\n\\n    document.getElementById(\\\"thinkBtn\\\").addEventListener(\\\"click\\\", async function () {\\n      this.disabled = true;\\n      this.textContent = \\\"Starting...\\\";\\n      try {\\n        await api(\\\"think\\\");\\n        if (state.desk) state.desk.thinkTankBusy = \\\"on\\\";\\n        renderDesk();\\n      } catch (error) {\\n        alert(error.message);\\n        this.disabled = false;\\n        this.textContent = \\\"Run think tank\\\";\\n      }\\n    });\\n\\n    document.getElementById(\\\"publishAllBtn\\\").addEventListener(\\\"click\\\", async function () {\\n      const waiting = state.stories.filter(function (story) { return pageOf(story) === state.page; });\\n      if (!waiting.length) return;\\n      if (!pageConnected()) {\\n        alert(pageName(state.page) + \\\" is not connected yet.\\\");\\n        return;\\n      }\\n      if (!confirm(\\\"Publish all \\\" + waiting.length + \\\" waiting drafts to \\\" + pageName(state.page) + \\\"?\\\")) return;\\n      state.busy = true;\\n      this.disabled = true;\\n      let published = 0;\\n      const failed = [];\\n      for (let i = 0; i < waiting.length; i += 1) {\\n        const story = waiting[i];\\n        try {\\n          if (state.selected && state.selected.id === story.id && state.dirty) {\\n            const values = currentEditorValues();\\n            await api(\\\"edit\\\", Object.assign({ id: story.id }, values));\\n            story.headline_my = values.headline_my;\\n            story.body_my = values.body_my;\\n            story.facebook_my = values.facebook_my;\\n            markClean();\\n          }\\n          await api(\\\"publish\\\", { id: story.id });\\n          state.history.unshift(Object.assign({}, story, { status: \\\"published\\\" }));\\n          dropWaiting(story);\\n          published += 1;\\n        } catch (error) {\\n          failed.push((story.headline_my || story.title || \\\"Untitled\\\") + \\\": \\\" + error.message);\\n        }\\n      }\\n      state.busy = false;\\n      renderDesk();\\n      alert(published + \\\" published\\\" + (failed.length ? \\\". \\\" + failed.length + \\\" failed.\\\\n\\\" + failed.join(\\\"\\\\n\\\") : \\\".\\\"));\\n    });\\n\\n    document.getElementById(\\\"bulkBtn\\\").addEventListener(\\\"click\\\", async function () {\\n      if (!confirm(\\\"Reject opinion drafts that have been waiting since before today?\\\")) return;\\n      this.disabled = true;\\n      try {\\n        const data = await api(\\\"bulk\\\");\\n        await refresh();\\n        alert((data.rejected || 0) + \\\" old opinion drafts rejected.\\\");\\n      } catch (error) {\\n        alert(error.message);\\n      }\\n      this.disabled = false;\\n    });\\n\\n    document.addEventListener(\\\"keydown\\\", function (event) {\\n      const tag = (event.target && event.target.tagName) || \\\"\\\";\\n      if (tag === \\\"INPUT\\\" || tag === \\\"TEXTAREA\\\" || tag === \\\"SELECT\\\") return;\\n      if (event.key === \\\"j\\\" || event.key === \\\"J\\\") moveSelection(1);\\n      if (event.key === \\\"k\\\" || event.key === \\\"K\\\") moveSelection(-1);\\n      if ((event.key === \\\"s\\\" || event.key === \\\"S\\\") && document.getElementById(\\\"saveBtn\\\")) document.getElementById(\\\"saveBtn\\\").click();\\n      if ((event.key === \\\"r\\\" || event.key === \\\"R\\\") && document.getElementById(\\\"rejectBtn\\\")) document.getElementById(\\\"rejectBtn\\\").click();\\n    });\\n\\n    window.addEventListener(\\\"beforeunload\\\", function (event) {\\n      if (!state.dirty) return;\\n      event.preventDefault();\\n      event.returnValue = \\\"\\\";\\n    });\\n\\n    setInterval(function () {\\n      if (state.busy || state.dirty) return;\\n      refresh().catch(function () {});\\n    }, 20000);\\n\\n    refresh().catch(function (error) {\\n      document.getElementById(\\\"queue\\\").innerHTML = '<div class=\\\"empty\\\">' + escapeHtml(error.message) + \\\"</div>\\\";\\n    });\\n  </script>\\n</body>\\n</html>\\n\" } }];"
    }
  }
});
const respondHtml = node({
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {
    name: 'Respond HTML',
    parameters: {
      respondWith: 'text',
      responseBody: expr('{{ $json.html }}'),
      options: {
        responseHeaders: {
          entries: [{ name: 'Content-Type', value: 'text/html; charset=utf-8' }]
        }
      }
    }
  }
});
const readConfig = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Read Config',
    parameters: {
      resource: 'row',
      operation: 'get',
      dataTableId: { __rl: true, mode: 'id', value: 'fLbmJKQfU03ddb8Y', cachedResultName: 'News Desk Config' },
      matchType: 'allConditions',
      returnAll: true
    },
    executeOnce: true
  }
});
const readStories = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Read Stories',
    parameters: {
      resource: 'row',
      operation: 'get',
      dataTableId: { __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'status', condition: 'eq', keyValue: 'pending_review' }] },
      returnAll: true
    },
    executeOnce: true
  }
});
const readPublished = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Read Published',
    parameters: {
      resource: 'row',
      operation: 'get',
      dataTableId: { __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'status', condition: 'eq', keyValue: 'published' }] },
      returnAll: false,
      limit: 40,
      orderBy: true,
      orderByColumn: 'updatedAt',
      orderByDirection: 'DESC'
    },
    executeOnce: true
  }
});
const readRejected = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Read Rejected',
    parameters: {
      resource: 'row',
      operation: 'get',
      dataTableId: { __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'status', condition: 'eq', keyValue: 'rejected' }] },
      returnAll: false,
      limit: 40,
      orderBy: true,
      orderByColumn: 'updatedAt',
      orderByDirection: 'DESC'
    },
    executeOnce: true
  }
});
const readPage2 = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Read Page 2',
    parameters: {
      resource: 'row',
      operation: 'get',
      dataTableId: { __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'page', condition: 'eq', keyValue: 'page2' }] },
      returnAll: true
    },
    executeOnce: true
  }
});
const gate = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Gate',
    parameters: {
      mode: 'runOnceForAllItems',
      jsCode: "function settingsFrom(rows) {\n  const settings = {};\n  for (const row of rows) settings[row.json.config_key] = row.json.config_value;\n  return settings;\n}\nfunction rowsFrom(name) {\n  try {\n    return $(name).all().map((item) => item.json).filter((row) => row && row.id);\n  } catch (error) {\n    return [];\n  }\n}\nfunction pageOf(story) {\n  return String(story.page || \"\") === \"page2\" ? \"page2\" : \"page1\";\n}\nfunction publicStory(story) {\n  return {\n    id: story.id,\n    status: story.status || \"\",\n    page: pageOf(story),\n    lane: story.lane || \"\",\n    source: story.source || \"\",\n    title: story.title || \"\",\n    url: story.url || \"\",\n    headline_my: story.headline_my || \"\",\n    body_my: story.body_my || \"\",\n    facebook_my: story.facebook_my || \"\",\n    image_url: story.image_url || \"\",\n    error: story.error || \"\",\n    published_at: story.published_at || \"\",\n    createdAt: story.createdAt || \"\",\n    updatedAt: story.updatedAt || \"\"\n  };\n}\nfunction yangonDay(value) {\n  const time = Date.parse(value || \"\");\n  if (!Number.isFinite(time)) return \"\";\n  return new Date(time + 6.5 * 60 * 60 * 1000).toISOString().slice(0, 10);\n}\nfunction todayYangon() {\n  return new Date(Date.now() + 6.5 * 60 * 60 * 1000).toISOString().slice(0, 10);\n}\nfunction boundary(ch) {\n  return !/[a-z0-9]/.test(ch);\n}\nfunction hasPhrase(hay, phrase) {\n  let from = 0;\n  while (from < hay.length) {\n    const at = hay.indexOf(phrase, from);\n    if (at < 0) return false;\n    const before = at === 0 ? \" \" : hay[at - 1];\n    const afterIndex = at + phrase.length;\n    const after = afterIndex >= hay.length ? \" \" : hay[afterIndex];\n    if (boundary(before) && boundary(after)) return true;\n    from = at + 1;\n  }\n  return false;\n}\nfunction hasMyanmarScript(text) {\n  for (let i = 0; i < text.length; i += 1) {\n    const code = text.charCodeAt(i);\n    if (code >= 4096 && code <= 4255) return true;\n  }\n  return false;\n}\nconst MYANMAR_PHRASES = [\"myanmar\", \"burma\", \"burmese\", \"yangon\", \"rangoon\", \"naypyidaw\", \"nay pyi taw\", \"naypyitaw\", \"mandalay\", \"rakhine\", \"arakan\", \"rohingya\", \"tatmadaw\", \"irrawaddy\", \"ayeyarwady\", \"ayeyarwaddy\", \"sit-tat\", \"sit tat\", \"min aung hlaing\", \"aung san suu kyi\", \"sagaing\", \"magway\", \"tanintharyi\", \"kayin\", \"kayah\", \"kachin\", \"chin state\", \"shan state\", \"karen state\", \"mon state\", \"myanmar now\", \"bbc burmese\"];\nfunction mentionsMyanmar(parts) {\n  const hay = parts.filter(Boolean).join(\" \").toLowerCase();\n  return MYANMAR_PHRASES.some((phrase) => hasPhrase(hay, phrase));\n}\nfunction isMyanmarNews(parts) {\n  const text = parts.filter(Boolean).join(\" \");\n  if (hasMyanmarScript(text)) return true;\n  return mentionsMyanmar(parts);\n}\nfunction fail(action, error, statusCode, authorized) {\n  return [{ json: { ok: false, authorized: authorized !== false, action: action, error: error, statusCode: statusCode, response: { ok: false, error: error } } }];\n}\nconst req = $(\"Admin API\").first().json || {};\nconst body = req.body || {};\nconst settings = settingsFrom($(\"Read Config\").all());\nconst pending = rowsFrom(\"Read Stories\").filter((story) => story.status === \"pending_review\");\nconst published = rowsFrom(\"Read Published\");\nconst rejected = rowsFrom(\"Read Rejected\");\nconst page2Rows = rowsFrom(\"Read Page 2\");\nconst history = published.concat(rejected).sort((a, b) => String(b.updatedAt || \"\").localeCompare(String(a.updatedAt || \"\"))).slice(0, 60);\nconst today = todayYangon();\nconst page2Today = { tech: 0, economy: 0, books: 0, health: 0, parenting: 0 };\nfor (const story of page2Rows) {\n  const lane = String(story.lane || \"\");\n  if (!Object.prototype.hasOwnProperty.call(page2Today, lane)) continue;\n  if ([\"new\", \"drafting\", \"pending_review\", \"published\"].indexOf(String(story.status || \"\")) < 0) continue;\n  if (yangonDay(story.createdAt || story.updatedAt || story.published_at) !== today) continue;\n  page2Today[lane] += 1;\n}\nconst action = String(body.action || \"\");\nconst desk = {\n  publishMode: String(settings.publishMode || \"check\"),\n  page1Name: String(settings.page1Name || \"Page 1\").trim() || \"Page 1\",\n  page2Name: String(settings.page2Name || \"Page 2\").trim() || \"Page 2\",\n  page1Connected: Boolean(String(settings.facebookPageId || \"\").trim()) && String(settings.facebookPosting || \"\") === \"on\",\n  page2Connected: Boolean(String(settings.facebookPageId2 || \"\").trim()) && String(settings.facebookPosting || \"\") === \"on\",\n  page1Waiting: pending.filter((story) => pageOf(story) === \"page1\").length,\n  page2Waiting: pending.filter((story) => pageOf(story) === \"page2\").length,\n  thinkTankBusy: String(settings.thinkTankBusy || \"off\"),\n  collectorLastAt: String(settings.collectorLastAt || \"\"),\n  collectorLastStatus: String(settings.collectorLastStatus || \"\"),\n  collectorFailedFeeds: String(settings.collectorFailedFeeds || \"\"),\n  collectorSaved: String(settings.collectorSaved || \"\"),\n  collectorCleaned: String(settings.collectorCleaned || \"\"),\n  page2Today: page2Today\n};\nif (action === \"login\" || action === \"desk\") {\n  return [{ json: { ok: true, authorized: true, action: action, statusCode: 200, response: { ok: true, desk: desk, stories: pending.map(publicStory), history: history.map(publicStory) } } }];\n}\nif (action === \"mode\") {\n  const mode = String(body.mode || \"\") === \"auto\" ? \"auto\" : \"check\";\n  return [{ json: { ok: true, authorized: true, action: \"mode\", mode: mode, statusCode: 200, response: { ok: true, mode: mode } } }];\n}\nif (action === \"think\") {\n  const busy = String(settings.thinkTankBusy || \"\");\n  if (busy.indexOf(\"on:\") === 0) {\n    const at = Date.parse(busy.slice(3));\n    if (Number.isFinite(at) && Date.now() - at < 25 * 60 * 1000) {\n      return fail(\"think\", \"The think tank desk is already reading the institutes.\", 409, true);\n    }\n  }\n  return [{ json: { ok: true, authorized: true, action: \"think\", statusCode: 200, response: { ok: true, started: true } } }];\n}\nif (action === \"rename\") {\n  const page1Name = String(body.page1Name || \"\").trim();\n  const page2Name = String(body.page2Name || \"\").trim();\n  if (!page1Name || !page2Name) {\n    return fail(\"rename\", \"Both page names are required.\", 400, true);\n  }\n  if (page1Name.length > 40 || page2Name.length > 40) {\n    return fail(\"rename\", \"Page names must be 40 characters or fewer.\", 400, true);\n  }\n  return [{ json: { ok: true, authorized: true, action: \"rename\", page1Name: page1Name, page2Name: page2Name, statusCode: 200, response: { ok: true, page1Name: page1Name, page2Name: page2Name } } }];\n}\nif (action === \"connect\") {\n  const facebookPageId2 = String(body.facebookPageId2 || \"\").trim();\n  if (facebookPageId2 && !/^\\d{5,20}$/.test(facebookPageId2)) {\n    return fail(\"connect\", \"Page 2 Facebook ID must be the numeric Page ID.\", 400, true);\n  }\n  const page2Connected = Boolean(facebookPageId2) && String(settings.facebookPosting || \"\") === \"on\";\n  return [{ json: { ok: true, authorized: true, action: \"connect\", facebookPageId2: facebookPageId2, statusCode: 200, response: { ok: true, page2Connected: page2Connected } } }];\n}\nif (action === \"bulk\") {\n  const storyIds = pending.filter((story) => pageOf(story) === \"page1\" && String(story.lane || \"\") === \"opinion\" && yangonDay(story.createdAt) && yangonDay(story.createdAt) < today).map((story) => story.id);\n  return [{ json: { ok: true, authorized: true, action: \"bulk\", storyIds: storyIds, rejected: storyIds.length, statusCode: 200, response: { ok: true, rejected: storyIds.length } } }];\n}\nconst story = pending.find((row) => String(row.id) === String(body.id || \"\"));\nif (!story) {\n  return fail(action, \"Story not found.\", 404, true);\n}\nif (action === \"edit\") {\n  const headline = String(body.headline_my || \"\").trim();\n  const text = String(body.body_my || \"\").trim();\n  const facebook = String(body.facebook_my || \"\").trim() || [headline, text, story.source, story.url].filter(Boolean).join(\"\\n\\n\");\n  if (!headline || !text) {\n    return fail(\"edit\", \"Headline and body are required.\", 400, true);\n  }\n  const blocked = isMyanmarNews([story.source, story.title, story.snippet, story.url, story.language]) || mentionsMyanmar([headline, text, facebook]);\n  if (blocked) {\n    return [{ json: { ok: true, authorized: true, action: \"edit\", storyId: story.id, headline_my: headline, body_my: text, facebook_my: facebook, blocked: true, statusCode: 200, response: { ok: true, blocked: true } } }];\n  }\n  return [{ json: { ok: true, authorized: true, action: \"edit\", storyId: story.id, headline_my: headline, body_my: text, facebook_my: facebook, blocked: false, statusCode: 200, response: { ok: true } } }];\n}\nif (action === \"reject\") {\n  return [{ json: { ok: true, authorized: true, action: \"reject\", storyId: story.id, statusCode: 200, response: { ok: true } } }];\n}\nif (action === \"publish\") {\n  const page = pageOf(story);\n  const pageId = page === \"page2\" ? String(settings.facebookPageId2 || \"\").trim() : String(settings.facebookPageId || \"\").trim();\n  const posting = String(settings.facebookPosting || \"\").trim();\n  const headline = String(story.headline_my || \"\").trim();\n  const image = String(story.image_url || \"\").trim();\n  const caption = String(story.facebook_my || \"\").trim() || [story.headline_my, story.body_my, story.source, story.url].filter(Boolean).join(\"\\n\\n\");\n  const blocked = isMyanmarNews([story.source, story.title, story.snippet, story.url, story.language]) || mentionsMyanmar([story.headline_my, story.body_my, story.facebook_my]);\n  if (blocked) {\n    return fail(\"publish\", \"Myanmar news is not covered.\", 400, true);\n  }\n  if (story.status !== \"pending_review\") {\n    return fail(\"publish\", \"This draft is not waiting for review.\", 400, true);\n  }\n  if (!headline) {\n    return fail(\"publish\", \"This draft has no headline.\", 400, true);\n  }\n  if (posting !== \"on\" || !pageId) {\n    return fail(\"publish\", (page === \"page2\" ? desk.page2Name : desk.page1Name) + \" is not connected yet.\", 400, true);\n  }\n  return [{ json: { ok: true, authorized: true, action: \"publish\", storyId: story.id, pageId: pageId, caption: caption, image: image, link: String(story.url || \"\"), hasImage: image.indexOf(\"http\") === 0, statusCode: 200 } }];\n}\nreturn fail(action, \"Unknown action.\", 400, true);\n"
    }
  }
});
const isAuthorized = ifElse({
  version: 2.4,
  config: {
    name: 'Is Authorized',
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 },
        conditions: [{ leftValue: expr('{{ $json.authorized }}'), rightValue: true, operator: { type: 'boolean', operation: 'equals' } }],
        combinator: 'and'
      }
    }
  }
});
const isOk = ifElse({
  version: 2.4,
  config: {
    name: 'Is Ok',
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 },
        conditions: [{ leftValue: expr('{{ $json.ok }}'), rightValue: true, operator: { type: 'boolean', operation: 'equals' } }],
        combinator: 'and'
      }
    }
  }
});
const routeAction = switchCase({
  version: 3.5,
  config: {
    name: 'Route Action',
    parameters: {
      mode: 'rules',
      rules: {
        values: [
          { outputKey: 'login', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' }, conditions: [{ leftValue: expr('{{ $json.action }}'), rightValue: 'login', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } },
          { outputKey: 'desk', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' }, conditions: [{ leftValue: expr('{{ $json.action }}'), rightValue: 'desk', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } },
          { outputKey: 'edit', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' }, conditions: [{ leftValue: expr('{{ $json.action }}'), rightValue: 'edit', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } },
          { outputKey: 'reject', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' }, conditions: [{ leftValue: expr('{{ $json.action }}'), rightValue: 'reject', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } },
          { outputKey: 'publish', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' }, conditions: [{ leftValue: expr('{{ $json.action }}'), rightValue: 'publish', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } },
          { outputKey: 'mode', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' }, conditions: [{ leftValue: expr('{{ $json.action }}'), rightValue: 'mode', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } },
          { outputKey: 'think', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' }, conditions: [{ leftValue: expr('{{ $json.action }}'), rightValue: 'think', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } },
          { outputKey: 'rename', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' }, conditions: [{ leftValue: expr('{{ $json.action }}'), rightValue: 'rename', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } },
          { outputKey: 'bulk', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' }, conditions: [{ leftValue: expr('{{ $json.action }}'), rightValue: 'bulk', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } },
          { outputKey: 'connect', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' }, conditions: [{ leftValue: expr('{{ $json.action }}'), rightValue: 'connect', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } }
        ]
      },
      options: { fallbackOutput: 'extra' }
    }
  }
});
const saveEdit = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Save Edit',
    parameters: {
      resource: 'row',
      operation: 'update',
      dataTableId: { __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'id', condition: 'eq', keyValue: expr('{{ $json.storyId }}') }] },
      columns: { mappingMode: 'defineBelow', value: { headline_my: expr('{{ $json.headline_my }}'), body_my: expr('{{ $json.body_my }}'), facebook_my: expr('{{ $json.facebook_my }}'), status: expr('{{ $json.blocked ? "rejected" : "pending_review" }}'), error: expr('{{ $json.blocked ? "Myanmar news is not covered." : "" }}') } }
    }
  }
});
const saveReject = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Save Reject',
    parameters: {
      resource: 'row',
      operation: 'update',
      dataTableId: { __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'id', condition: 'eq', keyValue: expr('{{ $json.storyId }}') }] },
      columns: { mappingMode: 'defineBelow', value: { status: 'rejected', error: '' } }
    }
  }
});
const saveMode = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Save Mode',
    parameters: {
      resource: 'row',
      operation: 'update',
      dataTableId: { __rl: true, mode: 'id', value: 'fLbmJKQfU03ddb8Y', cachedResultName: 'News Desk Config' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'config_key', condition: 'eq', keyValue: 'publishMode' }] },
      columns: { mappingMode: 'defineBelow', value: { config_value: expr('{{ $json.mode }}') } }
    }
  }
});
const savePage1Name = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Save Page 1 Name',
    parameters: {
      resource: 'row',
      operation: 'update',
      dataTableId: { __rl: true, mode: 'id', value: 'fLbmJKQfU03ddb8Y', cachedResultName: 'News Desk Config' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'config_key', condition: 'eq', keyValue: 'page1Name' }] },
      columns: { mappingMode: 'defineBelow', value: { config_value: expr('{{ $("Gate").first().json.page1Name }}') } }
    }
  }
});
const savePage2Name = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Save Page 2 Name',
    parameters: {
      resource: 'row',
      operation: 'update',
      dataTableId: { __rl: true, mode: 'id', value: 'fLbmJKQfU03ddb8Y', cachedResultName: 'News Desk Config' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'config_key', condition: 'eq', keyValue: 'page2Name' }] },
      columns: { mappingMode: 'defineBelow', value: { config_value: expr('{{ $("Gate").first().json.page2Name }}') } }
    }
  }
});
const savePage2Id = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Save Page 2 Id',
    parameters: {
      resource: 'row',
      operation: 'update',
      dataTableId: { __rl: true, mode: 'id', value: 'fLbmJKQfU03ddb8Y', cachedResultName: 'News Desk Config' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'config_key', condition: 'eq', keyValue: 'facebookPageId2' }] },
      columns: { mappingMode: 'defineBelow', value: { config_value: expr('{{ $("Gate").first().json.facebookPageId2 }}') } }
    }
  }
});
const prepareBulk = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Prepare Bulk',
    parameters: {
      mode: 'runOnceForAllItems',
      jsCode: "const ids = ($(\"Gate\").first().json.storyIds || []).map(String).filter(Boolean);\nif (!ids.length) return [{ json: { skip: true, storyId: 0 } }];\nreturn ids.map((id) => ({ json: { skip: false, storyId: Number(id) } }));\n"
    }
  }
});
const hasBulk = ifElse({
  version: 2.4,
  config: {
    name: 'Has Bulk',
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 },
        conditions: [{ leftValue: expr('{{ $json.skip }}'), rightValue: true, operator: { type: 'boolean', operation: 'equals' } }],
        combinator: 'and'
      }
    }
  }
});
const saveBulkReject = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Save Bulk Reject',
    parameters: {
      resource: 'row',
      operation: 'update',
      dataTableId: { __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'id', condition: 'eq', keyValue: expr('{{ $json.storyId }}') }] },
      columns: { mappingMode: 'defineBelow', value: { status: 'rejected', error: '' } }
    }
  }
});
const runThink = node({
  type: 'n8n-nodes-base.executeWorkflow',
  version: 1.4,
  config: {
    name: 'Run Think Tank',
    parameters: {
      source: 'database',
      workflowId: { __rl: true, mode: 'id', value: 'Fle8PVC5Q3i7X9Jh', cachedResultName: 'News Desk - Think Tank' },
      mode: 'once',
      options: { waitForSubWorkflow: false }
    },
    onError: 'continueRegularOutput'
  }
});
const hasPhoto = ifElse({
  version: 2.4,
  config: {
    name: 'Has Photo',
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 },
        conditions: [{ leftValue: expr('{{ $json.hasImage }}'), rightValue: true, operator: { type: 'boolean', operation: 'equals' } }],
        combinator: 'and'
      }
    }
  }
});
const postPhoto = node({
  type: 'n8n-nodes-base.facebookGraphApi',
  version: 1.1,
  config: {
    name: 'Post Photo',
    parameters: {
      httpRequestMethod: 'POST',
      graphApiVersion: 'v23.0',
      node: expr('{{ $json.pageId }}'),
      edge: 'photos',
      options: { queryParameters: { parameter: [{ name: 'caption', value: expr('{{ $json.caption }}') }, { name: 'url', value: expr('{{ $json.image }}') }] } }
    },
    credentials: { facebookGraphApi: { id: 'ns2ZyAKiP1okK2IQ', name: 'Facebook Graph account' } },
    onError: 'continueRegularOutput'
  }
});
const postText = node({
  type: 'n8n-nodes-base.facebookGraphApi',
  version: 1.1,
  config: {
    name: 'Post Text',
    parameters: {
      httpRequestMethod: 'POST',
      graphApiVersion: 'v23.0',
      node: expr('{{ $json.pageId }}'),
      edge: 'feed',
      options: { queryParameters: { parameter: [{ name: 'message', value: expr('{{ $json.caption }}') }, { name: 'link', value: expr('{{ $json.link }}') }] } }
    },
    credentials: { facebookGraphApi: { id: 'ns2ZyAKiP1okK2IQ', name: 'Facebook Graph account' } },
    onError: 'continueRegularOutput'
  }
});
const publishResult = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Publish Result',
    parameters: {
      mode: 'runOnceForAllItems',
      jsCode: "\nconst item = $input.first() || {};\nconst body = item.json || {};\nfunction readNodeError(name) {\n  try {\n    const err = $(name).item && $(name).item.error;\n    return err && typeof err === \"object\" ? err : null;\n  } catch (e) {\n    return null;\n  }\n}\nconst nodeError = (item.error && typeof item.error === \"object\" ? item.error : null) || readNodeError(\"Post Photo\") || readNodeError(\"Post Text\") || {};\nconst nested = body.error && typeof body.error === \"object\" ? body.error : null;\nconst id = String(body.id || body.post_id || \"\");\nconst failed = Boolean(body.error) || Boolean(nodeError.message) || Boolean(nodeError.description) || !id;\nconst message = String(nodeError.description || nodeError.message || (nested && (nested.message || nested.description)) || (typeof body.error === \"string\" ? body.error : \"\") || (failed ? \"Facebook did not accept the post.\" : \"\"));\nconst prepared = $(\"Gate\").first().json || {};\nreturn [{ json: { ok: !failed, postId: id, error: message, storyId: prepared.storyId, statusCode: failed ? 502 : 200, response: failed ? { ok: false, error: message } : { ok: true, postId: id } } }];\n"
    }
  }
});
const posted = ifElse({
  version: 2.4,
  config: {
    name: 'Posted',
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 },
        conditions: [{ leftValue: expr('{{ $json.ok }}'), rightValue: true, operator: { type: 'boolean', operation: 'equals' } }],
        combinator: 'and'
      }
    }
  }
});
const savePublished = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Save Published',
    parameters: {
      resource: 'row',
      operation: 'update',
      dataTableId: { __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'id', condition: 'eq', keyValue: expr('{{ $json.storyId }}') }] },
      columns: { mappingMode: 'defineBelow', value: { status: 'published', error: '' } }
    }
  }
});
const savePublishError = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Save Publish Error',
    parameters: {
      resource: 'row',
      operation: 'update',
      dataTableId: { __rl: true, mode: 'id', value: 'tPHK8Jr02zZtNxZZ', cachedResultName: 'News Desk Stories' },
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'id', condition: 'eq', keyValue: expr('{{ $("Publish Result").first().json.storyId }}') }] },
      columns: { mappingMode: 'defineBelow', value: { error: expr('{{ $("Publish Result").first().json.error }}') } }
    }
  }
});
const respondOk = node({
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {
    name: 'Respond Ok',
    parameters: {
      respondWith: 'json',
      responseBody: expr('{{ $("Gate").first().json.response }}'),
      options: { responseCode: 200 }
    }
  }
});
const respondAfterWrite = node({
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {
    name: 'Respond After Write',
    parameters: {
      respondWith: 'json',
      responseBody: expr('{{ $("Gate").first().json.response }}'),
      options: { responseCode: 200 }
    }
  }
});
const respondPublish = node({
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {
    name: 'Respond Publish',
    parameters: {
      respondWith: 'json',
      responseBody: expr('{{ $("Publish Result").first().json.response }}'),
      options: { responseCode: expr('{{ $("Publish Result").first().json.statusCode }}') }
    }
  }
});
const respondError = node({
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {
    name: 'Respond Error',
    parameters: {
      respondWith: 'json',
      responseBody: expr('{{ $json.response || { ok: false, error: $json.error || "Request failed." } }}'),
      options: { responseCode: expr('{{ $json.statusCode || 400 }}') }
    }
  }
});

export default workflow('news-desk-admin', 'News Desk - Admin', {
  settings: { timezone: 'Asia/Yangon', executionOrder: 'v1', executionTimeout: 900 }
})
  .add(pageWebhook)
  .to(buildPage)
  .to(respondHtml)
  .add(apiWebhook)
  .to(readConfig)
  .to(readStories)
  .to(readPublished)
  .to(readRejected)
  .to(readPage2)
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
        .onCase(7, savePage1Name.to(savePage2Name.to(respondAfterWrite)))
        .onCase(8, prepareBulk.to(hasBulk.onTrue(respondAfterWrite).onFalse(saveBulkReject.to(respondAfterWrite))))
        .onCase(9, savePage2Id.to(respondAfterWrite))
        .onCase(10, respondError)
      )
    )
  )
  .add(publishResult)
  .to(posted.onTrue(savePublished.to(respondPublish)).onFalse(savePublishError.to(respondPublish)))
  .group('Serve the desk', [buildPage, respondHtml], { description: 'Returns the News Desk page.' })
  .group('Publish to Facebook', [hasPhoto, postPhoto, postText, publishResult, posted, savePublished, savePublishError, respondPublish], { description: 'Posts the selected draft to Page 1 or Page 2 and records the result.' });
