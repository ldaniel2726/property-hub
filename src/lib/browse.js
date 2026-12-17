import homes from '../data/db.json';
import { matches } from './catalog.js';

const byId = id => document.getElementById(id);
const search = byId('search-bar');
const sort = byId('sort');
const dialog = byId('filter-modal');
const form = byId('filters');
const grid = byId('listings');
const cards = new Map(Array.from(grid.children, card => [Number(card.dataset.id), card]));
let filters = {};

function render() {
  let total = 0;
  const ordered = [...homes].sort((a, b) => a[sort.value] - b[sort.value]);
  for (const home of ordered) {
    const card = cards.get(home.id);
    card.hidden = !matches(home, search.value, filters);
    if (!card.hidden) total++;
    grid.append(card);
  }
  byId('results-counter').textContent = total + (total === 1 ? ' home' : ' homes');
  byId('no-results').hidden = total > 0;
  const count = Object.values(filters).filter(Boolean).length;
  byId('open-filters').textContent = count ? 'Filters (' + count + ')' : 'Filters';
}

byId('open-filters').onclick = () => {
  form.reset();
  for (const [key, value] of Object.entries(filters)) {
    const field = form.elements.namedItem(key);
    if (field.type === 'checkbox') field.checked = value === '1';
    else field.value = value;
  }
  dialog.showModal();
};
byId('close-filters').onclick = () => dialog.close();
byId('clear-filters').onclick = () => {
  filters = {};
  dialog.close();
  render();
};
form.onsubmit = event => {
  event.preventDefault();
  const next = Object.fromEntries(new FormData(form));
  for (const key of ['price', 'size']) {
    const min = next['min-' + key];
    const max = next['max-' + key];
    if (min && max && Number(min) > Number(max)) {
      const field = byId('max-' + key);
      field.setCustomValidity('Maximum must be at least the minimum.');
      field.reportValidity();
      field.setCustomValidity('');
      return;
    }
  }
  filters = next;
  dialog.close();
  render();
};
byId('reset-search').onclick = () => {
  filters = {};
  search.value = '';
  render();
  search.focus();
};
sort.onchange = render;
search.oninput = render;
render();
