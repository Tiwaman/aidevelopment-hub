(function () {
  var NUMBER_WORDS = [
    "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen",
    "Eighteen", "Nineteen", "Twenty",
  ];
  var UNCATEGORIZED = "Uncategorized";
  var NEW_DAYS = 14;
  var LINK_TYPES = [
    { id: "sub", label: "aidevelopment.in subdomain" },
    { id: "custom", label: "Custom domain" },
    { id: "vercel", label: "vercel.app" },
  ];
  var SORTS = ["order", "name", "newest"];
  var VIEWS = ["list", "grid"];

  // Icon tile colours: every pair is at least 4.5:1 (checked in test.js).
  var ICON_PALETTE = [
    { bg: "#1d4ed8", fg: "#ffffff" },
    { bg: "#0f766e", fg: "#ffffff" },
    { bg: "#b45309", fg: "#ffffff" },
    { bg: "#be123c", fg: "#ffffff" },
    { bg: "#6d28d9", fg: "#ffffff" },
    { bg: "#15803d", fg: "#ffffff" },
    { bg: "#0e7490", fg: "#ffffff" },
    { bg: "#c2410c", fg: "#ffffff" },
    { bg: "#374151", fg: "#ffffff" },
    { bg: "#fcd34d", fg: "#1f1500" },
  ];

  var GLYPHS = {
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    check: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5V8m0 8v1.5"/>',
    shirt: '<path d="M8 3 3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0Z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    gamepad: '<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10v5M5.5 12.5h5M15.5 11.5h.01M18 14h.01"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
    bars: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="8.5" r="1"/>',
  };
  var GLYPH_RULES = [
    [/recruit|hiring|career|job|work/i, "briefcase"],
    [/finance|money|ops|bank|pay|tax|invest/i, "coin"],
    [/productiv|tool|task|plan|manage/i, "check"],
    [/apparel|shop|store|fashion|retail|consumer|commerce/i, "shirt"],
    [/travel|trip|transport|map|hostel/i, "compass"],
    [/health|wellness|fitness|medical|care/i, "heart"],
    [/game|reward|fun|play|offer/i, "gamepad"],
    [/learn|educat|school|book|read/i, "book"],
    [/\bai\b|agent|automation|assistant/i, "spark"],
    [/data|analytic|report|metric|dashboard/i, "bars"],
  ];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function prettify(name) {
    return String(name || "")
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\b[a-z]/g, function (c) {
        return c.toUpperCase();
      });
  }

  function hashString(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function hostOf(url) {
    var m = /^https?:\/\/([^\/?#]+)/i.exec(url || "");
    return m ? m[1].toLowerCase() : "";
  }

  function linkType(url) {
    var host = hostOf(url);
    if (/(^|\.)aidevelopment\.in$/.test(host)) return "sub";
    if (/\.vercel\.app$/.test(host)) return "vercel";
    return "custom";
  }

  function initials(name) {
    var words = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return "?";
    if (words.length === 1) return words[0].charAt(0).toUpperCase();
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
  }

  function iconColors(slug) {
    return ICON_PALETTE[hashString(String(slug)) % ICON_PALETTE.length];
  }

  function glyphName(category) {
    for (var i = 0; i < GLYPH_RULES.length; i++) {
      if (GLYPH_RULES[i][0].test(category || "")) return GLYPH_RULES[i][1];
    }
    return "tag";
  }

  function glyphSvg(category) {
    return (
      '<svg class="glyph" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
      'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      GLYPHS[glyphName(category)] + "</svg>"
    );
  }

  function buildCard(p, o, now) {
    o = o || {};
    var name;
    if (o.title !== undefined || o.italic !== undefined) {
      name = ((o.title || "") + " " + (o.italic || "")).trim();
    } else {
      name = prettify(p.name || p.slug);
    }
    var created = p.createdAt || 0;
    return {
      slug: p.slug,
      url: p.url,
      host: hostOf(p.url),
      linkType: linkType(p.url),
      name: name,
      tagline: o.tagline || "",
      description: o.description || p.description || "A new piece, fresh out of the workshop.",
      status: o.status || "",
      cta: o.cta || "Open it",
      category: (o.category && String(o.category).trim()) || UNCATEGORIZED,
      tags: Array.isArray(o.tags) ? o.tags : [],
      order: typeof o.order === "number" ? o.order : Infinity,
      createdAt: created,
      isNew: !!now && created > 0 && now - created >= 0 && now - created < NEW_DAYS * 86400000,
    };
  }

  function mergeProjects(apiProjects, overrides, now) {
    overrides = overrides || {};
    var cards = [];
    (apiProjects || []).forEach(function (p) {
      var o = overrides[p.slug];
      if (o && o.hidden) return;
      cards.push(buildCard(p, o, now));
    });
    cards.sort(function (a, b) {
      if (a.order !== b.order) return a.order < b.order ? -1 : 1;
      return a.createdAt - b.createdAt;
    });
    return cards;
  }

  function searchHay(c) {
    return [c.name, c.slug, c.tagline, c.description, c.category, c.tags.join(" "), c.host]
      .join(" ")
      .toLowerCase();
  }

  function matches(c, hay, state) {
    if (state.cat && c.category !== state.cat) return false;
    if (state.link && c.linkType !== state.link) return false;
    var terms = String(state.q || "").toLowerCase().split(/\s+/).filter(Boolean);
    for (var i = 0; i < terms.length; i++) {
      if (hay.indexOf(terms[i]) === -1) return false;
    }
    return true;
  }

  function categoryList(cards) {
    var counts = {};
    cards.forEach(function (c) {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return Object.keys(counts)
      .sort(function (a, b) {
        if (a === UNCATEGORIZED) return 1;
        if (b === UNCATEGORIZED) return -1;
        return a.localeCompare(b);
      })
      .map(function (name) {
        return { name: name, count: counts[name] };
      });
  }

  function parseQuery(search) {
    var out = { q: "", cat: "", link: "", sort: "", view: "" };
    String(search || "").replace(/^\?/, "").split("&").forEach(function (pair) {
      if (!pair) return;
      var i = pair.indexOf("=");
      var k = i < 0 ? pair : pair.slice(0, i);
      var v = i < 0 ? "" : pair.slice(i + 1);
      try {
        v = decodeURIComponent(v.replace(/\+/g, " "));
      } catch (e) {
        return;
      }
      if (k === "q") out.q = v;
      else if (k === "cat") out.cat = v;
      else if (k === "link" && v !== "all") out.link = v;
      else if (k === "sort") out.sort = v;
      else if (k === "view") out.view = v;
    });
    if (!LINK_TYPES.some(function (t) { return t.id === out.link; })) out.link = "";
    if (SORTS.indexOf(out.sort) < 0) out.sort = "";
    if (VIEWS.indexOf(out.view) < 0) out.view = "";
    return out;
  }

  function serializeQuery(state) {
    var parts = [];
    if (state.q) parts.push("q=" + encodeURIComponent(state.q));
    if (state.cat) parts.push("cat=" + encodeURIComponent(state.cat));
    if (state.link) parts.push("link=" + encodeURIComponent(state.link));
    if (state.sort && state.sort !== "order") parts.push("sort=" + encodeURIComponent(state.sort));
    if (state.view && state.view !== "list") parts.push("view=" + encodeURIComponent(state.view));
    return parts.length ? "?" + parts.join("&") : "";
  }

  function summaryParts(state) {
    var parts = [];
    if (state.q) parts.push("“" + state.q + "”");
    if (state.cat) parts.push(state.cat);
    if (state.link) {
      var t = LINK_TYPES.filter(function (x) { return x.id === state.link; })[0];
      if (t) parts.push(t.label);
    }
    return parts;
  }

  // One markup serves both list and grid views (CSS decides the layout),
  // so there is a single item template: rowHtml (aliased as cardHtml).
  function rowHtml(c) {
    var ic = iconColors(c.slug);
    return (
      '<li class="row">' +
      '<span class="icon" style="--icon-bg:' + ic.bg + ";--icon-fg:" + ic.fg + '" aria-hidden="true">' +
      esc(initials(c.name)) + "</span>" +
      '<span class="row-name"><a class="row-link" href="' + esc(c.url) + '">' +
      '<span class="row-title">' + esc(c.name) + "</span></a>" +
      (c.isNew ? '<span class="new-tag">New</span>' : "") + "</span>" +
      '<span class="row-desc" title="' + esc(c.description) + '">' + esc(c.description) + "</span>" +
      '<span class="row-meta"><span class="row-cat">' + glyphSvg(c.category) + "<span>" + esc(c.category) + "</span></span>" +
      '<a class="row-host" href="' + esc(c.url) + '" aria-label="' + esc(c.cta + ": " + c.host) + '">' +
      "<span>" + esc(c.host) + '</span><span class="arrow" aria-hidden="true">↗</span></a></span>' +
      "</li>"
    );
  }

  function countText(n) {
    var word = n < NUMBER_WORDS.length ? NUMBER_WORDS[n] : String(n);
    return word + (n === 1 ? " experiment" : " experiments");
  }

  function getJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + " " + r.status);
      return r.json();
    });
  }

  function storedView() {
    try {
      var v = localStorage.getItem("hubView");
      return VIEWS.indexOf(v) >= 0 ? v : "";
    } catch (e) {
      return "";
    }
  }

  function storeView(v) {
    try {
      localStorage.setItem("hubView", v);
    } catch (e) {}
  }

  function mount(cards) {
    var $ = function (id) {
      return document.getElementById(id);
    };
    var rows = $("rows");
    var q = $("q");
    var linkSel = $("link");
    var sortSel = $("sort");
    var clear = $("clear");
    var countEl = $("result-count");
    var empty = $("empty");
    var chipsEl = $("chips");
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

    rows.innerHTML = cards.map(rowHtml).join("");
    var entries = [];
    var els = rows.children;
    cards.forEach(function (c, i) {
      entries.push({ card: c, el: els[i], hay: searchHay(c), i: i });
    });

    var cats = categoryList(cards);
    function chipHtml(name, label, count, glyph) {
      return (
        '<button type="button" class="chip" data-cat="' + esc(name) + '" aria-pressed="false">' +
        glyph + "<span>" + esc(label) + '</span><span class="chip-count">' + count + "</span></button>"
      );
    }
    chipsEl.innerHTML =
      chipHtml("", "All", cards.length, glyphSvg("")) +
      cats.map(function (c) {
        return chipHtml(c.name, c.name, c.count, glyphSvg(c.name));
      }).join("");
    var chipBtns = Array.prototype.slice.call(chipsEl.children);

    linkSel.innerHTML =
      '<option value="">All links</option>' +
      LINK_TYPES.map(function (t) {
        var n = cards.filter(function (c) {
          return c.linkType === t.id;
        }).length;
        return '<option value="' + t.id + '">' + esc(t.label) + " (" + n + ")</option>";
      }).join("");

    var state = parseQuery(location.search);
    if (!cats.some(function (c) { return c.name === state.cat; })) state.cat = "";
    var view = state.view || storedView() || "list";
    state.view = view;
    q.value = state.q;
    linkSel.value = state.link;
    sortSel.value = state.sort || "order";

    function setView(v) {
      rows.setAttribute("data-view", v);
      $("view-list").setAttribute("aria-pressed", v === "list" ? "true" : "false");
      $("view-grid").setAttribute("aria-pressed", v === "grid" ? "true" : "false");
    }

    function writeUrl() {
      if (window.history && history.replaceState) {
        history.replaceState(null, "", location.pathname + serializeQuery(state) + location.hash);
      }
    }

    function apply(save) {
      var shown = 0;
      entries.forEach(function (e) {
        var ok = matches(e.card, e.hay, state);
        e.el.hidden = !ok;
        if (ok) shown++;
      });
      var parts = summaryParts(state);
      countEl.textContent = shown + " of " + cards.length + (parts.length ? " · " + parts.join(" · ") : "");
      empty.hidden = shown !== 0;
      clear.hidden = !parts.length;
      chipBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-cat") === state.cat ? "true" : "false");
      });
      if (save) writeUrl();
    }

    function sortRows() {
      var key = sortSel.value;
      var list = entries.slice().sort(function (a, b) {
        if (key === "name") return a.card.name.localeCompare(b.card.name) || a.i - b.i;
        if (key === "newest") return b.card.createdAt - a.card.createdAt || a.i - b.i;
        return a.i - b.i;
      });
      var frag = document.createDocumentFragment();
      list.forEach(function (e) {
        frag.appendChild(e.el);
      });
      rows.appendChild(frag);
    }

    function clearAll() {
      state.q = "";
      state.cat = "";
      state.link = "";
      q.value = "";
      linkSel.value = "";
      apply(true);
    }

    q.addEventListener("input", function () {
      state.q = q.value;
      apply(true);
    });
    chipsEl.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest(".chip");
      if (!b) return;
      state.cat = b.getAttribute("data-cat");
      apply(true);
    });
    linkSel.addEventListener("change", function () {
      state.link = linkSel.value;
      apply(true);
    });
    sortSel.addEventListener("change", function () {
      state.sort = sortSel.value;
      sortRows();
      writeUrl();
    });
    clear.addEventListener("click", function () {
      clearAll();
      q.focus();
    });
    $("empty-clear").addEventListener("click", function () {
      clearAll();
      q.focus();
    });

    function chooseView(v) {
      if (v === state.view) return;
      state.view = v;
      storeView(v);
      writeUrl();
      if (reduce) {
        setView(v);
        return;
      }
      rows.classList.add("switching");
      setTimeout(function () {
        setView(v);
        rows.classList.remove("switching");
      }, 110);
    }
    $("view-list").addEventListener("click", function () {
      chooseView("list");
    });
    $("view-grid").addEventListener("click", function () {
      chooseView("grid");
    });

    function visibleLinks() {
      var out = [];
      for (var i = 0; i < rows.children.length; i++) {
        if (!rows.children[i].hidden) out.push(rows.children[i].querySelector(".row-link"));
      }
      return out;
    }

    document.addEventListener("keydown", function (ev) {
      var t = ev.target;
      var typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      if (ev.key === "/" && !typing && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
        ev.preventDefault();
        q.focus();
        q.select();
      } else if (ev.key === "Escape") {
        if (t === q) {
          if (q.value) {
            q.value = "";
            state.q = "";
            apply(true);
          } else q.blur();
        } else if (!typing && summaryParts(state).length) {
          clearAll();
        }
      } else if ((ev.key === "ArrowDown" || ev.key === "ArrowUp") && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
        var row = t && t.closest ? t.closest(".row") : null;
        if (!row && t !== q) return;
        var links = visibleLinks();
        if (!links.length) return;
        var idx = row ? links.indexOf(row.querySelector(".row-link")) : -1;
        var next;
        if (ev.key === "ArrowDown") next = links[idx + 1];
        else if (idx <= 0) {
          ev.preventDefault();
          q.focus();
          return;
        } else next = links[idx - 1];
        if (next) {
          ev.preventDefault();
          next.focus();
          if (next.scrollIntoView) next.scrollIntoView({ block: "nearest" });
        }
      }
    });

    setView(view);
    sortRows();
    $("toolbar").hidden = false;
    chipsEl.hidden = false;
    $("status").hidden = false;
    apply(false);

    if ("IntersectionObserver" in window && !reduce) {
      var batch = 0;
      var io = new IntersectionObserver(function (items) {
        var n = 0;
        items.forEach(function (it) {
          if (!it.isIntersecting) return;
          var el = it.target;
          io.unobserve(el);
          el.style.transitionDelay = Math.min(n++, 8) * 45 + "ms";
          el.classList.add("in");
          setTimeout(function () {
            el.classList.remove("pre", "in");
            el.style.transitionDelay = "";
          }, 900);
        });
        batch++;
      }, { rootMargin: "0px 0px -6% 0px" });
      entries.forEach(function (e) {
        e.el.classList.add("pre");
        io.observe(e.el);
      });
    }
  }

  function init() {
    if (!document.getElementById("rows")) return;
    Promise.all([
      getJson("/api/projects"),
      getJson("/projects.json").catch(function () {
        return {};
      }),
    ])
      .then(function (res) {
        if (!res[0] || !Array.isArray(res[0].projects)) throw new Error("bad response");
        var cards = mergeProjects(res[0].projects, res[1].overrides, Date.now());
        if (!cards.length) return;
        mount(cards);
        var count = document.getElementById("hero-count");
        if (count) count.textContent = countText(cards.length);
      })
      .catch(function () {});
  }

  var api = {
    prettify: prettify,
    hostOf: hostOf,
    linkType: linkType,
    initials: initials,
    iconColors: iconColors,
    ICON_PALETTE: ICON_PALETTE,
    glyphName: glyphName,
    mergeProjects: mergeProjects,
    searchHay: searchHay,
    matches: matches,
    categoryList: categoryList,
    parseQuery: parseQuery,
    serializeQuery: serializeQuery,
    summaryParts: summaryParts,
    rowHtml: rowHtml,
    cardHtml: rowHtml,
    countText: countText,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document !== "undefined") init();
})();
