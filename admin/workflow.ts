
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
      jsCode: "return [{ json: { html: \"<!DOCTYPE html>\\n<html lang=\\\"en\\\">\\n<head>\\n  <meta charset=\\\"UTF-8\\\">\\n  <meta name=\\\"viewport\\\" content=\\\"width=device-width, initial-scale=1.0\\\">\\n  <title>News Desk</title>\\n  <link rel=\\\"preconnect\\\" href=\\\"https://fonts.googleapis.com\\\">\\n  <link rel=\\\"preconnect\\\" href=\\\"https://fonts.gstatic.com\\\" crossorigin>\\n  <link href=\\\"https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,650&family=Outfit:wght@400;500;600&family=Noto+Sans+Myanmar:wght@400;600&display=swap\\\" rel=\\\"stylesheet\\\">\\n  <style>\\n    :root {\\n      --bg: #f3efe6;\\n      --paper: #fffdf8;\\n      --ink: #1b1814;\\n      --muted: #6d655b;\\n      --line: #e6ddd0;\\n      --accent: #0f6e56;\\n      --accent-soft: #e7f4ef;\\n      --warn: #9a3412;\\n      --danger: #9f1239;\\n      --shadow: 0 20px 50px rgba(48, 38, 24, 0.08);\\n    }\\n    * { box-sizing: border-box; }\\n    html, body { margin: 0; min-height: 100%; }\\n    body {\\n      font-family: Outfit, \\\"Noto Sans Myanmar\\\", sans-serif;\\n      background:\\n        radial-gradient(circle at top left, rgba(15, 110, 86, 0.1), transparent 30%),\\n        radial-gradient(circle at 90% 10%, rgba(154, 52, 18, 0.06), transparent 24%),\\n        var(--bg);\\n      color: var(--ink);\\n    }\\n    button, input, textarea { font: inherit; }\\n    .login-wrap {\\n      min-height: 100vh;\\n      display: grid;\\n      place-items: center;\\n      padding: 24px;\\n    }\\n    .login-card, .panel, .story, .editor {\\n      background: var(--paper);\\n      border: 1px solid var(--line);\\n      box-shadow: var(--shadow);\\n    }\\n    .login-card {\\n      width: min(440px, 100%);\\n      padding: 40px 34px;\\n      border-radius: 28px;\\n    }\\n    .eyebrow {\\n      letter-spacing: 0.16em;\\n      text-transform: uppercase;\\n      font-size: 12px;\\n      color: var(--accent);\\n      font-weight: 600;\\n    }\\n    h1, h2, h3 { font-family: Fraunces, serif; margin: 0; }\\n    h1 { font-size: 44px; line-height: 1; margin-top: 10px; }\\n    .lede { color: var(--muted); margin: 12px 0 28px; line-height: 1.5; }\\n    label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 8px; }\\n    input, textarea {\\n      width: 100%;\\n      border: 1px solid var(--line);\\n      background: #fff;\\n      border-radius: 14px;\\n      padding: 12px 14px;\\n      color: var(--ink);\\n    }\\n    textarea { min-height: 150px; resize: vertical; line-height: 1.55; }\\n    .btn {\\n      border: 0;\\n      border-radius: 999px;\\n      padding: 11px 16px;\\n      cursor: pointer;\\n      font-weight: 600;\\n    }\\n    .btn:disabled { opacity: 0.55; cursor: wait; }\\n    .btn-primary { background: var(--ink); color: white; }\\n    .btn-accent { background: var(--accent); color: white; }\\n    .btn-ghost { background: transparent; color: var(--ink); border: 1px solid var(--line); }\\n    .btn-danger { background: #fff1f2; color: var(--danger); }\\n    .error { color: var(--danger); min-height: 20px; margin-top: 12px; font-size: 14px; }\\n    .app { display: none; min-height: 100vh; }\\n    .app.show { display: grid; grid-template-columns: 250px 1fr; }\\n    .side {\\n      padding: 28px 20px;\\n      border-right: 1px solid var(--line);\\n      background: rgba(255,253,248,0.78);\\n    }\\n    .brand { margin-bottom: 28px; }\\n    .brand h2 { font-size: 30px; }\\n    .nav-btn {\\n      width: 100%;\\n      text-align: left;\\n      background: transparent;\\n      border: 0;\\n      border-radius: 16px;\\n      padding: 14px;\\n      margin-bottom: 8px;\\n      cursor: pointer;\\n    }\\n    .nav-btn.active { background: var(--accent-soft); }\\n    .nav-btn strong { display: block; }\\n    .nav-btn span { color: var(--muted); font-size: 13px; }\\n    .main { padding: 24px; }\\n    .topbar {\\n      display: flex;\\n      justify-content: space-between;\\n      gap: 16px;\\n      align-items: center;\\n      margin-bottom: 20px;\\n    }\\n    .pills { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }\\n    .pill {\\n      border-radius: 999px;\\n      padding: 8px 12px;\\n      background: white;\\n      border: 1px solid var(--line);\\n      font-size: 13px;\\n    }\\n    .layout {\\n      display: grid;\\n      grid-template-columns: minmax(280px, 380px) 1fr;\\n      gap: 18px;\\n      min-height: calc(100vh - 120px);\\n    }\\n    .panel, .editor { border-radius: 24px; padding: 16px; }\\n    .story {\\n      width: 100%;\\n      text-align: left;\\n      border-radius: 18px;\\n      padding: 14px;\\n      margin-bottom: 10px;\\n      cursor: pointer;\\n      box-shadow: none;\\n    }\\n    .story.active { border-color: var(--accent); background: var(--accent-soft); }\\n    .story h3 { font-size: 18px; margin-bottom: 6px; line-height: 1.35; }\\n    .meta { color: var(--muted); font-size: 13px; }\\n    .my { font-family: \\\"Noto Sans Myanmar\\\", Outfit, sans-serif; }\\n    .editor-head { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 16px; }\\n    .fields { display: grid; gap: 14px; }\\n    .actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; }\\n    .empty { color: var(--muted); padding: 28px 8px; line-height: 1.5; }\\n    .status-note { margin-top: 12px; color: var(--muted); font-size: 14px; }\\n    .status-note a { color: var(--accent); }\\n    .photo {\\n      width: 100%;\\n      max-height: 220px;\\n      object-fit: cover;\\n      border-radius: 16px;\\n      margin-bottom: 14px;\\n      background: #efe8dc;\\n    }\\n    .busy { color: var(--muted); font-size: 13px; }\\n    @media (max-width: 900px) {\\n      .app.show, .layout { grid-template-columns: 1fr; }\\n      .side { border-right: 0; border-bottom: 1px solid var(--line); }\\n      .topbar { align-items: flex-start; flex-direction: column; }\\n    }\\n  </style>\\n</head>\\n<body>\\n  <div class=\\\"login-wrap\\\" id=\\\"loginView\\\">\\n    <form class=\\\"login-card\\\" id=\\\"loginForm\\\">\\n      <div class=\\\"eyebrow\\\">Private desk</div>\\n      <h1>News Desk</h1>\\n      <p class=\\\"lede\\\">Review, edit, and publish Page 1 and Page 2 from one quiet desk.</p>\\n      <label for=\\\"password\\\">Admin password</label>\\n      <input id=\\\"password\\\" type=\\\"password\\\" autocomplete=\\\"current-password\\\" required>\\n      <div style=\\\"margin-top:18px\\\">\\n        <button class=\\\"btn btn-primary\\\" type=\\\"submit\\\" id=\\\"loginBtn\\\">Open desk</button>\\n      </div>\\n      <div class=\\\"error\\\" id=\\\"loginError\\\"></div>\\n    </form>\\n  </div>\\n\\n  <div class=\\\"app\\\" id=\\\"appView\\\">\\n    <aside class=\\\"side\\\">\\n      <div class=\\\"brand\\\">\\n        <div class=\\\"eyebrow\\\">Admin</div>\\n        <h2>News Desk</h2>\\n      </div>\\n      <button class=\\\"nav-btn active\\\" data-page=\\\"page1\\\">\\n        <strong>Page 1</strong>\\n        <span id=\\\"page1Count\\\">General news</span>\\n      </button>\\n      <button class=\\\"nav-btn\\\" data-page=\\\"page2\\\">\\n        <strong>Page 2</strong>\\n        <span id=\\\"page2Count\\\">Tech, economy, books, health</span>\\n      </button>\\n    </aside>\\n    <main class=\\\"main\\\">\\n      <div class=\\\"topbar\\\">\\n        <div>\\n          <div class=\\\"eyebrow\\\" id=\\\"pageEyebrow\\\">Page 1</div>\\n          <h2 id=\\\"pageTitle\\\">Waiting drafts</h2>\\n        </div>\\n        <div class=\\\"pills\\\">\\n          <div class=\\\"pill\\\" id=\\\"modePill\\\">Check mode</div>\\n          <div class=\\\"pill\\\" id=\\\"connectPill\\\">Page ready</div>\\n          <button class=\\\"btn btn-ghost\\\" id=\\\"modeBtn\\\">Switch mode</button>\\n          <button class=\\\"btn btn-ghost\\\" id=\\\"thinkBtn\\\">Run think tank</button>\\n          <button class=\\\"btn btn-ghost\\\" id=\\\"logoutBtn\\\">Log out</button>\\n        </div>\\n      </div>\\n      <div class=\\\"layout\\\">\\n        <section class=\\\"panel\\\" id=\\\"queue\\\"></section>\\n        <section class=\\\"editor\\\" id=\\\"editor\\\">\\n          <div class=\\\"empty\\\">Choose a draft to edit, reject, or publish.</div>\\n        </section>\\n      </div>\\n    </main>\\n  </div>\\n\\n  <script>\\n    const API = location.pathname.replace(/\\\\/$/, \\\"\\\") + \\\"/api\\\";\\n    function readStoredPassword() {\\n      try { return sessionStorage.getItem(\\\"deskPassword\\\") || \\\"\\\"; } catch (error) { return \\\"\\\"; }\\n    }\\n    function storePassword(value) {\\n      try { sessionStorage.setItem(\\\"deskPassword\\\", value); } catch (error) {}\\n    }\\n    function clearStoredPassword() {\\n      try { sessionStorage.removeItem(\\\"deskPassword\\\"); } catch (error) {}\\n    }\\n    const state = { password: readStoredPassword(), page: \\\"page1\\\", stories: [], selected: null, desk: null, busy: false };\\n\\n    const loginView = document.getElementById(\\\"loginView\\\");\\n    const appView = document.getElementById(\\\"appView\\\");\\n    const loginError = document.getElementById(\\\"loginError\\\");\\n\\n    async function api(action, extra) {\\n      const res = await fetch(API, {\\n        method: \\\"POST\\\",\\n        headers: { \\\"Content-Type\\\": \\\"application/json\\\" },\\n        body: JSON.stringify(Object.assign({ action: action, password: state.password }, extra || {}))\\n      });\\n      let data = {};\\n      try { data = await res.json(); } catch (error) { throw new Error(\\\"The desk did not return a readable reply.\\\"); }\\n      if (!res.ok || data.ok === false) throw new Error(data.error || \\\"Request failed\\\");\\n      return data;\\n    }\\n\\n    function showApp() {\\n      loginView.style.display = \\\"none\\\";\\n      appView.classList.add(\\\"show\\\");\\n    }\\n\\n    function pageStories() {\\n      return state.stories.filter(function (story) {\\n        const page = story.page === \\\"page2\\\" ? \\\"page2\\\" : \\\"page1\\\";\\n        return page === state.page && story.status === \\\"pending_review\\\";\\n      });\\n    }\\n\\n    function pageConnected() {\\n      const desk = state.desk || {};\\n      return state.page === \\\"page2\\\" ? Boolean(desk.page2Connected) : Boolean(desk.page1Connected);\\n    }\\n\\n    function renderQueue() {\\n      const queue = document.getElementById(\\\"queue\\\");\\n      const items = pageStories();\\n      if (!items.length) {\\n        queue.innerHTML = '<div class=\\\"empty\\\">No drafts waiting on this page.</div>';\\n        return;\\n      }\\n      queue.innerHTML = items.map(function (story) {\\n        const active = state.selected && state.selected.id === story.id ? \\\" active\\\" : \\\"\\\";\\n        return '<button class=\\\"story' + active + '\\\" data-id=\\\"' + story.id + '\\\"><div class=\\\"meta\\\">' +\\n          escapeHtml(story.lane || \\\"news\\\") + \\\" \\u00b7 \\\" + escapeHtml(story.source || \\\"\\\") + '</div><h3 class=\\\"my\\\">' +\\n          escapeHtml(story.headline_my || story.title || \\\"Untitled\\\") + \\\"</h3></button>\\\";\\n      }).join(\\\"\\\");\\n    }\\n\\n    function renderEditor() {\\n      const editor = document.getElementById(\\\"editor\\\");\\n      const story = state.selected;\\n      if (!story) {\\n        editor.innerHTML = '<div class=\\\"empty\\\">Choose a draft to edit, reject, or publish.</div>';\\n        return;\\n      }\\n      const photo = story.image_url && String(story.image_url).indexOf(\\\"http\\\") === 0\\n        ? '<img class=\\\"photo\\\" src=\\\"' + escapeAttr(story.image_url) + '\\\" alt=\\\"\\\">'\\n        : \\\"\\\";\\n      const sourceLink = story.url\\n        ? '<a href=\\\"' + escapeAttr(story.url) + '\\\" target=\\\"_blank\\\" rel=\\\"noreferrer\\\">Open source</a>'\\n        : \\\"\\\";\\n      const publishDisabled = pageConnected() ? \\\"\\\" : \\\" disabled\\\";\\n      editor.innerHTML =\\n        photo +\\n        '<div class=\\\"editor-head\\\"><div><div class=\\\"eyebrow\\\">' + (story.page === \\\"page2\\\" ? \\\"Page 2\\\" : \\\"Page 1\\\") +\\n        \\\" \\u00b7 \\\" + escapeHtml(story.lane || \\\"news\\\") + '</div><h2 class=\\\"my\\\">' + escapeHtml(story.headline_my || \\\"\\\") +\\n        '</h2></div><div class=\\\"meta\\\">' + escapeHtml(story.source || \\\"\\\") + \\\"</div></div>\\\" +\\n        '<div class=\\\"fields\\\">' +\\n        '<div><label>Headline</label><input id=\\\"headline\\\" class=\\\"my\\\" value=\\\"' + escapeAttr(story.headline_my || \\\"\\\") + '\\\"></div>' +\\n        '<div><label>Body</label><textarea id=\\\"body\\\" class=\\\"my\\\">' + escapeHtml(story.body_my || \\\"\\\") + \\\"</textarea></div>\\\" +\\n        '<div><label>Facebook caption</label><textarea id=\\\"facebook\\\">' + escapeHtml(story.facebook_my || \\\"\\\") + \\\"</textarea></div>\\\" +\\n        \\\"</div>\\\" +\\n        '<div class=\\\"actions\\\">' +\\n        '<button class=\\\"btn btn-ghost\\\" id=\\\"saveBtn\\\">Save edit</button>' +\\n        '<button class=\\\"btn btn-accent\\\" id=\\\"publishBtn\\\"' + publishDisabled + \\\">Publish</button>\\\" +\\n        '<button class=\\\"btn btn-danger\\\" id=\\\"rejectBtn\\\">Reject</button>' +\\n        \\\"</div>\\\" +\\n        '<div class=\\\"status-note\\\" id=\\\"editorNote\\\">' + escapeHtml(story.error || \\\"\\\") + (story.error && sourceLink ? \\\" \\u00b7 \\\" : \\\"\\\") + sourceLink + \\\"</div>\\\";\\n    }\\n\\n    function renderDesk() {\\n      const desk = state.desk || {};\\n      document.getElementById(\\\"page1Count\\\").textContent = (desk.page1Waiting || 0) + \\\" waiting\\\";\\n      document.getElementById(\\\"page2Count\\\").textContent = (desk.page2Waiting || 0) + \\\" waiting\\\";\\n      document.getElementById(\\\"pageEyebrow\\\").textContent = state.page === \\\"page2\\\" ? \\\"Page 2\\\" : \\\"Page 1\\\";\\n      document.getElementById(\\\"pageTitle\\\").textContent = state.page === \\\"page2\\\" ? \\\"Tech, economy, books, health, parenting\\\" : \\\"General news\\\";\\n      document.getElementById(\\\"modePill\\\").textContent = desk.publishMode === \\\"auto\\\" ? \\\"Auto mode\\\" : \\\"Check mode\\\";\\n      document.getElementById(\\\"connectPill\\\").textContent = pageConnected() ? \\\"Facebook connected\\\" : \\\"Facebook not connected\\\";\\n      document.querySelectorAll(\\\".nav-btn\\\").forEach(function (btn) {\\n        btn.classList.toggle(\\\"active\\\", btn.dataset.page === state.page);\\n      });\\n      renderQueue();\\n      renderEditor();\\n    }\\n\\n    async function refresh() {\\n      const data = await api(\\\"desk\\\");\\n      state.desk = data.desk;\\n      state.stories = data.stories || [];\\n      if (state.selected) {\\n        state.selected = state.stories.find(function (story) { return story.id === state.selected.id; }) || null;\\n      }\\n      renderDesk();\\n    }\\n\\n    function escapeHtml(value) {\\n      return String(value || \\\"\\\").replace(/&/g, \\\"&amp;\\\").replace(/</g, \\\"&lt;\\\").replace(/>/g, \\\"&gt;\\\");\\n    }\\n    function escapeAttr(value) {\\n      return escapeHtml(value).replace(/\\\"/g, \\\"&quot;\\\");\\n    }\\n\\n    document.getElementById(\\\"loginForm\\\").addEventListener(\\\"submit\\\", async function (event) {\\n      event.preventDefault();\\n      loginError.textContent = \\\"\\\";\\n      const loginBtn = document.getElementById(\\\"loginBtn\\\");\\n      loginBtn.disabled = true;\\n      state.password = document.getElementById(\\\"password\\\").value;\\n      try {\\n        await api(\\\"login\\\");\\n        storePassword(state.password);\\n        showApp();\\n        await refresh();\\n      } catch (error) {\\n        loginError.textContent = error.message;\\n      }\\n      loginBtn.disabled = false;\\n    });\\n\\n    document.querySelectorAll(\\\".nav-btn\\\").forEach(function (btn) {\\n      btn.addEventListener(\\\"click\\\", function () {\\n        state.page = btn.dataset.page;\\n        state.selected = null;\\n        renderDesk();\\n      });\\n    });\\n\\n    document.getElementById(\\\"queue\\\").addEventListener(\\\"click\\\", function (event) {\\n      const btn = event.target.closest(\\\"[data-id]\\\");\\n      if (!btn) return;\\n      state.selected = state.stories.find(function (story) { return String(story.id) === btn.dataset.id; }) || null;\\n      renderDesk();\\n    });\\n\\n    document.getElementById(\\\"editor\\\").addEventListener(\\\"click\\\", async function (event) {\\n      const story = state.selected;\\n      if (!story || state.busy) return;\\n      const note = document.getElementById(\\\"editorNote\\\");\\n      try {\\n        if (event.target.id === \\\"saveBtn\\\") {\\n          state.busy = true;\\n          await api(\\\"edit\\\", {\\n            id: story.id,\\n            headline_my: document.getElementById(\\\"headline\\\").value,\\n            body_my: document.getElementById(\\\"body\\\").value,\\n            facebook_my: document.getElementById(\\\"facebook\\\").value\\n          });\\n          await refresh();\\n        }\\n        if (event.target.id === \\\"rejectBtn\\\") {\\n          if (!confirm(\\\"Reject this draft?\\\")) return;\\n          state.busy = true;\\n          await api(\\\"reject\\\", { id: story.id });\\n          state.selected = null;\\n          await refresh();\\n        }\\n        if (event.target.id === \\\"publishBtn\\\") {\\n          if (!pageConnected()) throw new Error((state.page === \\\"page2\\\" ? \\\"Page 2\\\" : \\\"Page 1\\\") + \\\" is not connected yet.\\\");\\n          if (!confirm(\\\"Publish this draft to \\\" + (state.page === \\\"page2\\\" ? \\\"Page 2\\\" : \\\"Page 1\\\") + \\\"?\\\")) return;\\n          state.busy = true;\\n          await api(\\\"edit\\\", {\\n            id: story.id,\\n            headline_my: document.getElementById(\\\"headline\\\").value,\\n            body_my: document.getElementById(\\\"body\\\").value,\\n            facebook_my: document.getElementById(\\\"facebook\\\").value\\n          });\\n          await api(\\\"publish\\\", { id: story.id });\\n          state.selected = null;\\n          await refresh();\\n        }\\n      } catch (error) {\\n        if (note) note.textContent = error.message;\\n      }\\n      state.busy = false;\\n    });\\n\\n    document.getElementById(\\\"modeBtn\\\").addEventListener(\\\"click\\\", async function () {\\n      const next = state.desk && state.desk.publishMode === \\\"auto\\\" ? \\\"check\\\" : \\\"auto\\\";\\n      this.disabled = true;\\n      try {\\n        await api(\\\"mode\\\", { mode: next });\\n        await refresh();\\n      } catch (error) {\\n        alert(error.message);\\n      }\\n      this.disabled = false;\\n    });\\n\\n    document.getElementById(\\\"thinkBtn\\\").addEventListener(\\\"click\\\", async function () {\\n      this.disabled = true;\\n      this.textContent = \\\"Running...\\\";\\n      try {\\n        await api(\\\"think\\\");\\n        await refresh();\\n      } catch (error) {\\n        alert(error.message);\\n      }\\n      this.disabled = false;\\n      this.textContent = \\\"Run think tank\\\";\\n    });\\n\\n    document.getElementById(\\\"logoutBtn\\\").addEventListener(\\\"click\\\", function () {\\n      clearStoredPassword();\\n      location.reload();\\n    });\\n\\n    if (state.password) {\\n      api(\\\"login\\\").then(function () {\\n        showApp();\\n        return refresh();\\n      }).catch(function () {\\n        clearStoredPassword();\\n      });\\n    }\\n  </script>\\n</body>\\n</html>\\n\" } }];"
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
      jsCode: "\nfunction settingsFrom(rows) {\n  const settings = {};\n  for (const row of rows) settings[row.json.config_key] = row.json.config_value;\n  return settings;\n}\nfunction pageOf(story) {\n  return String(story.page || \"\") === \"page2\" ? \"page2\" : \"page1\";\n}\nfunction publicStory(story) {\n  return {\n    id: story.id,\n    status: story.status || \"\",\n    page: pageOf(story),\n    lane: story.lane || \"\",\n    source: story.source || \"\",\n    title: story.title || \"\",\n    url: story.url || \"\",\n    headline_my: story.headline_my || \"\",\n    body_my: story.body_my || \"\",\n    facebook_my: story.facebook_my || \"\",\n    image_url: story.image_url || \"\",\n    error: story.error || \"\",\n    published_at: story.published_at || \"\"\n  };\n}\nfunction boundary(ch) {\n  return !/[a-z0-9]/.test(ch);\n}\nfunction hasPhrase(hay, phrase) {\n  let from = 0;\n  while (from < hay.length) {\n    const at = hay.indexOf(phrase, from);\n    if (at < 0) return false;\n    const before = at === 0 ? \" \" : hay[at - 1];\n    const afterIndex = at + phrase.length;\n    const after = afterIndex >= hay.length ? \" \" : hay[afterIndex];\n    if (boundary(before) && boundary(after)) return true;\n    from = at + 1;\n  }\n  return false;\n}\nfunction hasMyanmarScript(text) {\n  for (let i = 0; i < text.length; i += 1) {\n    const code = text.charCodeAt(i);\n    if (code >= 4096 && code <= 4255) return true;\n  }\n  return false;\n}\nconst MYANMAR_PHRASES = [\"myanmar\", \"burma\", \"burmese\", \"yangon\", \"rangoon\", \"naypyidaw\", \"nay pyi taw\", \"naypyitaw\", \"mandalay\", \"rakhine\", \"arakan\", \"rohingya\", \"tatmadaw\", \"irrawaddy\", \"ayeyarwady\", \"ayeyarwaddy\", \"sit-tat\", \"sit tat\", \"min aung hlaing\", \"aung san suu kyi\", \"sagaing\", \"magway\", \"tanintharyi\", \"kayin\", \"kayah\", \"kachin\", \"chin state\", \"shan state\", \"karen state\", \"mon state\", \"myanmar now\", \"bbc burmese\"];\nfunction mentionsMyanmar(parts) {\n  const hay = parts.filter(Boolean).join(\" \").toLowerCase();\n  return MYANMAR_PHRASES.some((phrase) => hasPhrase(hay, phrase));\n}\nfunction isMyanmarNews(parts) {\n  const text = parts.filter(Boolean).join(\" \");\n  if (hasMyanmarScript(text)) return true;\n  return mentionsMyanmar(parts);\n}\nfunction fail(action, error, statusCode, authorized) {\n  return [{ json: { ok: false, authorized: authorized !== false, action: action, error: error, statusCode: statusCode, response: { ok: false, error: error } } }];\n}\nconst req = $(\"Admin API\").first().json || {};\nconst body = req.body || {};\nconst settings = settingsFrom($(\"Read Config\").all());\nconst stories = $(\"Read Stories\").all().map((item) => item.json).filter((row) => row && row.id);\nconst password = String(body.password || \"\");\nconst action = String(body.action || \"\");\nconst expected = String(settings.adminPassword || \"\");\nif (!expected || password !== expected) {\n  return fail(action, \"Wrong password.\", 401, false);\n}\nconst desk = {\n  publishMode: String(settings.publishMode || \"check\"),\n  page1Connected: Boolean(String(settings.facebookPageId || \"\").trim()) && String(settings.facebookPosting || \"\") === \"on\",\n  page2Connected: Boolean(String(settings.facebookPageId2 || \"\").trim()) && String(settings.facebookPosting || \"\") === \"on\",\n  page1Waiting: stories.filter((story) => story.status === \"pending_review\" && pageOf(story) === \"page1\").length,\n  page2Waiting: stories.filter((story) => story.status === \"pending_review\" && pageOf(story) === \"page2\").length,\n  thinkTankBusy: String(settings.thinkTankBusy || \"off\")\n};\nif (action === \"login\" || action === \"desk\") {\n  return [{ json: { ok: true, authorized: true, action: action, statusCode: 200, response: { ok: true, desk: desk, stories: stories.filter((story) => story.status === \"pending_review\").map(publicStory) } } }];\n}\nif (action === \"mode\") {\n  const mode = String(body.mode || \"\") === \"auto\" ? \"auto\" : \"check\";\n  return [{ json: { ok: true, authorized: true, action: \"mode\", mode: mode, statusCode: 200, response: { ok: true, mode: mode } } }];\n}\nif (action === \"think\") {\n  return [{ json: { ok: true, authorized: true, action: \"think\", statusCode: 200, response: { ok: true } } }];\n}\nconst story = stories.find((row) => String(row.id) === String(body.id || \"\"));\nif (!story) {\n  return fail(action, \"Story not found.\", 404, true);\n}\nif (action === \"edit\") {\n  const headline = String(body.headline_my || \"\").trim();\n  const text = String(body.body_my || \"\").trim();\n  const facebook = String(body.facebook_my || \"\").trim() || [headline, text, story.source, story.url].filter(Boolean).join(\"\\n\\n\");\n  if (!headline || !text) {\n    return fail(\"edit\", \"Headline and body are required.\", 400, true);\n  }\n  const blocked = isMyanmarNews([story.source, story.title, story.snippet, story.url, story.language]) || mentionsMyanmar([headline, text, facebook]);\n  if (blocked) {\n    return [{ json: { ok: true, authorized: true, action: \"edit\", storyId: story.id, headline_my: headline, body_my: text, facebook_my: facebook, blocked: true, statusCode: 200, response: { ok: true, blocked: true } } }];\n  }\n  return [{ json: { ok: true, authorized: true, action: \"edit\", storyId: story.id, headline_my: headline, body_my: text, facebook_my: facebook, blocked: false, statusCode: 200, response: { ok: true } } }];\n}\nif (action === \"reject\") {\n  return [{ json: { ok: true, authorized: true, action: \"reject\", storyId: story.id, statusCode: 200, response: { ok: true } } }];\n}\nif (action === \"publish\") {\n  const page = pageOf(story);\n  const pageId = page === \"page2\" ? String(settings.facebookPageId2 || \"\").trim() : String(settings.facebookPageId || \"\").trim();\n  const posting = String(settings.facebookPosting || \"\").trim();\n  const headline = String(story.headline_my || \"\").trim();\n  const image = String(story.image_url || \"\").trim();\n  const caption = String(story.facebook_my || \"\").trim() || [story.headline_my, story.body_my, story.source, story.url].filter(Boolean).join(\"\\n\\n\");\n  const blocked = isMyanmarNews([story.source, story.title, story.snippet, story.url, story.language]) || mentionsMyanmar([story.headline_my, story.body_my, story.facebook_my]);\n  if (blocked) {\n    return fail(\"publish\", \"Myanmar news is not covered.\", 400, true);\n  }\n  if (story.status !== \"pending_review\") {\n    return fail(\"publish\", \"This draft is not waiting for review.\", 400, true);\n  }\n  if (!headline) {\n    return fail(\"publish\", \"This draft has no headline.\", 400, true);\n  }\n  if (posting !== \"on\" || !pageId) {\n    return fail(\"publish\", (page === \"page2\" ? \"Page 2\" : \"Page 1\") + \" is not connected yet.\", 400, true);\n  }\n  return [{ json: { ok: true, authorized: true, action: \"publish\", storyId: story.id, pageId: pageId, caption: caption, image: image, link: String(story.url || \"\"), hasImage: image.indexOf(\"http\") === 0, statusCode: 200 } }];\n}\nreturn fail(action, \"Unknown action.\", 400, true);\n"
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
          { outputKey: 'think', conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict' }, conditions: [{ leftValue: expr('{{ $json.action }}'), rightValue: 'think', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' } }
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
const runThink = node({
  type: 'n8n-nodes-base.executeWorkflow',
  version: 1.4,
  config: {
    name: 'Run Think Tank',
    parameters: {
      source: 'database',
      workflowId: { __rl: true, mode: 'id', value: 'Fle8PVC5Q3i7X9Jh', cachedResultName: 'News Desk - Think Tank' },
      mode: 'once',
      options: { waitForSubWorkflow: true }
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
  .group('Serve the desk', [buildPage, respondHtml], { description: 'Returns the private News Desk page.' })
  .group('Read the request', [readConfig, readStories, gate], { description: 'Loads settings and stories, then checks the password and action.' })
  .group('Save desk changes', [saveEdit, saveReject, saveMode, runThink, respondAfterWrite], { description: 'Saves an edit, reject, mode change, or think-tank run.' })
  .group('Publish to Facebook', [hasPhoto, postPhoto, postText, publishResult, posted, savePublished, savePublishError, respondPublish], { description: 'Posts the selected draft to Page 1 or Page 2 and records the result.' });
