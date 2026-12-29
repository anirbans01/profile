# Publishing articles

This is a static site. No server, database or email collection is required.

## Add a new article
1. Copy a relevant page under `articles/` and replace the article title, metadata, article body and table-of-contents links. Use a unique filename and update the document title, description, canonical URL and social metadata.
2. Add a matching compact WebP thumbnail under `assets/images/articles/` (320 × 180, preferably under 15 KB). Existing illustrations are generated editorial thumbnails; the original article diagrams are preserved.
3. Add a record at the top of `data/articles.json` in newest-first publication order. Keep its `id`, `href`, `thumbnail`, category, title, tags and optional publication date consistent with the article page. Do not invent a date when none was recorded.
4. The homepage and article listing update from the JSON index using JavaScript; the latest sidebar and category counts update from the same index. Existing HTML provides a no-JavaScript fallback. Refresh the static HTML listings when practical if new entries need to be discoverable without JavaScript.
5. If the same article is published on LinkedIn, optionally add an explicitly verified link to that edition in its article page. The newsletter buttons already use Anirban's provided direct LinkedIn subscription URL.
6. Test the new page and links before committing. Production is deployed from `main`. Preserve `feature.29.12.2026` and checkpoint `d0587b4` as rollback references.

Existing legacy links such as `blog.html#robotics-vla-models` redirect to their dedicated article using the static index.
