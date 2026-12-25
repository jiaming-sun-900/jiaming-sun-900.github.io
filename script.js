/* Theme toggle. The initial theme is set by an inline script in <head> so the
   page never paints in the wrong one; this only handles clicks afterwards.

   The switch itself is pure CSS: `body` transitions its background and text
   color at the same rate, so the two cross in the middle. */

(function () {
  var root = document.documentElement;
  var button = document.getElementById('theme-toggle');
  if (!button) return;

  function label() {
    button.setAttribute(
      'aria-label',
      root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    );
  }

  var chrome = document.querySelector('meta[name="theme-color"]');

  function apply(dark) {
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    // The browser chrome follows the page, not the operating system.
    if (chrome) chrome.content = dark ? '#1f1e1d' : '#f0eee6';
    label();
  }

  label();

  // A choice lasts until the page is refreshed. It is not stored on purpose.
  var chosen = false;
  button.addEventListener('click', function () {
    chosen = true;
    apply(root.dataset.theme !== 'dark');
  });

  // Follow the OS until the visitor makes a choice. Night still wins,
  // worked out afresh by the head script's function, not remembered from load.
  // Safari before 14 has only the older addListener.
  var system = matchMedia('(prefers-color-scheme: dark)');
  function follow(e) {
    if (chosen) return;
    apply(e.matches || window.isNight());
  }
  if (system.addEventListener) system.addEventListener('change', follow);
  else system.addListener(follow);
})();
