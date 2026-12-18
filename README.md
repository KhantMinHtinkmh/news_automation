# News Desk

A newsroom on n8n. It collects wires, writes a Burmese draft, and waits for a person in Telegram before anything is posted to Facebook.

The live desk is in the personal project on [khantmh.app.n8n.cloud](https://khantmh.app.n8n.cloud/).

| Workflow | What it does | Address |
| --- | --- | --- |
| News Desk - Source Collector | Every 30 minutes, stores unseen stories from the last 24 hours | [Open](https://khantmh.app.n8n.cloud/workflow/2V4JDhetQLVQFWCk) |
| News Desk - AI Worker | Rewrites up to three new stories into Burmese. The schedule is every 15 minutes once it is turned on | [Open](https://khantmh.app.n8n.cloud/workflow/wlfUrL8FeM6kyhz4) |
| News Desk - Telegram and Facebook | Approve, reject, edit, or publish from Telegram | [Open](https://khantmh.app.n8n.cloud/workflow/uz4TFlgKKyQUxbve) |
| News Desk - Photo Cleanup Authorization | Checks a one-time photo token | [Open](https://khantmh.app.n8n.cloud/workflow/RmiCnFJXSKuG85vk) |

All four workflows are paused. Nothing is collected or sent until they are turned on again. The worker uses n8n gateway credits and Gemini 2.5 Flash. It rewrites in the Hugo Verity Burmese voice. English names, places, and organizations stay in English. When it is on, it sends up to three drafts every 15 minutes. When the article has a photo, that photo arrives just above the draft. Approve and Reject stay on the text. Facebook stays off until a Page is connected.

Myanmar news is never covered. That includes politics, the economy, and every other Myanmar story. BBC Burmese, The Irrawaddy, Myanmar Now, and DVB are turned off. If a Myanmar story still arrives on another wire, the collector drops it. If one reaches the writer, the draft is not sent. Approve and reply-edit refuse a Myanmar story that is already on the desk.

The queue is in n8n data tables in that same project:

- News Desk Sources
- News Desk Stories
- News Desk Seen
- News Desk Config
- News Desk Photo Reservations

The [News Desk spreadsheet](https://docs.google.com/spreadsheets/d/1dQVihM8BHMkWFqEW_oL__FVS2sH2JLl3h4ZEbzLZaUo/edit) is the earlier copy of the same source list. The running collector does not read it.

## What a story does

`new` → `drafting` → `pending_review` → `approved` or `rejected` → `published`

Publish is the only step that calls Facebook. A Facebook error does not mark the row published. It writes the reason in the story's `error` column and leaves the buttons on the Telegram message.

## Settings

Edit **News Desk Config**:

| Key | What to put there |
| --- | --- |
| `telegramChatId` | The chat that should receive drafts. Send any message to the bot, then copy `message.chat.id`. |
| `facebookPageId` | The Facebook Page id that should receive published posts. |
| `lookbackHours` | How far back the collector looks. The workflow currently uses 24 hours. |
| `maxPerFeed` | How many stories to keep from each wire. The workflow currently keeps 2. |
| `maxDraftsPerRun` | How many stories the worker rewrites each run. |
| `deskName` | The name used for the desk. |

Connect these credentials on the nodes that already ask for them:

| Credential | Nodes |
| --- | --- |
| Telegram Bot | Telegram trigger, Send To Desk, Answer Callback, Edit With Buttons, Edit Without Buttons |
| Facebook Page | Not connected. Publishing stays off until this credential is added. |

Write Draft uses Gemini 2.5 Flash through the workspace gateway credits.

Times are Asia/Yangon.

## Sources

Enabled now: BBC World, BBC Asia, The Guardian, The New York Times, Al Jazeera, NPR, France 24, DW, Sky News, and The Economist.

BBC Burmese, The Irrawaddy, Myanmar Now, and DVB stay off because the desk does not cover Myanmar. ABC, CBS, NBC, Fox, Washington Post, CNBC, TIME, The Hill, and Vox are also off. Turn a row on to include it. Add any other RSS URL as a new row. A Myanmar story from an enabled wire is still dropped.

## Editing a draft

The Telegram message has Approve and Reject. To rewrite it, reply to that message. Put the new headline on the first line, leave one blank line, then write the body. A reply that is only a body replaces the body and keeps the headline. Publish comes back when a Facebook page is connected.

## Photo cleanup

Add a row to **News Desk Photo Reservations**: `token`, `story_id`, `expires_at` as an ISO time, and `used` left off.

Turn on **News Desk - Photo Cleanup Authorization**, then POST to its production URL:

```json
{ "token": "the-token-from-the-table" }
```

A fresh token returns `{ "ok": true, "story_id": "..." }` and the row is marked used. An unknown, expired, or used token returns 403.

## Files in this repo

`workflows/` holds an earlier Google Sheets version of the same four workflows. The live desk does not import those files. `lib/news-desk.js` is the logic those files were built from. `npm test` checks it, and `npm run build` rewrites the JSON.
