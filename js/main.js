(function () {
  "use strict";

  var q = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var $ = function (id) { return document.getElementById(id); };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- عرض البيانات (يُعاد استدعاؤها بعد جلب GitHub) ---------- */
  function render() {
    q(".ver").forEach(function (e) { e.textContent = QUBE.version; });

    // أزرار التحميل
    q(".dl").forEach(function (a) {
      var lbl = a.querySelector(".lbl");
      if (!a.dataset.label) a.dataset.label = lbl.textContent;
      if (QUBE.apk) {
        a.href = QUBE.apk;
        a.setAttribute("download", "");
        a.removeAttribute("aria-disabled");
        lbl.textContent = a.dataset.label;
      } else {
        a.href = "#";
        a.removeAttribute("download");
        a.setAttribute("aria-disabled", "true");
        lbl.textContent = a.classList.contains("mini") ? "قريبًا" : "التحميل قريبًا";
      }
    });
    var msg = $("dlmsg");
    if (msg) msg.textContent = QUBE.apk ? "" : "رابط التحميل قيد الإعداد.";
    var bar = $("bar");
    if (bar) bar.hidden = !QUBE.apk;

    // الروابط الاختيارية
    q("[data-l]").forEach(function (a) {
      var u = QUBE[a.getAttribute("data-l")];
      if (u) a.href = u;
      a.hidden = !u;
    });

    // تفاصيل الإصدار
    var rows = [
      ["الإصدار", QUBE.version],
      ["حجم الملف", QUBE.size],
      ["المتطلبات", QUBE.android ? "أندرويد " + QUBE.android + " أو أحدث" : ""],
      ["SHA-256", QUBE.sha256, true]
    ];
    var dl = $("reldl"), extra = 0;
    dl.textContent = "";
    rows.forEach(function (r, i) {
      if (!r[1]) return;
      var row = document.createElement("div"),
          dt = document.createElement("dt"),
          dd = document.createElement("dd"),
          val = dd;
      dt.textContent = r[0];
      if (r[2]) { val = document.createElement("code"); dd.appendChild(val); }
      val.textContent = r[1];
      row.appendChild(dt); row.appendChild(dd); dl.appendChild(row);
      if (i > 0) extra++;
    });
    $("rel").hidden = !extra;
    $("shahint").hidden = !QUBE.sha256;
  }

  q(".dl").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (a.getAttribute("aria-disabled") === "true") e.preventDefault();
    });
  });

  /* ---------- جلب آخر إصدار من GitHub Releases ---------- */
  function fmtSize(b) {
    var m = b / 1048576;
    return (m < 10 ? m.toFixed(1) : Math.round(m)) + " ميغابايت";
  }
  function pick(j) {
    var a = (j.assets || []).filter(function (x) { return /\.apk$/i.test(x.name); })[0];
    if (!a) return null;
    return {
      apk: a.browser_download_url,
      version: String(j.tag_name || "").replace(/^v/i, ""),
      size: a.size ? fmtSize(a.size) : "",
      sha256: a.digest && /^sha256:/.test(a.digest) ? a.digest.slice(7) : "",
      changelog: j.html_url || ""
    };
  }
  function apply(d) {
    QUBE.apk = d.apk;
    if (d.version) QUBE.version = d.version;
    if (d.size) QUBE.size = d.size;
    if (d.sha256) QUBE.sha256 = d.sha256;
    if (!QUBE.changelog && d.changelog) QUBE.changelog = d.changelog;
    if (!QUBE.repo) QUBE.repo = "https://github.com/" + QUBE.github;
    render();
  }
  function fromGitHub() {
    if (!QUBE.github || !window.fetch) return;
    var key = "qube-rel:" + QUBE.github, cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(key)); } catch (e) {}
    if (cached && Date.now() - cached.t < 600000) { apply(cached.d); return; }
    fetch("https://api.github.com/repos/" + QUBE.github + "/releases/latest",
          { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var d = pick(j);
        if (!d) return;
        try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
        apply(d);
      })
      .catch(function () { /* نبقى على البيانات اليدوية */ });
  }

  /* ---------- المنصة: آيفون أو حاسوب ---------- */
  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua);
  var canShare = !!navigator.share && (ios || /Mobi/i.test(ua));
  if (!android) {
    $("platmsg").textContent = ios
      ? "تفتح الصفحة من آيفون، وQUBE متاح لأندرويد فقط حاليًا. افتحها من هاتف أندرويد لتحميله."
      : "لتثبيت QUBE افتح هذه الصفحة من هاتف أندرويد، أو أرسل رابطها إلى هاتفك.";
    $("plat").hidden = false;
    $("copy").textContent = canShare ? "مشاركة رابط الصفحة" : "نسخ رابط الصفحة";
  }
  $("copy").addEventListener("click", function () {
    var b = this, url = location.href.split("#")[0];
    var old = b.dataset.t || (b.dataset.t = b.textContent);
    function done(t) { b.textContent = t; setTimeout(function () { b.textContent = old; }, 2200); }
    if (canShare) { navigator.share({ url: url, title: "QUBE" }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { done("تم النسخ"); }, function () { done("تعذّر النسخ"); });
    } else { done("انسخ الرابط من شريط العنوان"); }
  });

  /* ---------- شريط التحميل الثابت على الجوال ---------- */
  var bar = $("bar"), heroBtn = q(".hero .btn")[0], ctaBtn = q(".cta .btn")[0];
  if (bar && heroBtn && "IntersectionObserver" in window) {
    var passed = false, ctaSeen = false;
    var upd = function () { bar.classList.toggle("show", passed && !ctaSeen); };
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { passed = !e.isIntersecting && e.boundingClientRect.top < 0; upd(); });
    }).observe(heroBtn);
    if (ctaBtn) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { ctaSeen = e.isIntersecting; upd(); });
      }).observe(ctaBtn);
    }
  }

  /* ---------- ظهور تدريجي للأقسام ---------- */
  if ("IntersectionObserver" in window && !calm) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    q("section h2, .f, .steps li, .note:not(.plat), .rel, details, .shots, .cmp > div, .cta .btn").forEach(function (el) {
      var sib = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(sib, 5) * 60 + "ms";
      el.classList.add("rv");
      io.observe(el);
    });
  }

  /* ---------- الوضع الفاتح/الداكن ---------- */
  var root = document.documentElement, btn = $("theme"),
      tc = document.querySelector('meta[name="theme-color"]');
  function isDark() {
    var t = root.getAttribute("data-theme");
    return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function sync() {
    var d = isDark();
    btn.setAttribute("aria-pressed", d ? "true" : "false");
    tc.setAttribute("content", d ? "#1B1A18" : "#FAF9F6");
  }
  try {
    var s = localStorage.getItem("qube-theme");
    if (s === "dark" || s === "light") root.setAttribute("data-theme", s);
  } catch (e) {}
  btn.addEventListener("click", function () {
    var n = isDark() ? "light" : "dark";
    root.setAttribute("data-theme", n);
    try { localStorage.setItem("qube-theme", n); } catch (e) {}
    sync();
  });
  sync();

  /* ---------- بدء ---------- */
  render();
  fromGitHub();
})();
