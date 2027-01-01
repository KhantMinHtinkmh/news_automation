# news_automation

News Desk automation for two Facebook pages.

The web admin is in `admin/`. It is served from n8n at https://khantmh.app.n8n.cloud/webhook/news-desk and controls Page 1 and Page 2 from the existing News Desk tables. New drafts stay on that desk and are not sent to Telegram.

The desk opens without a password. It shows waiting drafts, history, Page 2 daily counts, and collector health. Page 2 publishing stays off until a Facebook Page ID is saved.
