(function () {
  "use strict";
  var root = document.documentElement, btn = document.getElementById("theme"),
      tc = document.querySelector('meta[name="theme-color"]');
  function isDark() {
    var t = root.getAttribute("data-theme");
    return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function sync() {
    var d = isDark();
    if (btn) btn.setAttribute("aria-pressed", d ? "true" : "false");
    if (tc) tc.setAttribute("content", d ? "#1B1A18" : "#FAF9F6");
  }
  try {
    var s = localStorage.getItem("qube-theme");
    if (s === "dark" || s === "light") root.setAttribute("data-theme", s);
  } catch (e) {}
  if (btn) btn.addEventListener("click", function () {
    var n = isDark() ? "light" : "dark";
    root.setAttribute("data-theme", n);
    try { localStorage.setItem("qube-theme", n); } catch (e) {}
    sync();
  });
  sync();
})();
