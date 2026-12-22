# News Desk

A newsroom on n8n. It collects wires, writes a Burmese draft, and sends that draft to Telegram. In check mode, a person taps Publish before Facebook. In auto mode, the draft still arrives in Telegram and Facebook posts it without a tap.

The live desk is in the personal project on [khantmh.app.n8n.cloud](https://khantmh.app.n8n.cloud/).

| Workflow | What it does | Address |
| --- | --- | --- |
| News Desk - Source Collector | Every 30 minutes, stores unseen wire stories from the last 24 hours. A `/think` run stores institute analysis from the last 7 days | [Open](https://khantmh.app.n8n.cloud/workflow/2V4JDhetQLVQFWCk) |
| News Desk - Daily Slots | Chooses the breaking, politics, and opinion stories for each clock | [Open](https://khantmh.app.n8n.cloud/workflow/ujEjXbU3vKyXmfkg) |
| News Desk - Think Tank | When a desk chat sends `/think`, collects institute analysis and starts up to 4 drafts | [Open](https://khantmh.app.n8n.cloud/workflow/Fle8PVC5Q3i7X9Jh) |
| News Desk - AI Worker | Rewrites the chosen stories into Burmese and sends them to Telegram | [Open](https://khantmh.app.n8n.cloud/workflow/wlfUrL8FeM6kyhz4) |
| News Desk - Telegram and Facebook | Reject, edit, or publish from Telegram. `/think` starts the think-tank desk. `/auto` and `/check` set the publish mode | [Open](https://khantmh.app.n8n.cloud/workflow/uz4TFlgKKyQUxbve) |
| News Desk - Photo Cleanup Authorization | Checks a one-time photo token | [Open](https://khantmh.app.n8n.cloud/workflow/RmiCnFJXSKuG85vk) |

The collector, the daily slots, the think-tank desk, the worker, and the Telegram desk are on. The worker uses n8n gateway credits and Gemini 2.5 Flash. It rewrites in the Hugo Verity Burmese voice. English names, places, and organizations stay in English. When the article has a photo, that photo arrives just above the draft. Each draft goes to every chat in `telegramChatId`. Reject and Publish are on the text. A tap or a reply in one desk chat updates the message in every desk chat. `facebookPageId` is `113106843568906`, the Page Ai နည်းပညာမျှဝေရာ. The Facebook Graph account credential was replaced on 22 Dec 2026, and n8n confirmed that login is the Page. The desk is published with that credential. `facebookPosting` is `on`. `publishMode` is `check`. A Publish tap posts the draft to the Page. A failed Publish keeps the draft waiting and shows the post error on Telegram.

Myanmar news is never covered. That includes politics, the economy, and every other Myanmar story. BBC Burmese, The Irrawaddy, Myanmar Now, and DVB are turned off. If a Myanmar story still arrives on another wire, the collector drops it. If one reaches the writer, the draft is not sent. Reply-edit and Publish refuse a Myanmar story that is already on the desk.

## The desks

Times are Asia/Yangon. Each clock sends drafts to Telegram. In check mode, Facebook posts when someone taps Publish. In auto mode, Facebook posts each new draft after it arrives in Telegram, and `/auto` also posts the drafts already waiting.

| Time | Desk | Drafts |
| --- | --- | --- |
| 7:30 | Breaking | 3 |
| 12:00 | Politics and conflict | up to 4 |
| 14:00 | Breaking | 1 |
| 18:30 | Breaking | 1 |
| 20:00 | Opinion and editorial | up to 4, however many are new |

A war or politics story can be both a breaking draft and a noon draft. The same event from two wires is kept once. If a clock finds fewer stories, it sends fewer. It does not fill the gap with an old one.

Opinion comes only from CNN, The New York Times, Al Jazeera, and The Wall Street Journal. The noon round looks first for Ukraine and Russia, Gaza and Israel, Iran, and Trump, then fills the rest with other political news.

The think-tank desk has no clock. It runs only when a desk chat sends `/think` to the bot. The bot answers that chat, reads the institutes, and sends up to 4 drafts. `thinkTankDrafts` is 4. A second `/think` while a run is still going is refused for 25 minutes. The rewrite keeps the institute's argument as the supplied text states it, and it does not add a recommendation the text does not make. Think-tank drafts follow the same publish mode as the other desks.

Send `/auto` in a desk chat to turn auto publish on. The desk then posts the drafts already waiting, marks each of those Telegram messages published, and removes the buttons. From that point, every new draft is still sent to Telegram, and the desk posts it to Facebook without waiting for Publish or Reject. The Telegram message is then marked published and the buttons are removed. Send `/check` to wait for Publish or Reject again. Only the two desk chats can change the mode. A Myanmar story is still not posted, and it stays waiting. If Facebook refuses an auto post, the draft stays waiting and the Telegram message shows the error, with Publish and Reject still on it.

The collector, the daily slots, the think-tank desk, the worker, and the Telegram desk run together. Each clock starts the rewrite itself, so the Telegram drafts go out at that time. The worker's 15-minute run only catches a story a clock left behind.

The queue is in n8n data tables in that same project:

- News Desk Sources
- News Desk Stories
- News Desk Seen
- News Desk Config
- News Desk Photo Reservations

The [News Desk spreadsheet](https://docs.google.com/spreadsheets/d/1dQVihM8BHMkWFqEW_oL__FVS2sH2JLl3h4ZEbzLZaUo/edit) is the earlier copy of the same source list. The running collector does not read it.

## What a story does

`collected` → `new` → `drafting` → `pending_review` → `rejected` or `published`

The collector stores a readable story as `collected`, with the publisher's own link and the article text. A clock moves the ones it chooses to `new` and starts the rewrite in the same run. A Google News link that was never resolved is not chosen. The writer also skips a story that is still only a headline.

Publish, or an auto post, is the step that calls Facebook. A Facebook error does not mark the row published. It writes the reason in the story's `error` column and leaves the buttons on the Telegram message. A story that is already published is not posted again.

## Settings

Edit **News Desk Config**:

| Key | What to put there |
| --- | --- |
| `telegramChatId` | The chats that should receive drafts, separated by commas. Send any message to the bot, then copy `message.chat.id`. |
| `facebookPageId` | The Facebook Page id that should receive published posts. It is `113106843568906`, the Page Ai နည်းပညာမျှဝေရာ. |
| `facebookPosting` | `on` only after the Page token is saved in the Facebook credential. It is `on`. The Facebook Graph account was replaced on 22 Dec 2026, and that login is the Page. |
| `lookbackHours` | How far back the wire collector looks. The workflow currently uses 24 hours. A think-tank run looks back 7 days. |
| `maxPerFeed` | How many stories to keep from each wire. The workflow currently keeps 4. A think-tank feed keeps 10 recent items, then the desk drafts from the written analysis. |
| `maxDraftsPerRun` | How many stories the worker rewrites each run. It is 4, so one clock finishes in one run. |
| `thinkTankBusy` | `off` when the think-tank desk is idle. A run writes `on:` and the start time. |
| `thinkTankDrafts` | How many think-tank drafts one `/think` sends. It is 4. |
| `publishMode` | `check` waits for Publish or Reject. `auto` posts each new draft after it is sent to Telegram. `/auto` also posts the drafts already waiting. It is `check`. |
| `deskName` | The name used for the desk. |

Connect these credentials on the nodes that already ask for them:

| Credential | Nodes |
| --- | --- |
| Telegram Bot | Telegram trigger, Send To Desk, Answer Callback, Edit With Buttons, Edit Without Buttons |
| Facebook Graph API | Post With Photo, Post Text, Auto Post Photo, Auto Post Text, Waiting Post Photo, and Waiting Post Text. The saved credential is the Page login for Ai နည်းပညာမျှဝေရာ, replaced on 22 Dec 2026. |

Write Draft uses Gemini 2.5 Flash through the workspace gateway credits.

Times are Asia/Yangon.

## Sources

Enabled for news: BBC World, Reuters, Associated Press, Agence France-Presse, CNN International, Al Jazeera, Bloomberg, The New York Times, The Guardian, Financial Times, The Wall Street Journal, DW, France 24, Euronews, and CNBC.

Opinion feeds, used only at 20:00: New York Times Opinion, Wall Street Journal Opinion, Al Jazeera Opinion, and CNN Opinion.

Think-tank feeds, read only after `/think`: Brookings, Chatham House, Council on Foreign Relations, Carnegie Endowment, Atlantic Council, RAND, IISS, CSIS, RUSI, Center for Preventive Action, Janes, SIPRI, International Crisis Group, Hudson Institute, ASPI, and ISEAS. Brookings, Carnegie, IISS, CSIS, Chatham House, Janes, and the Center for Preventive Action come through Google News, because those sites do not give the collector a usable public feed. The collector follows that link to the institute's own page. Jane's paid intelligence has no public feed, so the desk keeps only Jane's free public news. IISS pages currently refuse an automatic open, so an IISS headline is not drafted. Chatham House this week is mostly events and audio briefings; those are stored only when the page opens, and the desk does not draft them. A Myanmar piece from Crisis Group or ISEAS is dropped. Podcasts, event pages, editor roundups, and daily news lists are not drafted.

Reuters, AP, AFP, and CNN come through a Google News feed because those wires no longer publish a public RSS feed. The collector follows that link to the publisher's own article.

A page that opens is stored with the article. BBC, Al Jazeera, DW, Euronews, CNBC, and Al Jazeera Opinion open directly. When the publisher page is closed, the collector reads the public article and keeps it only when the text matches the headline. That read works for The Guardian, CNN, Agence France-Presse, Bloomberg articles, and some New York Times stories. The New York Times, the Financial Times, and The Wall Street Journal also publish their own sentence in the feed, and that sentence is stored when the full page does not come back. A headline with nothing under it is skipped. Video pages, shopping pages, and paid brand pages are skipped. Reuters and the Associated Press still return only a headline, because their pages refuse an automatic open, so those items are not drafted. The writer does not search the web for the missing article. The same event is checked against the stories already in the queue, so a restart does not bring it back.

BBC Burmese, The Irrawaddy, Myanmar Now, and DVB stay off because the desk does not cover Myanmar. BBC Asia, NPR, Sky News, The Economist, ABC, CBS, NBC, Fox, Washington Post, TIME, The Hill, and Vox are also off. A Myanmar story from an enabled wire is still dropped.

## Editing a draft

The Telegram message has Reject and Publish. To rewrite it, reply to that message. Send `/think` in a desk chat to start the think-tank desk. Send `/auto` to post the drafts already waiting and every new draft without a tap, and `/check` to wait for Publish or Reject again. Put the new headline on the first line, leave one blank line, then write the body. A reply that is only a body replaces the body and keeps the headline. A tap or a reply in one desk chat updates the same draft in every desk chat. Publish sends the draft to the Facebook Page. `facebookPosting` is `on`. The Facebook Graph account was replaced on 22 Dec 2026, and n8n confirmed that login is the Page. If Publish fails, the Telegram message shows the post error and the draft stays waiting so Publish can be tapped again.

## Photo cleanup

Add a row to **News Desk Photo Reservations**: `token`, `story_id`, `expires_at` as an ISO time, and `used` left off.

Turn on **News Desk - Photo Cleanup Authorization**, then POST to its production URL:

```json
{ "token": "the-token-from-the-table" }
```

A fresh token returns `{ "ok": true, "story_id": "..." }` and the row is marked used. An unknown, expired, or used token returns 403.

## Files in this repo

`workflows/` holds an earlier Google Sheets version of the same four workflows. The live desk does not import those files. `lib/news-desk.js` is the logic those files were built from. `npm test` checks it, and `npm run build` rewrites the JSON.
