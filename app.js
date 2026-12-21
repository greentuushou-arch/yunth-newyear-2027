(function () {
  'use strict';

  /* ▼ 編集箇所 ─────────────────────────────────
     日時はすべて日本時間。終了は「その時刻ちょうどで終わり」(9:59まで → 10:00 と書く)
     1/1 0:00 を過ぎると年始版(HAPPY NEW YEAR)に自動で切り替わる
     確認用: ?now=2026-12-30T20:00 / ?now=2027-01-02T12:00 / ?now=2027-01-06T12:00 */
  var J = function (s) { return Date.parse(s + '+09:00'); };
  var T = {
    cdStart: J('2026-12-26T10:00'),  // ページ公開(年末の期間表示)
    ny: J('2027-01-01T00:00'),       // 年始版に切り替え
    end: J('2027-01-06T10:00'),      // 20%OFFクーポン・お年玉シートマスク 1/6 9:59 まで
    vcEnd: J('2027-01-05T10:00'),    // 生VC美白美容液のクーポン・お年玉は 1/5 9:59 まで
    omkEnd: J('2027-01-04T00:00'),   // 開運おみくじ 1/3 23:59 まで
    dealS: J('2026-12-28T10:00'),    // 楽天スーパーDEAL 12/28 10:00 〜
    dealE: J('2027-01-04T10:00')     //                 〜 1/4 9:59
  };

  /* クーポン獲得URL。空('')のあいだはボタンを押せない */
  var LINKS = { c20: '', fuku: '', boost: '', trial: '', diary: '' };

  var ITEM_URL = 'https://item.rakuten.co.jp/yunth/';
  var NOTE = '<p class="cp-note">※【公式】Yunth Store<span class="nw">楽天市場店で使用可能。</span></p>';
  var S1 = '<sup>※1</sup>', S2 = '<sup>※2</sup>', QD = '<sup>＊</sup>';

  /* 個別クーポン(写真つきの札) */
  var COUPONS = [
    { key: 'fuku', code: 'fukubukuro', name: 'Yunth 福袋 2027', off: ['35', '%'],
      s: J('2026-12-26T10:00'), e: J('2027-01-15T10:00'),
      plus: '12/31(木)までのご注文に開運おみくじを同梱(先着3,000名様)', plusEnd: J('2027-01-01T00:00') },
    { key: 'boost', code: 'yth-260', name: '美顔器 Deep Boost', off: ['7,809', '円'],
      s: J('2026-12-26T10:00'), e: J('2027-01-08T00:00'),
      plus: '生VC美白' + S1 + '美容液' + QD + '＋生VCシートマスク2枚＋化粧水ミニをセットでお届け',
      note: '※美顔器は1台です。' },
    { key: 'trial', code: 'y-101-p03', name: '生VC美白' + S1 + '美容液' + QD + ' お試しサイズ', off: ['50', '%'],
      lead: '新規購入者限定' }
  ];

  /* 対象商品。o = お得の内容(順に表示し、いま開催中か次に始まるものを出す)、m = お年玉シートマスク対象 */
  var C20 = { t: 'c20', s: T.ny, e: T.end };
  var DEAL20 = { t: 'deal', v: 20, s: T.dealS, e: T.dealE };
  var ITEMS = [
    ['10000000', '生VC美白' + S1 + '美容液' + QD + ' 1ml×28包', [{ t: 'c20', s: T.ny, e: T.vcEnd }, { t: 'deal', v: 20, s: T.vcEnd, e: T.end }], 'vc'],
    ['yb-116-001', '生VA美容液' + QD + ' 1ml×28包', [C20], 1],
    ['yb-125-001', '生AZ美容液 1g×28包', [C20], 1],
    ['yb-126-001', '生PDRN' + S2 + '美容液 1ml×28包', [C20], 1],
    ['ys-r184', '美顔器 Deep Boostセット', [C20], 1],
    ['500-08', '選べる楽天市場限定セット', [C20], 1],
    ['10000007', '生VC美白' + S1 + 'クリーム' + QD + ' 30g', [C20], 1],
    ['ys-r186', '生VC美白' + S1 + '化粧水' + QD + '＋リフィル2パック 大容量セット', [C20], 1],
    ['yb-115-001', '生VCホワイトクリアフォーム 120g', [C20], 1],
    ['yb-120-001', 'フュージョンクレンジング 120ml', [C20], 1],
    ['yb-117-001', '生VCホワイト乳液 75ml', [C20], 1],
    ['yb-113-001', '美白' + S1 + 'ハンドセラム 35g', [C20], 1],
    ['yb-114-001', '生VCリップ美容液', [C20], 1],
    ['yb-118-001', 'VAリンクルアイセラム 10ml', [C20], 1],
    ['yb-121-001', 'マルチスクエアシートマスク', [C20], 1],
    ['10000001', '美白' + S1 + 'シートマスク 22ml×6枚', [C20], 1],
    ['yb-127-001', 'ピュアマスク 大容量ボックスタイプ 28枚入り', [C20], 1],
    ['ys-r129', 'ピュアマスク 7枚入り 4袋/8袋セット', [C20], 1],
    ['pokemon', 'ポケモンパッケージ 美容液 1ml×28包', [C20], 0],
    ['toystory', 'トイ・ストーリー コラボ 美容液 1ml×28包', [C20], 0],
    ['111-01', '生VC美白' + S1 + '化粧水' + QD + ' 120ml', [DEAL20], 0],
    ['112', '生VCトーンアップUV 30g', [DEAL20], 0],
    ['yb-123-001', 'クッションファンデーション エアレス 15g', [DEAL20], 0],
    ['yb-119-001', '飲むビタミンC リポソーム', [{ t: 'deal', v: 50, s: T.dealS, e: T.dealE }], 0],
    ['ys-r157', '秋のときめきダイアリー 第二弾', [{ t: 'c57' }], 0]
  ];
  /* ▲ 編集箇所 ───────────────────────────────── */

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* 確認用の時刻ずらし(?now=…) */
  var q = new URLSearchParams(location.search);
  var shift = 0;
  if (q.get('now')) { var p = J(q.get('now')); if (!isNaN(p)) shift = p - Date.now(); }
  var now = function () { return Date.now() + shift; };

  var WK = ['日', '月', '火', '水', '木', '金', '土'];
  var pad = function (n) { return String(n).padStart(2, '0'); };
  /* 日本時間で「1/1(金)0:00」。end=true なら1分前(9:59 表記) */
  function fmt(ms, end) {
    var d = new Date(ms - (end ? 60000 : 0) + 9 * 3600000);
    return '<span class="d">' + (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + '</span><span class="w">(' + WK[d.getUTCDay()] + ')</span><span class="h">' + d.getUTCHours() + ':' + pad(d.getUTCMinutes()) + '</span>';
  }
  function span(s, e) { return '<span class="g">' + fmt(s) + '</span><span class="sep">〜</span><span class="g">' + fmt(e, true) + '</span>'; }
  function off(num, unit) {
    return '<span class="off"><b>' + num + '</b><span class="off__u"><i class="' + (unit === '円' ? 'y' : 'p') + '">' + unit + '</i><i class="o">OFF</i></span></span>';
  }
  function state(s, e) {
    var t = now();
    if (s && t < s) return 'soon';
    if (e && t >= e) return 'end';
    return 'on';
  }
  function badge(s, e) {
    var st = state(s, e);
    if (st === 'soon') return '<p class="st st--soon">' + fmt(s) + ' スタート</p>';
    if (st === 'end') return '<p class="st st--end">終了しました</p>';
    return '<p class="st st--on">開催中</p>';
  }
  function btn(key, s, e) {
    var st = state(s, e);
    if (st === 'end') return '';
    var ok = st === 'on' && LINKS[key];
    return '<a class="btn btn--cp' + (ok ? '' : ' is-off') + '"' + (ok ? ' href="' + LINKS[key] + '" target="_blank" rel="noopener"' : ' aria-disabled="true"') + '>クーポンを獲得する</a>';
  }

  /* ── 描画 ── */
  var mode = null;
  function render() {
    var t = now();
    mode = t < T.ny ? 'cd' : 'ny';
    document.body.classList.toggle('is-cd', mode === 'cd');
    document.body.classList.toggle('is-ny', mode === 'ny');
    document.dispatchEvent(new CustomEvent('yunth:mode', { detail: mode }));
    document.title = mode === 'cd' ? 'Yunth 2026 COUNTDOWN｜年末年始のお得' : 'Yunth 2027 HAPPY NEW YEAR｜新年のお得';

    $$('[data-off]').forEach(function (el) { var a = el.dataset.off.split(','); el.innerHTML = off(a[0], a[1]); });
    $$('[data-period="cd"]').forEach(function (el) { el.innerHTML = span(T.cdStart, T.ny); });
    $$('[data-period="ny"]').forEach(function (el) { el.innerHTML = span(T.ny, T.end); });
    $$('[data-period="gift"]').forEach(function (el) { el.innerHTML = span(T.ny, T.end); });
    $$('[data-period="omk"]').forEach(function (el) { el.innerHTML = span(T.ny, T.omkEnd); });
    $('[data-gift-pre]').textContent = mode === 'cd' ? '1/1 0:00 から' : 'お正月だけの';

    /* おみくじの期間: 開催中の行に印 */
    $$('.omk-pd [data-s]').forEach(function (r) {
      var st = state(J(r.dataset.s), J(r.dataset.e));
      r.className = 'is-' + st;
    });

    /* メインの20%OFFクーポン */
    $('[data-coupon="c20"]').innerHTML =
      '<div class="tk-top">' + badge(T.ny, T.end) +
        '<p class="tk-lb">対象商品に使える</p>' +
        '<p class="tk-v">' + off('20', '%') + '<span class="tk-w">クーポン<sup>※</sup></span></p>' +
      '</div><div class="tk-bot">' +
        '<p class="tk-dt">' + span(T.ny, T.end) + '</p>' +
        '<p class="tk-sub">生VC美白' + S1 + '美容液' + QD + 'は1/5(火)9:59まで</p>' + NOTE +
        btn('c20', T.ny, T.end) +
      '</div>';

    /* 個別クーポン */
    $('[data-coupons]').innerHTML = COUPONS.map(function (c) {
      return '<div class="tk tk--item">' +
        '<a class="tk-img" href="' + ITEM_URL + c.code + '/" target="_blank" rel="noopener"><img src="images/' + c.code + '.webp" width="600" height="600" alt="" loading="lazy"></a>' +
        '<div class="tk-r">' +
          (c.s ? badge(c.s, c.e) : '<p class="st st--on">' + c.lead + '</p>') +
          '<p class="tk-nm"><a href="' + ITEM_URL + c.code + '/" target="_blank" rel="noopener">' + c.name + '</a></p>' +
          '<p class="tk-v">' + off(c.off[0], c.off[1]) + '<span class="tk-w">クーポン<sup>※</sup></span></p>' +
          (c.s ? '<p class="tk-dt">' + span(c.s, c.e) + '</p>' : '') +
          (c.plus && !(c.plusEnd && now() >= c.plusEnd) ? '<p class="tk-plus">' + c.plus + '</p>' : '') +
          (c.note ? '<p class="tk-note">' + c.note + '</p>' : '') + NOTE +
          btn(c.key, c.s, c.e) +
        '</div></div>';
    }).join('');

    /* 対象商品 */
    $('[data-items]').innerHTML = ITEMS.map(function (it) {
      var o = it[2].filter(function (x) { return state(x.s, x.e) !== 'end'; })[0];
      var of;
      if (!o) of = '<span class="it-of is-end">終了しました</span>';
      else {
        var sd = new Date(o.s + 9 * 3600000), soon = state(o.s, o.e) === 'soon' ? '<small>' + (sd.getUTCMonth() + 1) + '/' + sd.getUTCDate() + 'から</small>' : '';
        var lb = o.t === 'c20' ? '20%OFFクーポン'
          : o.t === 'c57' ? '57%OFFクーポン'
          : '<small class="dl">楽天スーパーDEAL</small>ポイント' + o.v + '%還元';
        of = '<span class="it-of' + (soon ? ' is-soon' : '') + '">' + soon + lb + '</span>';
      }
      var mk = it[3] && state(T.ny, it[3] === 'vc' ? T.vcEnd : T.end) !== 'end' ? '<span class="mk">お年玉</span>' : '';
      return '<a class="it" href="' + ITEM_URL + it[0] + '/" target="_blank" rel="noopener">' +
        '<span class="it-img"><img src="images/' + it[0] + '.webp" width="600" height="600" alt="" loading="lazy">' + mk + '</span>' +
        of + '<span class="it-nm">' + it[1] + '</span></a>';
    }).join('');
  }

  /* ── カウントダウン(1秒ごと) ── */
  function tick() {
    var t = now();
    if ((t < T.ny ? 'cd' : 'ny') !== mode) render();
    var target = mode === 'cd' ? T.ny : T.end;
    var lb = mode === 'cd' ? '2027年まで あと' : '20%OFFクーポン終了まで あと';
    var left = target - t;
    var over = left <= 0;
    document.body.classList.toggle('is-over', mode === 'ny' && over);
    if (over) left = 0;
    var d = Math.floor(left / 864e5), h = Math.floor(left / 36e5) % 24, m = Math.floor(left / 6e4) % 60, s = Math.floor(left / 1e3) % 60;
    var cells = [[d, '日'], [pad(h), '時間'], [pad(m), '分'], [pad(s), '秒']];
    $$('[data-cd-t]').forEach(function (el) {
      if (!el.children.length) el.innerHTML = cells.map(function () { return '<span class="pk"><b></b><small></small></span>'; }).join('');
      cells.forEach(function (c, i) {
        var b = el.children[i].children[0];
        if (b.textContent !== String(c[0])) b.textContent = c[0];
        el.children[i].children[1].textContent = c[1];
      });
    });
    $$('[data-cd-lb]').forEach(function (el) { el.textContent = over ? '20%OFFクーポンは終了しました' : lb; });
    $$('[data-cd-mini]').forEach(function (el) { el.textContent = over ? '' : d + '日 ' + pad(h) + ':' + pad(m) + ':' + pad(s); });
  }

  render();
  tick();
  setInterval(tick, 1000);
  /* 期間の切り替わり(クーポン開始・終了)を反映 */
  setInterval(render, 60000);
})();
