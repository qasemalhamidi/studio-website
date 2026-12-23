import { initCommon } from './common.js';

const tabs = [...document.querySelectorAll('[role="tab"]')];
const ids = tabs.map((tab) => tab.getAttribute('aria-controls'));

function select(id) {
  tabs.forEach((tab, i) => {
    const active = ids[i] === id;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1; // only the active tab is in the Tab order
    document.getElementById(ids[i]).hidden = !active;
  });
}

// The hash is the single source of truth. Other hashes (the skip link) change nothing.
function syncWithHash() {
  const hash = location.hash.slice(1);
  if (ids.includes(hash)) select(hash);
  else if (!hash) select(ids[0]);
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => { location.hash = ids[index]; });
  tab.addEventListener('keydown', (event) => {
    const forward = document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    let next;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      next = (index + (event.key === forward ? 1 : -1) + tabs.length) % tabs.length;
    } else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    location.hash = ids[next];
    select(ids[next]);
    tabs[next].focus();
  });
});

initCommon();
window.addEventListener('hashchange', syncWithHash);
select(ids[0]);
syncWithHash();
