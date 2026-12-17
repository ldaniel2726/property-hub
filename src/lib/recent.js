import homes from '../data/db.json';

const key = 'hub.recent';
const recent = document.getElementById('recent');
const current = Number(recent.dataset.home);
const names = new Map(homes.map(home => [home.id, home.name]));

function update() {
  recent.hidden = true;
  let stored;
  try {
    stored = JSON.parse(sessionStorage.getItem(key));
  } catch { return; }
  const ids = [...new Set(Array.isArray(stored) ? stored : [])]
    .filter(id => id !== current && names.has(id)).slice(0, 5);
  try {
    sessionStorage.setItem(key, JSON.stringify([current, ...ids]));
  } catch { return; }
  recent.querySelector('nav').replaceChildren(...ids.map(id => {
    const link = document.createElement('a');
    link.href = '/property-hub/properties/' + id + '/';
    link.textContent = names.get(id);
    return link;
  }));
  recent.hidden = !ids.length;
}

document.getElementById('forget-homes').onclick = () => {
  try { sessionStorage.removeItem(key); } catch { /* Storage is disabled. */ }
  recent.hidden = true;
  recent.querySelector('nav').replaceChildren();
};
window.addEventListener('pageshow', update);
update();
