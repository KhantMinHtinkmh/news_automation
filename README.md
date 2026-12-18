# News Desk

A newsroom on n8n. It collects wires, writes a Burmese draft, and waits for a person in Telegram before anything is posted to Facebook.

The desk has four workflows:

1. **Source Collector** reads the Sources tab every 30 minutes.
2. **AI Worker** rewrites each new story into a Burmese headline, body, and Facebook caption.
3. **Telegram and Facebook** is the editor. Approve, reject, publish, or reply to change the draft.
4. **Photo Cleanup Authorization** checks a one-time token before a photo tool is allowed to edit a picture.

The queue lives in the [News Desk spreadsheet](https://docs.google.com/spreadsheets/d/1dQVihM8BHMkWFqEW_oL__FVS2sH2JLl3h4ZEbzLZaUo/edit).

## What a story does

`new` → `drafting` → `pending_review` → `approved` or `rejected` → `published`

Publish is the only step that calls Facebook. A rejected story stays rejected. A Facebook error leaves the row unchanged and says so in Telegram.

## Import

In n8n, use **Workflows → Import from file** for each file in `workflows/`:

- `01-source-collector.json`
- `02-ai-worker.json`
- `03-telegram-and-facebook.json`
- `04-photo-cleanup-authorization.json`

Create these credentials and choose them on the matching nodes:

| Credential in n8n | Used by | What to enter |
| --- | --- | --- |
| Google Sheets account | every Google Sheets node | The Google account that owns the News Desk sheet |
| LLM Authorization (Header Auth) | Write Draft | Name `Authorization`, value `Bearer <api key>` |
| News Desk bot (Telegram) | the worker and the publisher | Token from BotFather |
| Facebook page token (Query Auth) | Post to Facebook | Parameter name `access_token`, value the Page token |

On the **Config** tab, fill in:

- `telegramChatId` — the chat that should receive drafts. Send any message to the bot after the publisher workflow is active, then copy `message.chat.id` from that execution.
- `facebookPageId` — the Page id that should receive published posts.
- `llmModel` and `llmBaseUrl` — already set to `gpt-4o-mini` and `https://api.openai.com/v1`. For Gemini, use model `gemini-2.0-flash` and base URL `https://generativelanguage.googleapis.com/v1beta/openai`, with a Gemini key in the same Header Auth credential.

Times are Asia/Yangon. Activate the collector, the worker, and the publisher. Activate the photo workflow only when a photo tool will call it.

## Sources

Enabled now: BBC World, BBC Asia, BBC Burmese, The Guardian, The New York Times, Al Jazeera, NPR, The Irrawaddy, Myanmar Now, DVB, France 24, DW, Sky News, and The Economist.

ABC, CBS, NBC, Fox, Washington Post, CNBC, TIME, The Hill, and Vox are in the sheet with enabled set to FALSE. Change that cell to TRUE to turn one on. Add any other RSS URL as a new row.

The collector keeps stories from the last 24 hours, at most 2 new ones per feed per pass, and skips URLs already in the Seen tab. The worker drafts 3 stories every 15 minutes.

## Editing a draft

The Telegram message has Approve, Reject, and Publish. To rewrite it, reply to that message. Put the new headline on the first line, leave one blank line, then write the body. A reply that is only a body replaces the body and keeps the headline.

## Photo cleanup

Add a row to **PhotoReservations**: `token`, `story_id`, `expires_at` as an ISO time, and `used` as FALSE.

Activate **News Desk - Photo Cleanup Authorization**, then POST to its production URL:

```json
{ "token": "the-token-from-the-sheet" }
```

A fresh token returns `{ "authorized": true, "story_id": "..." }` and the row is marked used. An unknown, expired, or used token returns 403.

## Develop

`lib/news-desk.js` is the desk logic. `npm test` checks it, and `npm run build` writes the workflow files. Import the generated JSON. Editing a workflow inside n8n is fine; rerunning the build overwrites those files.
