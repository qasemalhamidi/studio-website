import { translations } from './i18n.js';

const root = document.documentElement;

// localStorage can throw (private mode, blocked storage), so wrap it.
function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key, value); } catch { /* keep working without it */ }
}

function initTheme() {
  const button = document.querySelector('#theme-toggle');
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = (theme) => {
    root.dataset.theme = theme;
    button.setAttribute('aria-pressed', String(theme === 'dark'));
  };

  apply(root.dataset.theme);
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(next);
    write('theme', next);
  });
  system.addEventListener('change', (event) => {
    if (!['light', 'dark'].includes(read('theme'))) apply(event.matches ? 'dark' : 'light');
  });
}

function applyLanguage(lang) {
  const text = translations[lang];
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = text[el.dataset.i18n];
  });
  document.querySelectorAll('[data-i18n-label]').forEach((el) => {
    el.setAttribute('aria-label', text[el.dataset.i18nLabel]);
  });
  // The button names the language you would switch to.
  const button = document.querySelector('#lang-toggle');
  button.textContent = lang === 'ar' ? 'English' : 'العربية';
  button.lang = lang === 'ar' ? 'en' : 'ar';
  document.dispatchEvent(new Event('langchange'));
}

function initLanguage() {
  applyLanguage(read('lang') === 'ar' ? 'ar' : 'en');
  document.querySelector('#lang-toggle').addEventListener('click', () => {
    const next = root.lang === 'ar' ? 'en' : 'ar';
    applyLanguage(next);
    write('lang', next);
  });
}

export function initCommon() {
  root.classList.add('js');
  initTheme();
  initLanguage();
}
