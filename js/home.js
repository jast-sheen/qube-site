
(function () {
  var root = document.documentElement;
  var btn = document.getElementById('theme');
  try { var saved = localStorage.getItem('qube-theme'); if (saved) root.setAttribute('data-theme', saved); } catch (e) {}
  btn.addEventListener('click', function () {
    var cur = root.getAttribute('data-theme');
    if (!cur) cur = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
    var next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('qube-theme', next); } catch (e) {}
  });
})();

// الإصدارات من GitHub Releases: تظهر الجديدة تلقائياً
fetch('https://api.github.com/repos/jast-sheen/qube-site/releases?per_page=30')
  .then(function (r) { return r.ok ? r.json() : null; })
  .then(function (list) {
    if (!list) return;
    var box = document.getElementById('vlist'), latest = null;
    list.filter(function (r) { return !r.draft && !r.prerelease; })
      .sort(function (a, b) { return b.tag_name.localeCompare(a.tag_name, 'en', { numeric: true }); })
      .forEach(function (r) {
        var v = r.tag_name.replace(/^v/i, '');
        var apk = (r.assets || []).filter(function (x) { return /\.apk$/i.test(x.name); })[0];
        if (!apk) return;
        if (!latest) latest = { v: v, url: apk.browser_download_url };
        var row = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'), a = document.createElement('a');
        row.className = 'ver'; row.dataset.v = v;
        b.dir = 'ltr'; b.textContent = 'v' + v;
        s.textContent = new Date(r.published_at).toLocaleDateString('ar-u-nu-latn') + ' · ' + (apk.size / 1048576).toFixed(1) + ' ميغابايت';
        a.className = 'btn btn-ghost'; a.href = apk.browser_download_url; a.textContent = 'تحميل';
        row.append(b, s, a);
        var old = box.querySelector('[data-v="' + CSS.escape(v) + '"]');
        if (old) old.remove();
        box.append(row);
      });
    Array.from(box.children)
      .sort(function (a, b) { return b.dataset.v.localeCompare(a.dataset.v, 'en', { numeric: true }); })
      .forEach(function (e) { box.append(e); });
    if (!latest) return;
    document.querySelector('[data-dl]').href = latest.url;
    document.querySelectorAll('.capsule .latin, .band p .latin').forEach(function (e) { e.textContent = latest.v; });
  }).catch(function () {});


document.addEventListener('pointermove', function (e) {
  var c = e.target.closest && e.target.closest('.cell,.glass,.step');
  if (!c) return;
  var r = c.getBoundingClientRect();
  c.style.setProperty('--x', e.clientX - r.left + 'px');
  c.style.setProperty('--y', e.clientY - r.top + 'px');
});

// ظهور العناصر عند التمرير
(function () {
  if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add('in'); io.unobserve(el);
      // نزيل الأصناف بعد الحركة كي تبقى تأثيرات المؤشر
      setTimeout(function () { el.classList.remove('rv', 'in'); el.style.transitionDelay = ''; }, 1300);
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.sec-head,.cell,.glass,.step,.ext,.band,details,.statement p').forEach(function (el) {
    el.style.transitionDelay = Array.prototype.indexOf.call(el.parentNode.children, el) % 5 * 90 + 'ms';
    el.classList.add('rv'); io.observe(el);
  });
})();
