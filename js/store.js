import { initCommon } from './common.js';
import { translations } from './i18n.js';
import { openDialog, initDialogs } from './dialogs.js';
import { initCart } from './cart.js';
import { getProducts, getCategories } from './api.js';

const grid = document.querySelector('#products');
const filters = document.querySelector('#filters');
const errorBox = document.querySelector('#store-error');
const status = document.querySelector('#store-status');
const retry = document.querySelector('#retry');

const toolbar = document.querySelector('#toolbar');
const search = document.querySelector('#search');
const sort = document.querySelector('#sort');
const empty = document.querySelector('#empty');
const range = document.querySelector('#range');
const pagination = document.querySelector('#pagination');
const viewButtons = document.querySelectorAll('[data-view]');

const PER_PAGE = 8;
const cart = initCart(() => state.products);
const productDialog = document.querySelector('#product-dialog');
const addButton = document.querySelector('#detail-add');
const feedback = document.querySelector('#detail-feedback');
let selected = null;
let addTimer;
const state = { products: [], category: null, query: '', sort: '', page: 1 };
let searchTimer;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text; // never innerHTML for API data
  return node;
}

// data-i18n lets common.js retranslate the node when the language changes.
function translated(node, key) {
  node.dataset.i18n = key;
  node.textContent = translations[document.documentElement.lang][key];
  return node;
}

function showSkeletons() {
  grid.replaceChildren(...Array.from({ length: 8 }, () => {
    const card = element('div', 'card product skeleton');
    card.setAttribute('aria-hidden', 'true');
    card.append(element('div', 'bone bone--image'), element('div', 'bone'), element('div', 'bone bone--short'));
    return card;
  }));
  filters.replaceChildren(...Array.from({ length: 5 }, () => element('span', 'bone bone--chip')));
}

function createCard(product) {
  const card = element('article', 'card product');
  const image = element('img', 'product-image');
  image.src = product.image;
  image.alt = product.title;
  image.loading = 'lazy';
  const title = element('h2', 'product-title');
  const open = element('button', 'product-open', product.title);
  open.type = 'button';
  open.dir = 'auto';
  open.setAttribute('aria-haspopup', 'dialog');
  open.addEventListener('click', () => showProduct(product, open));
  title.append(open);
  const price = element('p', 'product-price');
  const amount = element('bdi', '', `$${Number(product.price).toFixed(2)}`);
  amount.dir = 'ltr';
  price.append(amount);
  card.append(image, title, price);
  return card;
}

// Order: category, search, sort, then pagination. filter() copies, so the source array is never sorted.
function getResults() {
  const query = state.query.toLowerCase();
  const results = state.products
    .filter((product) => !state.category || product.category === state.category)
    .filter((product) => product.title.toLowerCase().includes(query));
  if (state.sort) {
    const direction = state.sort === 'asc' ? 1 : -1;
    results.sort((a, b) => (a.price - b.price) * direction);
  }
  return results;
}

function renderRange(from, to, total) {
  const text = translations[document.documentElement.lang].range;
  range.textContent = text.replace('{from}', from).replace('{to}', to).replace('{total}', total);
}

function pageButton(label, page, { key, disabled = false, current = false } = {}) {
  const button = element('button', 'btn', label);
  if (key) translated(button, key);
  button.type = 'button';
  button.disabled = disabled;
  if (current) button.setAttribute('aria-current', 'page');
  button.addEventListener('click', () => {
    state.page = page;
    renderProducts();
    pagination.querySelector('[aria-current]').focus();
  });
  return button;
}

function renderProducts() {
  if (!state.products.length) return;
  const results = getResults();
  const pages = Math.ceil(results.length / PER_PAGE);
  state.page = Math.min(state.page, Math.max(pages, 1));
  const start = (state.page - 1) * PER_PAGE;
  const visible = results.slice(start, start + PER_PAGE);

  grid.replaceChildren(...visible.map(createCard));
  empty.hidden = results.length > 0;
  range.hidden = pagination.hidden = results.length === 0;
  if (!results.length) return;

  renderRange(start + 1, start + visible.length, results.length);
  pagination.replaceChildren(
    pageButton('', state.page - 1, { key: 'prev', disabled: state.page === 1 }),
    ...Array.from({ length: pages }, (_, i) =>
      pageButton(String(i + 1), i + 1, { current: i + 1 === state.page })),
    pageButton('', state.page + 1, { key: 'next', disabled: state.page === pages }),
  );
}

// Any change to category, search or sort returns to page 1.
function update(changes) {
  Object.assign(state, changes, { page: 1 });
  renderProducts();
}

function markCategory() {
  filters.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String((button.dataset.category ?? null) === state.category));
  });
}

function setView(view) {
  grid.classList.toggle('is-list', view === 'list');
  viewButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.view === view));
  });
}

function initControls() {
  search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const query = search.value.trim();
      console.log(`[search] running for "${query}"`);
      update({ query });
    }, 300);
  });
  sort.addEventListener('change', () => update({ sort: sort.value }));
  document.querySelector('#clear').addEventListener('click', () => {
    clearTimeout(searchTimer);
    search.value = sort.value = '';
    update({ query: '', sort: '', category: null });
    markCategory();
    search.focus();
  });

  let saved = null;
  try { saved = localStorage.getItem('view'); } catch { /* storage blocked */ }
  setView(saved === 'list' ? 'list' : 'grid');
  viewButtons.forEach((button) => button.addEventListener('click', () => {
    setView(button.dataset.view);
    try { localStorage.setItem('view', button.dataset.view); } catch { /* storage blocked */ }
  }));
  document.addEventListener('langchange', renderProducts);
}

function resetAddButton() {
  clearTimeout(addTimer);
  addButton.disabled = false;
  translated(addButton, 'add');
  feedback.textContent = '';
  delete feedback.dataset.i18n;
}

function showProduct(product, opener) {
  selected = product;
  resetAddButton();
  const image = document.querySelector('#detail-image');
  image.src = product.image;
  image.alt = product.title;
  document.querySelector('#detail-title').textContent = product.title;
  document.querySelector('#detail-price').textContent = `$${Number(product.price).toFixed(2)}`;
  document.querySelector('#detail-category').textContent = product.category;
  document.querySelector('#detail-description').textContent = product.description;
  openDialog(productDialog, opener);
}

// The short delay makes the loading state visible; the cart itself is local.
addButton.addEventListener('click', () => {
  const { id } = selected;
  addButton.disabled = true;
  translated(addButton, 'adding');
  addTimer = setTimeout(() => {
    cart.add(id);
    resetAddButton();
    translated(feedback, 'added');
    addButton.focus();
  }, 400);
});
// Closing during the delay cancels the pending add.
productDialog.addEventListener('close', resetAddButton);

function renderFilters(categories) {
  const buttons = [null, ...categories].map((category) => {
    const button = element('button', 'btn', category ?? '');
    button.type = 'button';
    if (category !== null) button.dataset.category = category;
    if (category === null) translated(button, 'all');
    button.setAttribute('aria-pressed', String(category === state.category));
    button.addEventListener('click', () => {
      console.log(`[filter] category = ${category ?? 'all'}`);
      update({ category });
      markCategory();
    });
    return button;
  });
  filters.replaceChildren(...buttons);
}

async function loadStore() {
  errorBox.hidden = true;
  translated(status, 'loading');
  showSkeletons();
  try {
    const [products, categories] = await Promise.all([getProducts(), getCategories()]);
    state.products = products;
    renderFilters(categories);
    renderProducts();
    toolbar.hidden = false;
    cart.ready();
    translated(status, 'loaded');
  } catch (error) {
    console.warn('[store] load failed:', error.message);
    grid.replaceChildren();
    filters.replaceChildren();
    status.textContent = '';
    delete status.dataset.i18n;
    errorBox.hidden = false;
  }
}

initCommon();
initControls();
initDialogs();
retry.addEventListener('click', loadStore);
loadStore();
