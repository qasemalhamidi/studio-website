const openers = new WeakMap();

export function openDialog(dialog, opener) {
  openers.set(dialog, opener);
  dialog.showModal(); // Escape and focus trapping are native
}

export function initDialogs() {
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => openers.get(dialog)?.focus());
    // A click on the backdrop targets the dialog itself, outside its box.
    dialog.addEventListener('pointerdown', (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      const outside = event.clientX < box.left || event.clientX > box.right
        || event.clientY < box.top || event.clientY > box.bottom;
      if (outside) dialog.close();
    });
  });
}
