import { saved } from './saved.js';
import homes from '../data/db.json';
import { matches, orderedHomes, restoreFilters } from './catalog.js';

const byId = id => document.getElementById(id);
const search = byId('search-bar');
const sort = byId('sort');
const dialog = byId('filter-modal');
const form = byId('filters');
const grid = byId('listings');
const cards = new Map(Array.from(grid.children, card => [Number(card.dataset.id), card]));
let filters = {};

const markers = document.querySelectorAll('[data-area]');
for (const marker of markers) {
  marker.onclick = () => {
    search.value = marker.dataset.area;
    render();
  };
}
byId('all-areas').onclick = () => {
  search.value = '';
  render();
};

function render() {
  for (const marker of markers)
    marker.setAttribute('aria-pressed', String(search.value === marker.dataset.area));
  let total = 0;
  const params = new URLSearchParams();
  if (search.value) params.set('q', search.value);
  if (sort.value !== 'price') params.set('sort', sort.value);
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  const url = new URL(location.href);
  url.search = params.toString();
  if (url.href !== location.href) history.replaceState(null, '', url);
  const ordered = orderedHomes(homes, sort.value);
  for (const home of ordered) {
    const card = cards.get(home.id);
    card.hidden = (grid.dataset.savedOnly === 'yes' && !saved.has(home.id)) || !matches(home, search.value, filters);
    if (!card.hidden) total++;
    grid.append(card);
  }
  byId('results-counter').textContent = total + (total === 1 ? ' home' : ' homes');
  if (byId('compare')) {
    byId('compare').disabled = total < 2;
    byId('compare-hint').hidden = total >= 2;
  }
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
  filters = restoreFilters(new URLSearchParams(next), homes);
  dialog.close();
  render();
};
byId('reset-search').onclick = () => {
  filters = {};
  search.value = '';
  render();
  search.focus();
};
window.addEventListener('savedchange', render);
sort.onchange = render;
search.oninput = render;
function restore() {
  const params = new URLSearchParams(location.search);
  filters = restoreFilters(params, homes);
  search.value = params.get('q') || '';
  sort.value = params.get('sort') || 'price';
  if (!sort.value) sort.value = 'price';
  render();
}
window.addEventListener('pageshow', restore);
restore();
