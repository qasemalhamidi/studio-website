import { translations } from './i18n.js';
import { openDialog } from './dialogs.js';

const KEY = 'cart';

// Stored data is untrusted: keep only well-formed, unique entries.
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (!Array.isArray(data)) return new Map();
    return new Map(data
      .filter((item) => Number.isInteger(item?.id) && Number.isInteger(item.qty)
        && item.qty > 0 && item.qty <= 99)
      .map((item) => [item.id, item.qty]));
  } catch {
    return new Map();
  }
}

// U+2066 / U+2069 keep the amount left-to-right inside Arabic text
const money = (cents) => `\u2066$${(cents / 100).toFixed(2)}\u2069`;

export function initCart(getProducts) {
  const items = load(); // id -> quantity; prices always come from the API
  const opener = document.querySelector('#cart-open');
  const count = document.querySelector('#cart-count');
  const dialog = document.querySelector('#cart-dialog');
  const list = document.querySelector('#cart-items');

  const text = (key) => translations[document.documentElement.lang][key];
  const element = (tag, content) => {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    return node;
  };

  function save() {
    const data = [...items].map(([id, qty]) => ({ id, qty }));
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage blocked */ }
  }

  function setQuantity(id, qty, action) {
    if (qty > 0) items.set(id, Math.min(qty, 99));
    else items.delete(id);
    save();
    render();
    // Rows are rebuilt, so put focus back on the same control.
    if (action) {
      const target = list.querySelector(`[data-id="${id}"][data-action="${action}"]`);
      (target ?? dialog.querySelector('[data-close]')).focus();
    }
  }

  function control(id, action, content, label, qty) {
    const button = element('button', content);
    button.type = 'button';
    button.className = 'btn';
    button.dataset.id = id;
    button.dataset.action = action;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', () => setQuantity(id, qty, action));
    return button;
  }

  function render() {
    let total = 0;
    let units = 0;
    const rows = [];
    for (const [id, qty] of items) {
      const product = getProducts().find((entry) => entry.id === id);
      if (!product) continue;
      const price = Math.round(product.price * 100); // cents avoid float errors
      total += price * qty;
      units += qty;

      const row = element('li');
      const image = element('img');
      image.src = product.image;
      image.alt = '';
      const info = element('div');
      const name = element('h3', product.title);
      name.dir = 'auto';
      const actions = element('div');
      actions.className = 'view-toggle';
      actions.append(
        control(id, 'dec', '−', `${text('dec')}: ${product.title}`, qty - 1),
        element('span', String(qty)),
        control(id, 'inc', '+', `${text('inc')}: ${product.title}`, qty + 1),
        control(id, 'remove', text('remove'), `${text('remove')}: ${product.title}`, 0),
      );
      info.append(name, element('p', `${text('unit')}: ${money(price)}`),
        element('p', `${text('subtotal')}: ${money(price * qty)}`), actions);
      row.append(image, info);
      rows.push(row);
    }
    list.replaceChildren(...rows);
    document.querySelector('#cart-total').textContent = money(total);
    document.querySelector('#cart-empty').hidden = rows.length > 0;
    count.textContent = units;
  }

  opener.addEventListener('click', () => openDialog(dialog, opener));
  document.addEventListener('langchange', render);

  return {
    ready() {
      opener.hidden = false;
      render();
    },
    add(id) {
      setQuantity(id, (items.get(id) ?? 0) + 1);
      count.classList.remove('bump');
      void count.offsetWidth; // restart the animation
      count.classList.add('bump');
      console.log(`[cart] added product ${id}`);
    },
  };
}
