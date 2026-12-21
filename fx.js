/* 派手版の演出: 年末=金の粉がゆっくり舞う / 年始=金・白・ピンクの紙吹雪(切り替わりの瞬間に一斉に)
   動きを減らす設定の端末では止める */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* カウントダウンの数字が変わったら軽く弾ませる */
  [].forEach.call(document.querySelectorAll('[data-cd-t]'), function (box) {
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        var pk = (m.target.nodeType === 3 ? m.target.parentNode : m.target).closest('.pk');
        if (!pk) return;
        pk.classList.remove('tick'); void pk.offsetWidth; pk.classList.add('tick');
      });
    }).observe(box, { subtree: true, characterData: true, childList: true });
  });


  /* FVの上に金のリボンを吊るす(左右) */
  var RIB = '<svg viewBox="0 0 120 380" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#a8772a"/><stop offset=".35" stop-color="#f7e3a3"/><stop offset=".6" stop-color="#d4a447"/><stop offset="1" stop-color="#fff1c2"/></linearGradient></defs>' +
    '<path d="M40 0C52 40 14 58 30 92S88 120 70 160 12 190 34 230 96 252 74 292 26 330 50 378" fill="none" stroke="url(#rg)" stroke-width="9" stroke-linecap="round"/>' +
    '<path d="M86 0C94 28 70 44 82 70S112 92 100 120" fill="none" stroke="url(#rg)" stroke-width="6" stroke-linecap="round"/>' +
    '<rect x="8" y="128" width="10" height="5" rx="1" fill="#f4d683" transform="rotate(30 13 130)"/><rect x="96" y="196" width="10" height="5" rx="1" fill="#e0b04f" transform="rotate(-20 101 198)"/><rect x="14" y="300" width="9" height="5" rx="1" fill="#fff1bf" transform="rotate(50 18 302)"/></svg>';
  [].forEach.call(document.querySelectorAll('.fv'), function (fv, fi) {
    ['l', 'r'].forEach(function (side) {
      var d = document.createElement('span');
      d.className = 'streamer streamer--' + side;
      d.innerHTML = RIB.replace('id="rg"', 'id="rg' + side + fi + '"').replace(/url\(#rg\)/g, 'url(#rg' + side + fi + ')');
      fv.insertBefore(d, fv.firstChild);
    });
  });

  if (reduce) return;

  /* PC両脇にもキャンバスを置く */
  [].forEach.call(document.querySelectorAll('.rail'), function (r) {
    var c = document.createElement('canvas'); c.className = 'fx'; c.setAttribute('aria-hidden', 'true');
    r.style.isolation = 'isolate'; r.insertBefore(c, r.firstChild);
  });

  var GOLD = ['#fff1bf', '#f4d683', '#e0b04f', '#c99234'];
  var CONF = ['#f4d683', '#e0b04f', '#fff6dc', '#ffffff', '#ffb6c4'];
  var mode = document.body.classList.contains('is-ny') ? 'ny' : 'cd';
  var layers = [].map.call(document.querySelectorAll('canvas.fx'), function (c) { return { c: c, x: c.getContext('2d'), p: [], w: 0, h: 0 }; });
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  function make(L, burst) {
    var ny = mode === 'ny';
    return {
      x: burst ? L.w / 2 + rnd(-30, 30) : rnd(0, L.w),
      y: burst ? L.h * .28 : rnd(-L.h, L.h),
      vx: burst ? rnd(-4.5, 4.5) : rnd(-.25, .25),
      vy: burst ? rnd(-7, -2) : rnd(.35, ny ? 1.3 : .8),
      s: ny ? rnd(5, 10) : rnd(1, 2.8),
      r: rnd(0, 6.28), vr: rnd(-.12, .12),
      t: rnd(0, 6.28),
      col: ny ? CONF[(Math.random() * CONF.length) | 0] : GOLD[(Math.random() * GOLD.length) | 0],
      g: burst ? .12 : 0
    };
  }
  function size(L) {
    var r = L.c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return false;
    if (L.w !== r.width || L.h !== r.height) {
      L.w = r.width; L.h = r.height; L.c.width = r.width * d; L.c.height = r.height * d; L.x.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.round(r.width * r.height / (mode === 'ny' ? 5500 : 5200));
      L.p = []; for (var i = 0; i < Math.min(n, 140); i++) L.p.push(make(L));
    }
    return true;
  }
  function burst() {
    layers.forEach(function (L) { if (size(L)) for (var i = 0; i < 90; i++) L.p.push(make(L, true)); });
  }

  function frame() {
    layers.forEach(function (L) {
      if (!size(L)) return;
      var r = L.c.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var x = L.x, ny = mode === 'ny';
      x.clearRect(0, 0, L.w, L.h);
      L.p = L.p.filter(function (p) {
        p.vy += p.g; if (p.g) { p.vx *= .985; if (p.vy > 1.6) { p.g = 0; p.vy = 1.4; } }
        p.x += p.vx + (ny ? Math.sin(p.t) * .6 : 0); p.y += p.vy; p.r += p.vr; p.t += .03;
        if (p.y > L.h + 12) { if (p.g === 0 && L.p.length > 160) return false; p.y = -10; p.x = rnd(0, L.w); }
        x.globalAlpha = ny ? .95 : .45 + .55 * Math.abs(Math.sin(p.t * 2));
        x.fillStyle = p.col;
        if (ny) {
          x.save(); x.translate(p.x, p.y); x.rotate(p.r);
          x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * Math.abs(Math.cos(p.t * 3)) + 1);
          x.restore();
        } else {
          x.beginPath(); x.arc(p.x, p.y, p.s, 0, 6.28); x.fill();
        }
        return true;
      });
      x.globalAlpha = 1;
    });
    requestAnimationFrame(frame);
  }

  document.addEventListener('yunth:mode', function (e) {
    if (e.detail === mode) return;
    mode = e.detail;
    layers.forEach(function (L) { L.w = 0; });
    if (mode === 'ny') setTimeout(burst, 60);
  });
  if (mode === 'ny') setTimeout(burst, 300);
  requestAnimationFrame(frame);
})();
