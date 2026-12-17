const key = 'hub.searches:' + location.pathname;
const container = document.getElementById('searches');
const note = document.getElementById('saved-note');

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(data)) return data.filter(query => typeof query === 'string').slice(0, 10);
  } catch { /* The write action reports blocked storage. */ }
  return [];
}

function write(queries, message) {
  try {
    localStorage.setItem(key, JSON.stringify(queries));
    note.textContent = message;
    render();
  } catch {
    note.textContent = 'This browser could not save the change.';
  }
}

function render() {
  container.replaceChildren(...read().map(query => {
    const row = document.createElement('p');
    const params = new URLSearchParams(query);
    const open = document.createElement('a');
    open.href = location.pathname + '?' + params.toString();
    open.textContent = Array.from(params, ([key, value]) => {
      if (key === 'q') return value;
      if (key.startsWith('has-')) return key.slice(4);
      return key.replaceAll('-', ' ') + ': ' + value;
    }).join(' · ') || 'All homes';
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + open.textContent);
    remove.onclick = () => write(read().filter(item => item !== query), 'Search removed.');
    row.append(open, remove);
    return row;
  }));
}

document.getElementById('save-search').onclick = () => {
  const queries = read();
  if (queries.includes(location.search)) note.textContent = 'Search already saved.';
  else if (queries.length >= 10) note.textContent = 'Remove a search to save another.';
  else write([location.search, ...queries], 'Search saved on this device.');
};
window.addEventListener('pageshow', render);
window.addEventListener('storage', render);
render();
