/* 百寺行记 · 页面逻辑（原生 JS，无依赖） */
(function () {
  "use strict";

  var SITE = window.SITE || {};
  var POSTS = window.POSTS || [];

  function $(sel, root) { return (root || document).querySelector(sel); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function icon(name) {
    return '<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#' + name + '"></use></svg>';
  }

  function fmtDate(iso) {
    var p = String(iso || "").split("-");
    return p.length === 3
      ? p[0] + " 年 " + Number(p[1]) + " 月 " + Number(p[2]) + " 日"
      : (iso || "");
  }

  function sortedPosts() {
    return POSTS.slice().sort(function (a, b) {
      return String(b.date).localeCompare(String(a.date));
    });
  }

  /* 把 assets/js/config.js 里的站点信息填进页面 */
  function applySite() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-site]"), function (el) {
      var v = SITE[el.getAttribute("data-site")];
      if (v != null) el.textContent = v;
    });
    var y = $("#footer-year");
    if (y) y.textContent = new Date().getFullYear();
    if (SITE.name) document.title = document.title.replace("百寺行记", SITE.name);
  }

  /* ── 首页 ── */
  function renderIndex() {
    var grid = $("#post-grid");
    if (!grid) return;

    var posts = sortedPosts();
    var total = Number(SITE.total) || 100;
    var n = Math.min(posts.length, total);

    var cur = $("#progress-current");
    if (cur) cur.textContent = n;
    var fill = $("#progress-fill");
    if (fill) fill.style.width = Math.min(100, n / total * 100) + "%";
    var meter = $(".progress-bar");
    if (meter) {
      meter.setAttribute("aria-valuemax", total);
      meter.setAttribute("aria-valuenow", n);
    }
    var note = $("#progress-note");
    if (note) {
      note.textContent = n === 0
        ? "旅程尚未开始，第一座寺庙在等你。"
        : (n >= total ? total + " 座达成。下一段路，慢慢走。" : "还有 " + (total - n) + " 座，不急。");
    }

    var featured = $("#featured-post");
    if (featured && posts.length) {
      var latest = posts[0];
      if (latest.cover) {
        var art = '<img class="hero-art" src="' + esc(latest.cover) + '" alt="" fetchpriority="high">';
        if (latest.coverThumb) {
          art = '<picture><source media="(max-width: 700px)" srcset="' +
            esc(latest.coverThumb) + '">' + art + '</picture>';
        }
        $(".hero").insertAdjacentHTML("afterbegin", art);
      }
      featured.innerHTML = '<a class="featured-link" href="post.html?slug=' + encodeURIComponent(latest.slug) + '">' +
        '<span class="featured-copy"><span class="featured-meta">' + icon("pin") +
        '最新行记 · ' + esc(latest.city || latest.country) + '</span>' +
        '<span class="featured-title">' + esc(latest.title || latest.temple) + '</span></span>' +
        '<span class="featured-arrow">' + icon("arrow") + '</span></a>';
    }

    function showPosts(country) {
      var visible = country ? posts.filter(function (p) { return p.country === country; }) : posts;
      grid.innerHTML = visible.map(cardHTML).join("") || '<p class="empty">行记还未写下，旅程正要开始。</p>';
      var count = $("#post-count");
      if (count) count.textContent = (country ? country + " · " : "") + visible.length + " 篇行记";
    }

    var chips = $("#country-chips");
    if (chips) {
      var counts = {};
      posts.forEach(function (p) { counts[p.country] = (counts[p.country] || 0) + 1; });
      chips.innerHTML = '<button type="button" class="chip" aria-pressed="true" data-country="">全部 <i>' + posts.length + '</i></button>' + Object.keys(counts)
        .sort(function (a, b) { return counts[b] - counts[a]; })
        .map(function (k) {
          return '<button type="button" class="chip" aria-pressed="false" data-country="' + esc(k) + '">' + esc(k) + "<i>" + counts[k] + "</i></button>";
        })
        .join("");
      chips.addEventListener("click", function (event) {
        var button = event.target.closest("button[data-country]");
        if (!button) return;
        Array.prototype.forEach.call(chips.querySelectorAll("button"), function (item) {
          item.setAttribute("aria-pressed", item === button ? "true" : "false");
        });
        showPosts(button.getAttribute("data-country"));
      });
    }

    showPosts("");
  }

  function cardHTML(p) {
    var coverSource = p.coverThumb || p.cover;
    var cover = coverSource
      ? '<img src="' + esc(coverSource) + '" alt="' + esc(p.temple || "") + '" loading="lazy" decoding="async">'
      : '<div class="cover-fallback"><span>' + esc((p.temple || "寺").charAt(0)) + "</span></div>";
    return '<a class="card" href="post.html?slug=' + encodeURIComponent(p.slug) + '">' +
      '<div class="card-cover">' + cover + "</div>" +
      '<div class="card-body">' +
      '<p class="card-meta"><span>' + icon("pin") + esc([p.country, p.city].filter(Boolean).join(" · ")) +
      '</span><time datetime="' + esc(p.date) + '">' + esc((p.date || "").replace(/-/g, ".")) + '</time></p>' +
      "<h3>" + esc(p.title || p.temple) + "</h3>" +
      '<p class="card-excerpt">' + esc(p.excerpt || "") + "</p>" +
      '<span class="card-read">读行记' + icon("arrow") + '</span>' +
      "</div></a>";
  }

  /* ── 下一程 ── */
  function renderWishlist() {
    var list = $("#wishlist-list");
    if (!list) return;

    var note = $("#wishlist-note");
    if (!Array.isArray(window.TEMPLE_WISHLIST)) {
      note.textContent = "清单暂时无法加载。请刷新页面重试。";
      note.hidden = false;
      return;
    }

    var rows = window.TEMPLE_WISHLIST.map(function (entry) {
      if (!entry || !entry.temple || typeof entry.url !== "string" || !entry.url.trim()) return "";
      var url;
      try {
        url = new URL(entry.url, document.baseURI);
      } catch {
        return "";
      }
      if (url.protocol !== "https:" && url.protocol !== "http:") return "";

      var place = [entry.country, entry.city].filter(Boolean).join(" · ");
      var source = entry.source || (/(^|\.)wikipedia\.org$/.test(url.hostname) ? "维基百科" : "寺庙介绍");
      return '<li><a class="wishlist-link" href="' + esc(url.href) + '">' +
        '<span class="wishlist-detail"><span class="wishlist-name">' + esc(entry.temple) + '</span>' +
        (place ? '<span class="wishlist-place">' + esc(place) + '</span>' : '') + '</span>' +
        '<span class="wishlist-source">' + esc(source) + icon("arrow") + '</span></a></li>';
    }).join("");
    list.innerHTML = rows;
    list.hidden = !rows;
    note.hidden = Boolean(rows);
  }

  /* ── 文章页 ── */
  function renderPost() {
    if (!$("#post-article")) return;

    var slug = new URLSearchParams(location.search).get("slug");
    var posts = sortedPosts();
    var idx = -1;
    for (var i = 0; i < posts.length; i++) {
      if (posts[i].slug === slug) { idx = i; break; }
    }

    if (!slug || idx < 0) {
      $("#post-article").hidden = true;
      var box = $("#post-error");
      box.hidden = false;
      box.innerHTML = "<h1>这篇行记暂未找到</h1><p>链接可能有误，回到列表再找找吧。</p>" +
        "<p><a href=\"index.html\">← 回到行记列表</a></p>";
      $(".post-wrap").appendChild(box);
      return;
    }

    var p = posts[idx];
    document.title = (p.temple || p.title) + " · " + (SITE.name || "百寺行记");

    $("#post-header").innerHTML =
      "<h1>" + esc(p.title || p.temple) + "</h1>" +
      '<p class="post-meta">' + fmtDate(p.date) +
      (p.country ? " · " + esc(p.country) + (p.city ? " " + esc(p.city) : "") : "") +
      (p.tags && p.tags.length ? " · " + p.tags.map(esc).join(" / ") : "") +
      "</p>";

    fetch("content/posts/" + encodeURIComponent(slug) + ".md")
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .then(function (md) {
        var html = window.marked
          ? window.marked.parse(md, { gfm: true, breaks: true })
          : "<pre>" + esc(md) + "</pre>";
        var content = $("#post-content");
        var template = document.createElement("template");
        template.innerHTML = html;
        // 在插入正文之前设置加载属性，避免浏览器立即请求所有图片。
        template.content.querySelectorAll("img").forEach(function (img, index) {
          if (index > 0 && !img.hasAttribute("loading")) img.loading = "lazy";
          if (!img.hasAttribute("decoding")) img.decoding = "async";
          img.addEventListener("load", updateReading, { once: true });
        });
        content.replaceChildren(template.content);
        content.setAttribute("aria-busy", "false");
        var end = document.createElement("div");
        end.className = "end-seal";
        end.textContent = "完";
        $("#post-article").appendChild(end);
        updateReading();
      })
      .catch(function (e) {
        $("#post-content").setAttribute("aria-busy", "false");
        $("#post-content").innerHTML = '<p class="fetch-error" role="alert">这篇行记暂时没能打开。请检查网络后重试。</p><button class="retry-button" type="button">重新加载</button>';
        $(".retry-button").addEventListener("click", function () { location.reload(); });
      });

    var prev = posts[idx + 1] || null;   /* 更早一篇 */
    var next = idx > 0 ? posts[idx - 1] : null; /* 更晚一篇 */
    $("#post-neighbors").innerHTML =
      (prev
        ? '<a class="neighbor" href="post.html?slug=' + encodeURIComponent(prev.slug) +
          '"><span>更早一篇</span><em>' + esc(prev.temple || prev.title) + "</em></a>"
        : "<span></span>") +
      (next
        ? '<a class="neighbor next" href="post.html?slug=' + encodeURIComponent(next.slug) +
          '"><span>更晚一篇</span><em>' + esc(next.temple || next.title) + "</em></a>"
        : "<span></span>");

    window.addEventListener("scroll", updateReading, { passive: true });
    window.addEventListener("resize", updateReading);
    updateReading();
  }

  function updateReading() {
    var bar = $("#reading-progress");
    if (!bar) return;
    var el = document.documentElement;
    var max = el.scrollHeight - el.clientHeight;
    bar.style.width = (max > 0 ? (el.scrollTop / max) * 100 : 100) + "%";
  }

  applySite();
  renderIndex();
  renderWishlist();
  renderPost();
})();
