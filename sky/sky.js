/* The picture at the top of the page: a sky under a square grid, and in the
   middle the grid opens into a corridor with a card standing in it.

   Every line is computed from the width of the window, so the grid always lands
   on the card and the four walls always point at one vanishing point.

   Day is denim clouds; night (data-theme="dark") is the same grid over a planet
   at sunrise. Both pictures are in the page and styles.css fades between them.

   The first visit of the day opens with the grid drawing itself, one line at a
   time. After that the picture is simply there. Clicking it plays the opening
   again. Nobody who asks for less motion sees it. */

(function () {
  var sky = document.querySelector('.sky');
  if (!sky) return;
  var card = sky.querySelector('.sky-card');
  var base = sky.dataset.base || 'sky/';
  var NS = ' xmlns="http://www.w3.org/2000/svg"';
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var ending, born = performance.now();

  function n(v) { return +v.toFixed(1); }
  function seg(a, b, c, d) { return 'M' + n(a) + ' ' + n(b) + 'L' + n(c) + ' ' + n(d); }

  function measure() {
    var W = sky.clientWidth, H = sky.clientHeight;
    var C = +sky.dataset.cell || (W <= 700 ? 30 : 50);                       // one square
    var hw = C * (+sky.dataset.half || Math.min(8, Math.floor((W / 2 - C * 0.85) / C)));
    var hh = C * Math.floor((H / 2 - C * 0.75) / C);
    var s = 1 - Math.min(0.13, C / hw);                                     // how far back the card stands
    return { W: W, H: H, C: C, cx: W / 2, cy: H / 2, hw: hw, hh: hh, s: s };
  }

  function draw(opening) {
    var m = measure(), W = m.W, H = m.H, C = m.C, cx = m.cx, cy = m.cy, hw = m.hw, hh = m.hh, s = m.s;
    var x0 = cx - hw, x1 = cx + hw, y0 = cy - hh, y1 = cy + hh, x, y, k;
    function box(f) {
      return 'M' + n(cx - hw * f) + ' ' + n(cy - hh * f) + 'H' + n(cx + hw * f) + 'V' + n(cy + hh * f) + 'H' + n(cx - hw * f) + 'Z';
    }

    card.style.cssText = 'left:' + n(cx - hw * s) + 'px;top:' + n(cy - hh * s) + 'px;width:' + n(hw * s * 2) + 'px;height:' + n(hh * s * 2) + 'px';

    var xs = [], ys = [];
    for (x = cx % C; x < W; x += C) if (x > 0.5) xs.push(x);
    for (y = cy % C; y < H; y += C) if (y > 0.5) ys.push(y);

    // Walls: from each square on the edge of the opening toward the middle.
    // `to` is where they stop: at the card, or, while opening, at the vanishing point.
    function walls(to) {
      var d = '';
      for (var a = x0; a <= x1 + 0.1; a += C) d += seg(a, y0, cx + (a - cx) * to, cy - hh * to) + seg(a, y1, cx + (a - cx) * to, cy + hh * to);
      for (var b = y0 + C; b < y1 - 0.1; b += C) d += seg(x0, b, cx - hw * to, cy + (b - cy) * to) + seg(x1, b, cx + hw * to, cy + (b - cy) * to);
      return d;
    }

    // The clouds are wider than the window so they have somewhere to drift to.
    // The planet sits so its sun rises in the open space right of the card.
    var cw = Math.max(1560, W + 360), ch = cw * 450 / 1560;
    if (ch < H) { ch = H; cw = H * 1560 / 450; }
    var pw = Math.max(1800, W * 1.08) * (W <= 700 ? H / 450 : 1), ph = pw / 4;
    if (ph < H) { ph = H; pw = H * 4; }
    var px = Math.max(W - pw, Math.min(0, W - (W / 2 - hw) / 2 - pw * 0.86));
    // Written out each time rather than cloned with <use>: a clone does not hear
    // about data-theme, and showed daytime in the corridor at night. The negative
    // delay keeps the clouds where they were when one drawing replaces another.
    var since = ((performance.now() - born) / 1000).toFixed(2);
    function pictures() {
      return '<g><g class="night"><image href="' + base + 'dawn.webp" x="' + n(px) + '" y="' + n((H - ph) / 2) + '" width="' + n(pw) + '" height="' + n(ph) + '"/>' +
        '<image class="sunrise" href="' + base + 'sunrise.webp" x="' + n(px) + '" y="' + n((H - ph) / 2) + '" width="' + n(pw) + '" height="' + n(ph) + '"/></g>' +
        '<image class="day" href="' + base + 'day.webp" y="' + n((H - ch) / 2) + '" width="' + n(cw) + '" height="' + n(ch) + '" style="--drift:' + n(Math.min(260, cw - W)) + 'px;animation-delay:-' + since + 's"/></g>';
    }
    function wall(a, b, c, d) { return 'M' + n(a) + ' ' + n(b) + 'L' + n(c) + ' ' + n(d) + 'L' + n(cx) + ' ' + n(cy) + 'Z'; }
    var shade = '<path class="shade-top" d="' + wall(x0, y0, x1, y0) + '"/><path class="shade-side" d="' + wall(x0, y0, x0, y1) + wall(x1, y0, x1, y1) + '"/><path class="shade-floor" d="' + wall(x0, y1, x1, y1) + '"/>';

    var out = '<svg' + NS + ' width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><defs><clipPath id="sky-open"><path d="' + box(1) + '"/></clipPath></defs>' + pictures();

    if (!opening) {
      var d = box(1) + walls(s);
      xs.forEach(function (a) { d += a <= x0 + 0.1 || a >= x1 - 0.1 ? seg(a, 0, a, H) : seg(a, 0, a, y0) + seg(a, y1, a, H); });
      ys.forEach(function (b) { d += b <= y0 + 0.1 || b >= y1 - 0.1 ? seg(0, b, W, b) : seg(0, b, x0, b) + seg(x1, b, W, b); });
      out += '<g clip-path="url(#sky-open)">' + shade + '</g><path class="lines" d="' + d + '"/>';
    } else {
      var inner = '';
      for (x = x0 + C; x < x1 - 0.1; x += C) inner += seg(x, y0, x, y1);
      for (y = y0 + C; y < y1 - 0.1; y += C) inner += seg(x0, y, x1, y);
      var rings = '';
      for (k = 1; k <= 14; k++) rings += box(1 / (1 + k * (1 / s - 1)));
      function line(p, delay, time) { return '<path class="line" pathLength="1" d="' + p + '" style="animation-delay:' + delay.toFixed(2) + 's;animation-duration:' + time + 's"/>'; }
      var stepX = 1.75 / xs.length, stepY = 1.5 / ys.length;
      out += '<rect class="paper" width="' + W + '" height="' + H + '"/><g class="lines">' +
        xs.map(function (a, i) { return line(seg(a, 0, a, H), 0.45 + i * stepX, 0.55); }).join('') +
        ys.map(function (b, i) { return line(seg(0, b, W, b), 0.45 + i * stepY, 0.85); }).join('') + '</g>' +
        '<g class="corridor"><g clip-path="url(#sky-open)">' + pictures() + shade + '<path class="lines" d="' + walls(0) + rings + '"/>' +
        '<g class="far" style="transform-origin:' + n(cx) + 'px ' + n(cy) + 'px"><g clip-path="url(#sky-open)">' + pictures() + '</g><path class="lines" d="' + inner + box(1) + '"/></g></g>' +
        '<path class="lines edge" d="' + box(1) + '"/></g>';
    }
    out += '</svg>';

    var old = sky.querySelector('svg.view');
    if (old) old.remove();
    sky.insertAdjacentHTML('afterbegin', out.replace('<svg', '<svg class="view"'));
    clearTimeout(ending);
    document.documentElement.classList.remove('sky-waits');
    sky.classList.toggle('is-opening', opening);
    // When the opening is over, swap in the plain drawing: same picture, far
    // fewer parts, and nothing left to animate but the clouds.
    if (opening) ending = setTimeout(function () { draw(false); }, 5200);
  }

  function open() {
    if (calm.matches) return draw(false);
    sky.classList.remove('is-opening');
    void sky.offsetWidth;                                   // so the card's animation starts over too
    draw(true);
  }

  var today = new Date().toDateString(), seen = null;
  try { seen = localStorage.getItem('sky'); localStorage.setItem('sky', today); } catch (e) {}
  if (seen === today || sky.dataset.still !== undefined) draw(false); else open();

  sky.addEventListener('click', function (e) { if (!e.target.closest('.sky-card')) open(); });

  var width = sky.clientWidth, later;
  addEventListener('resize', function () {
    if (sky.clientWidth === width) return;                  // a phone's address bar only changes the height
    width = sky.clientWidth;
    clearTimeout(later);
    later = setTimeout(function () { draw(false); }, 60);
  });
})();
