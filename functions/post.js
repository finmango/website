// ============================================================================
// /post — server-rendered head for a single Ambassador Note
// ----------------------------------------------------------------------------
// The static post.html is a blank shell that fetches its content client-side,
// so (a) it shows "Loading…" until a slow Apps Script call returns, and (b)
// social/link crawlers — which don't run JavaScript — never see a title,
// description, or the post's COVER IMAGE. This Function fixes both:
//
//   • Injects real Open Graph / Twitter tags (title, description, and the
//     post's cover image) so shares show the cover instead of the bare logo.
//   • Inlines the post as window.__POST__ so the page paints instantly with no
//     extra network round-trip.
//
// Requests arrive here as /post?id=… . Older /post.html?id=… links are sent
// here by the existing /*.html → clean-URL redirect (crawlers follow 301s).
// ============================================================================

import { SITE_BASE, DEFAULT_OG_IMAGE, EDGE_TTL, escapeHtml, jsonForScript, fetchPostJson, driveFileId } from './_shared.js';

export async function onRequestGet(context) {
  const { request, env, waitUntil } = context;
  const url = new URL(request.url);
  const id = url.searchParams.get('id') || '';

  // How long the browser/edge may keep serving a stale copy while a fresh one is
  // fetched in the background. The full rendered page is otherwise re-built (and
  // re-fetched from the slow Apps Script backend) on every single navigation.
  const SWR = 86400; // 1 day

  // Build the fully rendered page. Returns { res, cacheable } — only a real,
  // found post is cacheable; "not found" / no-id pages stay uncached so they
  // retry (and pick up a post the moment it's published).
  async function renderFresh() {
    // Load the static template. "/post" resolves to post.html via Pages clean-URL
    // asset serving and is NOT matched by the /*.html redirect, so this returns
    // the raw shell (env.ASSETS never re-invokes this Function — no loop).
    const templateRes = await env.ASSETS.fetch(new URL('/post', url.origin));
    if (!templateRes.ok) return { res: templateRes, cacheable: false };

    const post = id ? await fetchPostJson(id) : null;
    const card = post && post.id ? await ogCardFor(env, url.origin, post.id) : null;
    const meta = buildMeta(post, id, card);

    // The shell ships the site-wide share card as a static og:image so a raw
    // post.html still previews sensibly. Crawlers (LinkedIn, Facebook, Slack)
    // take the FIRST og:image they meet, so those static tags must go before
    // the post's own cover tags are appended — otherwise every Ambassador Note
    // shares with the generic FinMango card instead of its cover.
    const drop = { element(el) { el.remove(); } };
    const rewriter = new HTMLRewriter()
      .on('title', { element(el) { el.setInnerContent(meta.title); } })
      .on('meta[name="description"]', { element(el) { el.setAttribute('content', meta.description); } })
      .on('meta[property^="og:image"]', drop)
      .on('meta[name^="twitter:image"]', drop)
      .on('meta[name="twitter:card"]', drop)
      .on('head', { element(el) { el.append(meta.headHtml, { html: true }); } });

    const headers = new Headers(templateRes.headers);
    headers.set('content-type', 'text/html; charset=utf-8');
    headers.set('cache-control', `public, max-age=${EDGE_TTL}, s-maxage=${SWR}, stale-while-revalidate=${SWR}`);
    headers.set('x-cached-at', String(Date.now()));

    const res = rewriter.transform(new Response(templateRes.body, { status: 200, headers }));
    return { res, cacheable: !!(id && post) };
  }

  const cache = caches.default;
  const cacheKey = new Request(url.origin + url.pathname + url.search, { method: 'GET' });

  const hit = await cache.match(cacheKey);
  if (hit) {
    // Serve the cached page instantly. If it's older than EDGE_TTL, refresh it
    // in the background so the next visitor gets fresh content — this visitor
    // never waits on the Apps Script round-trip or the HTML rewrite.
    const cachedAt = Number(hit.headers.get('x-cached-at')) || 0;
    const isStale = (Date.now() - cachedAt) > EDGE_TTL * 1000;
    if (isStale) {
      waitUntil((async () => {
        try {
          const fresh = await renderFresh();
          if (fresh.cacheable) await cache.put(cacheKey, fresh.res.clone());
        } catch (e) { /* keep serving the stale copy */ }
      })());
    }
    return hit;
  }

  // Cold cache: this navigation builds the page (and waits on the backend once).
  const { res, cacheable } = await renderFresh();
  if (cacheable) waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}

// Some covers can't survive the ~1.91:1 crop every social platform applies — a
// 2.7:1 chart loses a third of its width, labels and all. Those get a 1200x630
// card built ahead of time by scripts/generate-post-og.js, and
// og/posts/manifest.json records which posts have one. Everything else keeps the
// raw cover, which makes the stronger full-bleed share.
async function ogCardFor(env, origin, id) {
  try {
    const res = await env.ASSETS.fetch(new URL('/og/posts/manifest.json', origin));
    if (!res.ok) return null;
    const data = await res.json();
    const entry = data && data.posts && typeof data.posts === 'object' ? data.posts[id] : null;
    if (!entry || typeof entry !== 'object' || !entry.card) return null;
    return { file: String(entry.card), width: entry.w || 1200, height: entry.h || 630 };
  } catch (e) {
    return null;   // no manifest yet, or a bad one — shares fall back to the cover
  }
}

function buildMeta(post, id, card) {
  if (!post) {
    const desc = 'A note, brief, or story written by a FinMango Ambassador.';
    return {
      title: 'Ambassador Note — FinMango',
      description: desc,
      headHtml: ogBlock({
        url: SITE_BASE + '/post' + (id ? '?id=' + encodeURIComponent(id) : ''),
        title: 'FinMango Ambassador Note',
        description: desc,
        image: DEFAULT_OG_IMAGE,
        imageAlt: 'FinMango',
        imageWidth: 1200,
        imageHeight: 630
      })
    };
  }

  const title = post.title || 'Ambassador Note';
  const desc = post.dek || ('An Ambassador note by ' + (post.authorName || 'a FinMango Ambassador') + ' on FinMango.');
  const canonical = SITE_BASE + '/post?id=' + encodeURIComponent(post.id);
  // A pre-rendered 1200x630 card wins when this cover would be mangled by the
  // crop; otherwise the cover itself goes out through our same-origin image
  // proxy (Google Drive thumbnail URLs are unreliable for crawlers), and a post
  // with no cover falls back to the default FinMango card.
  const hasCover = !!post.cover;
  // Name the cover's Drive file in the URL so /post-image can serve it without
  // its own round-trip to Apps Script — see functions/post-image.js. Must build
  // the same URL as coverSrc() in post.html, or the preload below is wasted.
  const fileId = hasCover ? driveFileId(post.cover) : '';
  const coverPath = '/post-image?id=' + encodeURIComponent(post.id) + (fileId ? '&f=' + fileId : '');
  const image = card
    ? SITE_BASE + '/' + encodeURI(card.file)
    : (hasCover ? SITE_BASE + coverPath : DEFAULT_OG_IMAGE);

  const og = ogBlock({
    url: canonical,
    title,
    description: desc,
    image,
    imageAlt: title,
    author: post.authorName || '',
    published: post.publishedAt || '',
    // Only assert dimensions we actually know: the generated card and the
    // default FinMango card. Raw cover dimensions vary post to post.
    imageWidth: card ? card.width : (hasCover ? 0 : 1200),
    imageHeight: card ? card.height : (hasCover ? 0 : 630)
  });

  // Preload the sized cover the page script will render (same URL, so the
  // browser reuses this download) — the LCP image starts fetching from the
  // edge cache before a single line of JS has run.
  const coverPreload = hasCover
    ? '<link rel="preload" as="image" href="' + escapeHtml(coverPath + '&w=1600') + '" fetchpriority="high">'
    : '';

  // Inline the post so post.html renders immediately (no fetch, no "Loading…").
  const inlined = '<script>window.__POST__=' + jsonForScript(post) + ';</script>';

  return { title: title + ' — FinMango', description: desc, headHtml: coverPreload + og + inlined };
}

function ogBlock(o) {
  const e = escapeHtml;
  const tags = [
    `<link rel="canonical" href="${e(o.url)}">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:site_name" content="FinMango">`,
    `<meta property="og:url" content="${e(o.url)}">`,
    `<meta property="og:title" content="${e(o.title)}">`,
    `<meta property="og:description" content="${e(o.description)}">`,
    `<meta property="og:image" content="${e(o.image)}">`,
    `<meta property="og:image:alt" content="${e(o.imageAlt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:site" content="@finmango">`,
    `<meta name="twitter:url" content="${e(o.url)}">`,
    `<meta name="twitter:title" content="${e(o.title)}">`,
    `<meta name="twitter:description" content="${e(o.description)}">`,
    `<meta name="twitter:image" content="${e(o.image)}">`,
    `<meta name="twitter:image:alt" content="${e(o.imageAlt)}">`
  ];
  if (o.imageWidth && o.imageHeight) {
    tags.push(`<meta property="og:image:width" content="${o.imageWidth}">`);
    tags.push(`<meta property="og:image:height" content="${o.imageHeight}">`);
  }
  if (o.author) tags.push(`<meta property="article:author" content="${e(o.author)}">`);
  if (o.published) tags.push(`<meta property="article:published_time" content="${e(o.published)}">`);
  return tags.join('');
}
