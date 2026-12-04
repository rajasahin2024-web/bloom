/* ═══ BLOOM — live public blog connector (TEC-273) ═══
   Appended to the generated public copy of bloom-cms-data.js. The prototype's
   static/localStorage blog collection remains the design fixture only; on the
   real blog page the published source of truth is /api/content. */
(function () {
  'use strict';

  var loc = window.location;
  var isBlogPage = /^\/blog(?:\.html)?(?:\/|$)/.test(loc.pathname);
  if (!isBlogPage) return;

  /* Keep legacy /blog.html?post=slug links working. The visible URL is
     canonicalised only once the document's own relative assets have been
     parsed; changing it in the head would make later asset URLs resolve
     underneath /blog/. */
  var params = new URLSearchParams(loc.search);
  var querySlug = params.get('post');
  var pathMatch = loc.pathname.match(/^\/blog\/([^/]+)\/?$/);
  var slug = '';
  if (pathMatch) {
    try { slug = decodeURIComponent(pathMatch[1]); } catch (e) { slug = pathMatch[1]; }
  } else if (querySlug) {
    slug = querySlug;
  }
  function canonicaliseLegacyUrl() {
    if (!querySlug) return;
    try {
      window.history.replaceState(null, '', '/blog/' + encodeURIComponent(querySlug));
    } catch (e) {}
  }
  var articleMode = !!slug;

  /* Avoid a first-paint flash of fixture posts while the API request is in
     flight. Only the dynamic blog wells are hidden; the shared page design,
     navbar, footer and news blocks remain exactly where the clone put them. */
  var root = document.documentElement;
  root.classList.add('bloom-live-blog-loading');
  if (articleMode) root.classList.add('bloom-live-blog-article');
  var bootStyle = document.createElement('style');
  bootStyle.id = 'bloom-live-blog-boot';
  bootStyle.textContent =
    'html.bloom-live-blog-loading #blogFilter,' +
    'html.bloom-live-blog-loading #blogFeatured,' +
    'html.bloom-live-blog-loading #blogGrid,' +
    'html.bloom-live-blog-loading #blogEmpty{visibility:hidden}' +
    'html.bloom-live-blog-article.bloom-live-blog-loading header.pgx,' +
    'html.bloom-live-blog-article.bloom-live-blog-loading .pgx-marq,' +
    'html.bloom-live-blog-article.bloom-live-blog-loading .sec:not(#article){display:none!important}';
  document.head.appendChild(bootStyle);

  /* The bundled collection is a design fixture. Emptying it before the body
     scripts run prevents prototype/localStorage posts from being treated as
     production content. Other collections (notably news) are untouched. */
  try {
    if (typeof cms === 'function') cms().blogs = [];
  } catch (e) {}

  var state = { category: 'All', posts: [], categories: [], error: '' };

  function esc(value) {
    if (typeof cmsEsc === 'function') return cmsEsc(value);
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function safeUrl(value) {
    if (!value) return '';
    try {
      var url = new URL(String(value), loc.origin);
      if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
    } catch (e) {}
    return '';
  }

  function fmtDate(value) {
    if (!value) return '';
    var raw = String(value);
    var date = new Date(raw.length === 10 ? raw + 'T00:00:00' : raw);
    if (Number.isNaN(date.getTime())) return raw.slice(0, 10);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function stripHtml(html) {
    var div = document.createElement('div');
    div.innerHTML = String(html || '');
    return (div.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function estimateRead(post) {
    if (post.read_minutes != null) return post.read_minutes;
    var words = stripHtml(post.body || post.excerpt || '').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  }

  function postSlug(post) {
    return encodeURIComponent(post.slug || '');
  }

  function postCategory(post) {
    return (post.category_obj && post.category_obj.name) || post.category || 'Guide';
  }

  function postAuthor(post) {
    return (post.author_obj && post.author_obj.name) || post.author || 'Bloom faculty';
  }

  function cardShape(post) {
    var stamp = post.published_at || post.created_at || '';
    return {
      id: post.id,
      slug: post.slug,
      title: post.title || 'Untitled guide',
      cat: postCategory(post),
      author: postAuthor(post),
      date: String(stamp).slice(0, 10),
      read: estimateRead(post),
      hero_url: safeUrl(post.hero_url),
      excerpt: post.excerpt || stripHtml(post.body || '').slice(0, 180),
      featured: !!post.featured,
      tags: Array.isArray(post.tags) ? post.tags : [],
    };
  }

  function imageTag(post, alt) {
    if (!post.hero_url) return '';
    return '<img src="' + esc(post.hero_url) + '" alt="' + esc(alt || post.title) + '"' +
      ' style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block">';
  }

  function fetchJson(url, options) {
    return fetch(url, Object.assign({ credentials: 'same-origin' }, options || {})).then(function (res) {
      if (!res.ok) {
        var err = new Error('CMS request failed with HTTP ' + res.status);
        err.status = res.status;
        throw err;
      }
      return res.json();
    });
  }

  function fetchAllPosts() {
    var pageSize = 100;
    var maxPages = 10;
    return fetchJson('/api/content/posts?page=1&page_size=' + pageSize).then(function (first) {
      var items = Array.isArray(first.items) ? first.items.slice() : [];
      var total = typeof first.total === 'number' ? first.total : items.length;
      var size = first.page_size || pageSize;
      var pages = Math.min(Math.ceil(total / size) || 1, maxPages);
      if (pages <= 1) return items;
      var requests = [];
      for (var page = 2; page <= pages; page += 1) {
        requests.push(fetchJson('/api/content/posts?page=' + page + '&page_size=' + pageSize));
      }
      return Promise.all(requests).then(function (rest) {
        rest.forEach(function (pageData) {
          if (Array.isArray(pageData.items)) items.push.apply(items, pageData.items);
        });
        return items;
      });
    });
  }

  function newestFirst(a, b) {
    var at = Date.parse(a.published_at || a.created_at || '') || 0;
    var bt = Date.parse(b.published_at || b.created_at || '') || 0;
    return bt - at;
  }

  function categoryNames() {
    var names = [];
    function add(name) {
      if (name && names.indexOf(name) < 0) names.push(name);
    }
    state.categories.forEach(function (cat) { add(cat.name); });
    state.posts.forEach(function (post) { add(post.cat); });
    return names;
  }

  function updateHeroStats() {
    var blocks = document.querySelectorAll('.pgx-stats > div');
    if (!blocks.length) return;
    var authors = {};
    state.posts.forEach(function (post) { if (post.author) authors[post.author] = true; });
    if (blocks[0]) {
      var count = blocks[0].querySelector('b');
      if (count) { count.dataset.to = String(state.posts.length); count.textContent = String(state.posts.length); }
    }
    if (blocks[1]) {
      var authorCount = blocks[1].querySelector('b');
      var totalAuthors = Object.keys(authors).length;
      if (authorCount) { authorCount.dataset.to = String(totalAuthors); authorCount.textContent = String(totalAuthors); }
    }
  }

  function renderIndex() {
    var filter = document.getElementById('blogFilter');
    var featuredWell = document.getElementById('blogFeatured');
    var grid = document.getElementById('blogGrid');
    var empty = document.getElementById('blogEmpty');
    if (!filter || !featuredWell || !grid || !empty) return;

    if (state.error) {
      filter.innerHTML = '';
      featuredWell.innerHTML = '';
      grid.innerHTML = '';
      empty.innerHTML = '<div style="text-align:center;padding:60px 20px;color:var(--ink-4)">' +
        '<i class="fa-solid fa-newspaper" style="font-size:34px;display:block;margin-bottom:14px;opacity:.4"></i>' +
        '<b style="display:block;color:var(--ink-2);margin-bottom:5px">The latest guides could not be loaded</b>' +
        '<span style="font-size:13px">Please refresh the page in a moment.</span></div>';
      return;
    }

    var cats = ['All'].concat(categoryNames());
    var countFor = function (cat) {
      return cat === 'All' ? state.posts.length : state.posts.filter(function (p) { return p.cat === cat; }).length;
    };
    filter.innerHTML = cats.map(function (cat) {
      return '<button type="button" class="pill' + (state.category === cat ? ' on' : '') + '" data-cat="' + esc(cat) + '">' +
        esc(cat) + ' <span class="n">' + countFor(cat) + '</span></button>';
    }).join('');
    Array.prototype.forEach.call(filter.querySelectorAll('button[data-cat]'), function (button) {
      button.addEventListener('click', function () {
        state.category = button.getAttribute('data-cat') || 'All';
        renderIndex();
      });
    });

    var list = state.category === 'All'
      ? state.posts
      : state.posts.filter(function (p) { return p.cat === state.category; });
    var feat = state.category === 'All' ? list.filter(function (p) { return p.featured; }).slice(0, 1) : [];
    var rest = list.filter(function (p) { return feat.indexOf(p) < 0; });

    featuredWell.innerHTML = feat.map(function (p) {
      return '<a class="card rv in" href="/blog/' + postSlug(p) + '" style="display:grid;grid-template-columns:1fr 1fr;gap:0;overflow:hidden;margin-bottom:22px;box-shadow:var(--sh-3)">' +
        '<div style="position:relative;min-height:280px;background:var(--paper-2)">' + imageTag(p, 'Hero image for this post') + '</div>' +
        '<div style="padding:34px">' +
          '<div style="display:flex;gap:7px;margin-bottom:14px"><span class="tag leaf">' + esc(p.cat) + '</span><span class="tag amb">Featured</span></div>' +
          '<h3 style="font-size:25px;line-height:1.2;margin-bottom:12px">' + esc(p.title) + '</h3>' +
          '<p style="font-size:14.5px;color:var(--ink-3);line-height:1.7;margin-bottom:18px">' + esc(p.excerpt) + '</p>' +
          '<div style="font-size:12.5px;color:var(--ink-4)">' + esc(p.author) + ' · ' + esc(fmtDate(p.date)) + ' · ' + esc(p.read) + ' min read</div>' +
        '</div></a>';
    }).join('');

    grid.innerHTML = rest.map(function (p) {
      return '<a class="tcard rv in" href="/blog/' + postSlug(p) + '" style="display:flex;padding:0;overflow:hidden">' +
        '<div style="position:relative;height:158px;background:var(--paper-2)">' + imageTag(p, 'Post image') + '</div>' +
        '<div style="padding:20px;display:flex;flex-direction:column;flex:1">' +
          '<div style="display:flex;gap:6px;margin-bottom:11px"><span class="tag leaf">' + esc(p.cat) + '</span><span class="tag">' + esc(p.read) + ' min</span></div>' +
          '<h3 style="font-size:17px;line-height:1.3;margin-bottom:9px">' + esc(p.title) + '</h3>' +
          '<p style="font-size:13px;color:var(--ink-3);line-height:1.6;flex:1">' + esc(String(p.excerpt || '').slice(0, 132)) + '…</p>' +
          '<div style="font-size:11.5px;color:var(--ink-4);margin-top:14px;padding-top:13px;border-top:1px solid var(--line)">' +
            esc(p.author) + ' · ' + esc(fmtDate(p.date)) + '</div>' +
        '</div></a>';
    }).join('');

    empty.innerHTML = list.length ? '' :
      '<div style="text-align:center;padding:60px 20px;color:var(--ink-4)">' +
      '<i class="fa-solid fa-newspaper" style="font-size:34px;display:block;margin-bottom:14px;opacity:.4"></i>' +
      '<b style="display:block;color:var(--ink-2);margin-bottom:5px">' +
      (state.posts.length ? 'Nothing published in this category yet' : 'No published guides yet') + '</b>' +
      '<span style="font-size:13px">' + (state.posts.length ? 'Try another filter.' : 'New examiner guidance will appear here as soon as it is published.') + '</span></div>';
    updateHeroStats();
    /* The prototype hero counter captured its original hard-coded targets
       when pagefx initialised. Re-assert the live totals after that 2.1s
       animation window so the chrome cannot settle back to fixture numbers. */
    window.setTimeout(updateHeroStats, 2400);
  }

  function hideIndexForArticle() {
    document.querySelectorAll('header.pgx, .pgx-marq, .sec:not(#article)').forEach(function (el) {
      el.style.display = 'none';
    });
  }

  var allowedTags = {
    P: 1, BR: 1, STRONG: 1, EM: 1, U: 1, S: 1, B: 1, I: 1, A: 1, IMG: 1,
    H1: 1, H2: 1, H3: 1, H4: 1, UL: 1, OL: 1, LI: 1, BLOCKQUOTE: 1,
    CODE: 1, PRE: 1, TABLE: 1, THEAD: 1, TBODY: 1, TR: 1, TH: 1, TD: 1,
    FIGURE: 1, FIGCAPTION: 1, HR: 1,
  };

  function appendSanitizedChildren(source, target) {
    Array.prototype.forEach.call(source.childNodes, function (node) {
      if (node.nodeType === 3) {
        target.appendChild(document.createTextNode(node.nodeValue || ''));
        return;
      }
      if (node.nodeType !== 1) return;
      var tag = node.tagName.toUpperCase();
      if (!allowedTags[tag]) {
        /* Unknown wrappers are flattened rather than dropped so text content
           survives; script/style/iframe content is not in the API allowlist. */
        appendSanitizedChildren(node, target);
        return;
      }
      var el = document.createElement(tag.toLowerCase());
      if (tag === 'A') {
        var href = safeUrl(node.getAttribute('href'));
        if (href) el.setAttribute('href', href);
        if (node.getAttribute('title')) el.setAttribute('title', node.getAttribute('title'));
        if (node.getAttribute('target') === '_blank') {
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        }
      }
      if (tag === 'IMG') {
        var src = safeUrl(node.getAttribute('src'));
        if (!src) return;
        el.setAttribute('src', src);
        el.setAttribute('alt', node.getAttribute('alt') || '');
      }
      appendSanitizedChildren(node, el);
      target.appendChild(el);
    });
  }

  function sanitizeBodyHtml(html) {
    var template = document.createElement('template');
    template.innerHTML = String(html || '');
    var out = document.createElement('div');
    appendSanitizedChildren(template.content, out);
    return out.innerHTML;
  }

  function plainBodyToHtml(src) {
    return String(src || '').split(/\n\s*\n/).map(function (block) {
      var text = block.trim();
      if (!text) return '';
      if (/^##\s/.test(text)) return '<h2>' + esc(text.replace(/^##\s*/, '')) + '</h2>';
      if (/^[-·]\s/m.test(text)) {
        return '<ul>' + text.split(/\n/).map(function (line) {
          return line.replace(/^[-·]\s*/, '').trim();
        }).filter(Boolean).map(function (line) {
          return '<li>' + esc(line) + '</li>';
        }).join('') + '</ul>';
      }
      return '<p>' + esc(text).replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }

  function bodyHtml(body) {
    var src = String(body || '');
    return /<[a-z][\s\S]*>/i.test(src) ? sanitizeBodyHtml(src) : plainBodyToHtml(src);
  }

  function initials(name) {
    return String(name || 'Bloom').split(/\s+/).filter(Boolean).slice(0, 2).map(function (word) {
      return word.charAt(0).toUpperCase();
    }).join('') || 'B';
  }

  function setMeta(selector, attr, content) {
    if (!content) return;
    var el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      if (selector.indexOf('property=') >= 0) el.setAttribute('property', selector.match(/property="([^"]+)"/)[1]);
      else if (selector.indexOf('name=') >= 0) el.setAttribute('name', selector.match(/name="([^"]+)"/)[1]);
      document.head.appendChild(el);
    }
    el.setAttribute(attr, content);
  }

  function applyArticleSeo(post, heroUrl) {
    var title = (post.meta_title || post.title || 'Bloom guide') + ' — Bloom IELTS Academy';
    var description = post.meta_description || post.excerpt || stripHtml(post.body || '').slice(0, 160);
    var canonical = 'https://bloomielts.com/blog/' + postSlug(post);
    document.title = title;
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', post.meta_title || post.title || '');
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', canonical);
    setMeta('meta[property="og:type"]', 'content', 'article');
    if (heroUrl) setMeta('meta[property="og:image"]', 'content', heroUrl);
    setMeta('meta[name="twitter:title"]', 'content', post.meta_title || post.title || '');
    setMeta('meta[name="twitter:description"]', 'content', description);
    if (heroUrl) setMeta('meta[name="twitter:image"]', 'content', heroUrl);
    var canonicalEl = document.head.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', canonical);

    Array.prototype.forEach.call(document.head.querySelectorAll('script[data-bloom-live-article]'), function (old) {
      old.remove();
    });
    var ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.setAttribute('data-bloom-live-article', 'true');
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: description,
      image: heroUrl || undefined,
      datePublished: post.published_at || post.created_at || '',
      dateModified: post.updated_at || post.published_at || post.created_at || '',
      author: { '@type': 'Person', name: postAuthor(post) },
      publisher: { '@type': 'Organization', name: 'Bloom IELTS Academy' },
    });
    document.head.appendChild(ld);
  }

  function showArticleShell() {
    var art = document.getElementById('article');
    if (!art) return null;
    hideIndexForArticle();
    art.style.display = 'block';
    root.classList.remove('bloom-live-blog-loading');
    return art;
  }

  function renderArticle(post) {
    var art = showArticleShell();
    if (!art) return;
    var head = document.getElementById('artHead');
    var body = document.getElementById('artBody');
    var foot = document.getElementById('artFoot');
    if (!head || !body || !foot) return;

    var cat = postCategory(post);
    var author = postAuthor(post);
    var stamp = post.published_at || post.created_at || '';
    var read = estimateRead(post);
    var heroUrl = safeUrl(post.hero_url);
    var avatar = safeUrl(post.author_avatar_url);
    var avatarHtml = avatar
      ? '<img src="' + esc(avatar) + '" alt="' + esc(author) + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%">'
      : esc(initials(author));

    head.innerHTML =
      '<div class="eb">' + esc(cat) + '</div>' +
      '<h1 style="font-family:var(--display);font-size:40px;font-weight:800;letter-spacing:-1.4px;line-height:1.14;margin-bottom:16px">' + esc(post.title) + '</h1>' +
      '<p class="lead" style="margin-bottom:22px">' + esc(post.excerpt || '') + '</p>' +
      '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding-bottom:26px;border-bottom:1px solid var(--line);margin-bottom:30px">' +
        '<div style="width:40px;height:40px;border-radius:50%;overflow:hidden;background:linear-gradient(140deg,var(--leaf-700),var(--leaf-500));color:#fff;display:grid;place-items:center;font-size:12px;font-weight:800">' + avatarHtml + '</div>' +
        '<div><b style="font-size:13.5px;display:block">' + esc(author) + '</b>' +
          '<span style="font-family:var(--mono);font-size:11px;color:var(--ink-4)">' + esc(fmtDate(stamp)) + ' · ' + esc(read) + ' min read</span></div>' +
      '</div>' +
      (heroUrl ? '<div style="position:relative;aspect-ratio:16/9;border-radius:var(--r-lg);overflow:hidden;background:var(--paper-2);margin-bottom:30px">' +
        '<img src="' + esc(heroUrl) + '" alt="' + esc(post.title) + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block"></div>' : '');

    body.innerHTML = bodyHtml(post.body || post.excerpt || '');

    var related = Array.isArray(post.related_posts) ? post.related_posts.slice(0, 3).map(cardShape) : [];
    foot.innerHTML =
      ((post.tags && post.tags.length) ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:30px 0">' +
        post.tags.map(function (tag) { return '<span class="tag leaf">' + esc(tag) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="card" style="margin:34px 0;background:linear-gradient(135deg,var(--leaf-900),var(--leaf-700));border:none;color:#fff">' +
        '<div style="padding:28px 30px">' +
          '<div class="eb" style="color:var(--leaf-300)">Put it into practice</div>' +
          '<h3 style="font-family:var(--display);font-size:23px;font-weight:700;letter-spacing:-.6px;line-height:1.2">Reading about the band descriptors is not the same as being marked against them.</h3>' +
          '<p style="font-size:13.5px;color:rgba(255,255,255,.72);margin-top:10px;line-height:1.7">Take the free placement test and write one task. You will get a band for each criterion and a plan built from the result.</p>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">' +
            '<a class="btn btn-white" href="/login"><i class="fa-solid fa-clipboard-question"></i> Free placement test</a>' +
            '<a class="btn btn-line" href="/courses">See the courses</a>' +
          '</div></div></div>' +
      (related.length ? '<div style="margin-top:40px"><div class="eb">Keep reading</div>' +
        '<div style="display:grid;gap:11px;margin-top:14px">' + related.map(function (p) {
          return '<a href="/blog/' + postSlug(p) + '" style="display:flex;gap:13px;align-items:center;padding:15px 17px;border:1px solid var(--line);border-radius:var(--r);background:var(--surface);text-decoration:none">' +
            '<div style="width:32px;height:32px;flex:0 0 32px;border-radius:10px;background:var(--leaf-100);color:var(--leaf-700);display:grid;place-items:center;font-size:12px"><i class="fa-solid fa-book-open"></i></div>' +
            '<div style="flex:1;min-width:0"><b style="font-size:13.5px;color:var(--ink);display:block">' + esc(p.title) + '</b>' +
              '<span style="font-size:11.5px;color:var(--ink-4)">' + esc(p.cat) + '</span></div>' +
            '<i class="fa-solid fa-arrow-right" style="color:var(--line-2);font-size:11px"></i></a>';
        }).join('') + '</div></div>' : '');

    applyArticleSeo(post, heroUrl);

    try {
      fetch('/api/content/posts/' + encodeURIComponent(post.slug) + '/view', {
        method: 'POST',
        credentials: 'same-origin',
      }).catch(function () {});
    } catch (e) {}
  }

  function renderArticleMissing(networkError) {
    var art = showArticleShell();
    if (!art) return;
    var head = document.getElementById('artHead');
    var body = document.getElementById('artBody');
    var foot = document.getElementById('artFoot');
    if (!head || !body || !foot) return;
    head.innerHTML =
      '<h1 style="font-family:var(--display);font-size:34px;font-weight:800;letter-spacing:-1px">' +
      (networkError ? 'The guide could not be loaded.' : 'That guide is not here.') + '</h1>' +
      '<p class="lead">' + (networkError
        ? 'Please refresh the page in a moment.'
        : 'It may have been unpublished. Everything else is on the blog index.') + '</p>';
    body.innerHTML = '';
    foot.innerHTML = '';
    document.title = 'Guide not found — Bloom IELTS Academy';
  }

  function whenReady(callback) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', callback, { once: true });
    else callback();
  }

  if (articleMode) {
    fetchJson('/api/content/posts/' + encodeURIComponent(slug)).then(function (post) {
      whenReady(function () {
        canonicaliseLegacyUrl();
        renderArticle(post);
      });
    }).catch(function (err) {
      whenReady(function () {
        canonicaliseLegacyUrl();
        renderArticleMissing(!err || err.status !== 404);
      });
    });
  } else {
    var postsPromise = fetchAllPosts();
    var categoriesPromise = fetchJson('/api/content/blog/categories').catch(function () { return []; });
    Promise.all([postsPromise, categoriesPromise]).then(function (results) {
      var posts = results[0].filter(function (post) {
        return !post.status || post.status === 'published';
      }).sort(newestFirst).map(cardShape);
      state.posts = posts;
      state.categories = Array.isArray(results[1]) ? results[1] : [];
      whenReady(function () {
        renderIndex();
        root.classList.remove('bloom-live-blog-loading');
      });
    }).catch(function () {
      whenReady(function () {
        state.error = 'load';
        renderIndex();
        root.classList.remove('bloom-live-blog-loading');
      });
    });
  }
})();
