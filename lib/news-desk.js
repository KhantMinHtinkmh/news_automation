// Shared desk logic. n8n Code nodes inline this file; tests require it.

function canonical(raw) {
  const input = String(raw || '').trim();
  try {
    const url = new URL(input);
    url.hash = '';
    for (const key of [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'utm_id',
      'utm_name',
      'fbclid',
      'mc_cid',
      'mc_eid',
    ]) {
      url.searchParams.delete(key);
    }
    if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
      url.pathname = url.pathname.slice(0, -1);
    }
    return url.toString();
  } catch {
    return input;
  }
}

function storyId(url) {
  const value = canonical(url);
  let forward = 2166136261;
  let backward = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    forward ^= value.charCodeAt(i);
    forward = Math.imul(forward, 16777619);
    backward ^= value.charCodeAt(value.length - 1 - i);
    backward = Math.imul(backward, 16777619);
  }
  return (
    (forward >>> 0).toString(16).padStart(8, '0') +
    (backward >>> 0).toString(16).padStart(8, '0')
  ).slice(0, 12);
}

function cleanText(value, limit) {
  return String(value || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, limit);
}

function selectFeedItems(items, options) {
  const lookbackHours = Number(options.lookbackHours) || 24;
  const maxPerFeed = Number(options.maxPerFeed) || 2;
  const seen = new Set(options.seenIds || []);
  const cutoff = Date.now() - lookbackHours * 60 * 60 * 1000;
  const prepared = [];

  for (const raw of items) {
    const title = cleanText(raw.title, 300);
    const link = canonical(raw.link || raw.guid || '');
    if (!title || !link) continue;
    const id = storyId(link);
    if (seen.has(id)) continue;
    seen.add(id);
    const iso = raw.isoDate || raw.pubDate || raw.published || raw.date || '';
    const publishedMs = Date.parse(iso);
    if (!Number.isFinite(publishedMs)) continue;
    if (publishedMs < cutoff || publishedMs > Date.now() + 5 * 60 * 1000) continue;
    const enclosure = raw.enclosure && (raw.enclosure.url || raw.enclosure);
    const image = typeof enclosure === 'string' ? enclosure : raw.image || '';
    prepared.push({
      id,
      status: 'new',
      source: options.sourceName || 'RSS',
      language: options.language || '',
      title,
      url: link,
      snippet: cleanText(raw.contentSnippet || raw.content || raw.description || raw.summary || '', 500),
      published_at: new Date(publishedMs).toISOString(),
      headline_my: '',
      body_my: '',
      facebook_my: '',
      image_url: typeof image === 'string' ? image : '',
      telegram_chat_id: '',
      telegram_message_id: '',
      error: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      publishedMs,
    });
  }

  prepared.sort((a, b) => b.publishedMs - a.publishedMs);
  return prepared.slice(0, maxPerFeed).map((row) => {
    const copy = { ...row };
    delete copy.publishedMs;
    return copy;
  });
}

function htmlToText(html) {
  return cleanText(html, 6000);
}

function pickWork(rows, max, now, chatId) {
  const limit = Number(max) || 3;
  const current = now || Date.now();
  const unsent = chatId
    ? rows.filter(
        (row) =>
          row.status === 'pending_review' &&
          row.headline_my &&
          row.id &&
          !String(row.telegram_message_id || '').trim(),
      )
    : [];
  const fresh = rows.filter((row) => {
    if (!row.id || !row.url || !row.title) return false;
    if (row.status === 'new') return true;
    if (row.status !== 'drafting') return false;
    const updated = Date.parse(row.updated_at);
    return Number.isFinite(updated) && current - updated > 30 * 60 * 1000;
  });
  fresh.sort((a, b) => String(a.published_at).localeCompare(String(b.published_at)));
  const chosen = [];
  for (const row of [...unsent, ...fresh]) {
    if (chosen.length >= limit) break;
    if (chosen.some((item) => item.id === row.id)) continue;
    chosen.push({ ...row, resendOnly: row.status === 'pending_review' });
  }
  return chosen;
}

function configMap(rows) {
  const config = {};
  for (const row of rows) {
    if (!row || !row.key || row.key === 'key') continue;
    config[String(row.key)] = row.value == null ? '' : String(row.value);
  }
  return config;
}

function llmRequest(story, sourceText, config) {
  return {
    model: config.llmModel || 'gpt-4o-mini',
    temperature: 0.2,
    messages: [
      {
        role: 'system',
        content: [
          'You are the editor of a Myanmar-language news desk.',
          'Rewrite the source into accurate Burmese news copy.',
          'Use only facts that are in the source. Do not add quotes, numbers, names, places, causes, or background that the source does not state.',
          'If the source is already Burmese, edit it for clarity instead of translating it into English.',
          'Write a headline and a body of 2 to 4 short paragraphs.',
          'Write a Facebook caption that starts with the headline, includes the first paragraph, names the source, and ends with the original URL.',
          'Return JSON only, with keys headline, body, and facebook.',
        ].join(' '),
      },
      {
        role: 'user',
        content: [
          `Source: ${story.source}`,
          `Language: ${story.language || 'unknown'}`,
          `Title: ${story.title}`,
          `URL: ${story.url}`,
          '',
          'Source text:',
          sourceText || story.snippet || story.title,
        ].join('\n'),
      },
    ],
  };
}

function parseDraft(content) {
  const text = String(content || '').trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const parsed = JSON.parse(text.slice(start, end + 1));
    const headline = cleanText(parsed.headline, 240);
    const body = String(parsed.body || '').replace(/\r/g, '').trim();
    const facebook = String(parsed.facebook || '').replace(/\r/g, '').trim();
    if (!headline || !body) return null;
    return {
      headline,
      body: body.slice(0, 3500),
      facebook: (facebook || `${headline}\n\n${body}`).slice(0, 4000),
    };
  } catch {
    return null;
  }
}

function draftMessage(story, deskName) {
  return [
    deskName || 'News Desk',
    story.source,
    '',
    'Original',
    story.title,
    story.url,
    '',
    'Draft',
    story.headline_my,
    '',
    story.body_my,
    '',
    'Approve, Reject, or Publish with the buttons.',
    'To edit, reply to this message. Put the new headline on the first line, leave a blank line, then write the body.',
  ]
    .join('\n')
    .slice(0, 4000);
}

function interpretTelegram(update) {
  const callback = update && update.callback_query;
  if (callback) {
    const [action, storyId] = String(callback.data || '').split(':');
    const allowed = ['approve', 'reject', 'publish'];
    if (!allowed.includes(action) || !storyId) return { kind: 'ignore' };
    return {
      kind: 'callback',
      action,
      storyId,
      chatId: callback.message && callback.message.chat && callback.message.chat.id,
      messageId: callback.message && callback.message.message_id,
      queryId: callback.id,
    };
  }
  const message = update && update.message;
  if (message && message.reply_to_message && message.text && !message.text.startsWith('/')) {
    return {
      kind: 'edit',
      chatId: message.chat && message.chat.id,
      messageId: message.reply_to_message.message_id,
      replyTo: message.reply_to_message.message_id,
      text: message.text,
    };
  }
  return { kind: 'ignore' };
}

function decide(update, story, pageId) {
  const base = {
    shouldPublish: false,
    updateSheet: false,
    keepButtons: false,
    chatId: update.chatId,
    messageId: update.messageId,
    story: story || null,
    patch: null,
    fbMessage: '',
    fbLink: '',
    imageUrl: '',
  };
  if (!story) {
    return { ...base, telegramText: 'That story is not in the desk sheet.' };
  }
  if (update.kind === 'edit') {
    const text = String(update.text || '').trim();
    const parts = text.split(/\n\s*\n/);
    let headline = story.headline_my || story.title;
    let body = story.body_my || '';
    if (parts.length >= 2) {
      headline = cleanText(parts[0], 240);
      body = parts.slice(1).join('\n\n').trim();
    } else {
      body = text;
    }
    const facebook = `${headline}\n\n${body}\n\n${story.source}\n${story.url}`.slice(0, 4000);
    return {
      ...base,
      updateSheet: true,
      keepButtons: story.status !== 'published' && story.status !== 'rejected',
      patch: {
        id: story.id,
        status: story.status,
        headline_my: headline,
        body_my: body.slice(0, 3500),
        facebook_my: facebook,
        error: '',
        updated_at: new Date().toISOString(),
      },
      telegramText: ['Draft saved', '', headline, '', body, '', story.url].join('\n').slice(0, 4000),
    };
  }
  if (update.action === 'approve') {
    if (story.status === 'rejected') {
      return { ...base, telegramText: 'This story was rejected.' };
    }
    if (story.status === 'published') {
      return { ...base, telegramText: 'Already published.' };
    }
    return {
      ...base,
      updateSheet: true,
      keepButtons: true,
      patch: {
        id: story.id,
        status: 'approved',
        headline_my: story.headline_my,
        body_my: story.body_my,
        facebook_my: story.facebook_my,
        error: '',
        updated_at: new Date().toISOString(),
      },
      telegramText: ['Approved', '', story.headline_my || story.title, '', story.body_my, '', story.url]
        .join('\n')
        .slice(0, 4000),
    };
  }
  if (update.action === 'reject') {
    return {
      ...base,
      updateSheet: true,
      patch: {
        id: story.id,
        status: 'rejected',
        headline_my: story.headline_my,
        body_my: story.body_my,
        facebook_my: story.facebook_my,
        error: '',
        updated_at: new Date().toISOString(),
      },
      telegramText: ['Rejected', '', story.headline_my || story.title].join('\n').slice(0, 4000),
    };
  }
  if (update.action === 'publish') {
    if (!story.headline_my) {
      return { ...base, telegramText: 'There is no Burmese draft to publish yet.' };
    }
    if (story.status === 'rejected') {
      return { ...base, telegramText: 'Rejected stories are not published.' };
    }
    if (story.status === 'published') {
      return { ...base, telegramText: 'Already published.' };
    }
    if (!pageId) {
      return { ...base, telegramText: 'Add facebookPageId in the Config sheet before publishing.' };
    }
    return {
      ...base,
      shouldPublish: true,
      updateSheet: true,
      patch: {
        id: story.id,
        status: 'published',
        headline_my: story.headline_my,
        body_my: story.body_my,
        facebook_my: story.facebook_my,
        error: '',
        updated_at: new Date().toISOString(),
      },
      telegramText: ['Published to Facebook', '', story.headline_my, '', story.url].join('\n').slice(0, 4000),
      fbMessage: story.facebook_my || `${story.headline_my}\n\n${story.body_my}\n\n${story.source}`,
      fbLink: story.url,
      imageUrl: story.image_url || '',
    };
  }
  return { ...base, telegramText: 'Nothing to do.' };
}

function applyFacebookResult(decision, response) {
  const error = response && (response.error?.message || response.error);
  if (!error) return decision;
  const message = typeof error === 'string' ? error : JSON.stringify(error);
  return {
    ...decision,
    updateSheet: false,
    keepButtons: true,
    telegramText: `Facebook rejected the post. ${message}`.slice(0, 500),
  };
}

function validateReservation(token, rows, now) {
  const wanted = String(token || '').trim();
  if (!wanted) return { authorized: false, reason: 'missing token' };
  const row = (rows || []).find((item) => item && item.token === wanted);
  if (!row) return { authorized: false, reason: 'unknown token' };
  if (String(row.used).toLowerCase() === 'true') {
    return { authorized: false, reason: 'already used', story_id: row.story_id || '' };
  }
  const expires = Date.parse(row.expires_at);
  if (!Number.isFinite(expires) || expires < (now || Date.now())) {
    return { authorized: false, reason: 'expired', story_id: row.story_id || '' };
  }
  return {
    authorized: true,
    reason: 'ok',
    token: wanted,
    story_id: row.story_id || '',
    expires_at: row.expires_at,
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    canonical,
    storyId,
    cleanText,
    selectFeedItems,
    htmlToText,
    pickWork,
    configMap,
    llmRequest,
    parseDraft,
    draftMessage,
    interpretTelegram,
    decide,
    applyFacebookResult,
    validateReservation,
  };
}
