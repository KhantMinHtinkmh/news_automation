# News Desk admin

Web desk for Page 1 and Page 2. It is served from n8n and uses the existing News Desk tables. New drafts stay on this desk and are not sent to Telegram.

Live page: https://khantmh.app.n8n.cloud/webhook/news-desk

The desk opens without a password. Page names can be changed in the sidebar. Page 2 stays unpublished until `facebookPageId2` is set.

The queue shows waiting drafts only. History lists recent published and rejected drafts, including a Facebook error when a post failed. Search and lane filters apply to the current page. Page 2 shows today's lane counts against the daily board. Collector health shows the last run, saved stories, failed feeds, and cleaned collected rows.

The post panel stays closed until a draft title is clicked. Each waiting draft has Publish, Reject, and Edit beside the title. Publish all posts every waiting draft on the page being viewed, after a confirmation. The opened post shows the finished rewrite, with Publish and Reject at the bottom. Edit fields stay hidden unless Edit is chosen. Save, reject, rename, and mode changes update the desk immediately. The page refreshes every 20 seconds unless a draft has unsaved edits. Auto mode asks for confirmation. Think tank starts in the background. J/K move between drafts, S saves, and R rejects.

`desk.html` is the page. `gate.js` is the API gate. `python3 admin/build_workflow.py` copies those files into `workflow.ts`.
