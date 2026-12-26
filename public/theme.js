(() => {
  const root = document.documentElement;
  const preference = matchMedia('(prefers-color-scheme: dark)');
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch { /* Storage may be disabled; the button still works on this page. */ }
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('#theme');
    const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : preference.matches;
    const update = () => button.setAttribute('aria-pressed', String(isDark()));
    button.hidden = false;
    update();
    preference.addEventListener('change', update);
    button.addEventListener('click', () => {
      root.dataset.theme = isDark() ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch { /* optional */ }
      update();
    });
  });
})();
