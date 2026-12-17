const key = 'property-hub:saved:v1';

export function decodeSaved(raw) {
  try {
    const values = JSON.parse(raw);
    return new Set(Array.isArray(values) ? values.filter(Number.isSafeInteger) : []);
  } catch {
    return new Set();
  }
}

function read() {
  try { return decodeSaved(localStorage.getItem(key)); }
  catch { return new Set(); }
}

export const saved = read();

function refresh() {
  document.querySelectorAll('[data-save]').forEach(button => {
    const selected = saved.has(Number(button.dataset.save));
    button.setAttribute('aria-pressed', String(selected));
    button.title = selected ? 'Remove from saved homes' : 'Save home';
  });
  document.querySelectorAll('[data-saved-count]').forEach(el => {
    el.textContent = saved.size ? ' (' + saved.size + ')' : '';
  });
}

export function connectSaved() {
  refresh();
  document.querySelectorAll('[data-save]').forEach(button => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.save);
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      try { localStorage.setItem(key, JSON.stringify([...saved])); }
      catch { document.querySelector('[data-storage-warning]').hidden = false; }
      refresh();
      window.dispatchEvent(new Event('savedchange'));
    });
  });
  function sync() {
    saved.clear();
    for (const id of read()) saved.add(id);
    refresh();
    window.dispatchEvent(new Event('savedchange'));
  }
  window.addEventListener('storage', sync);
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
}
