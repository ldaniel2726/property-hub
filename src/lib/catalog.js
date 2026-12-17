export function matches(home, query, filters) {
  const name = [home.name, home.location, home.type].join(' ').toLowerCase();
  if (!query.toLowerCase().trim().split(/\s+/).every(word => name.includes(word))) return false;
  for (const key of ['price', 'size', 'bedrooms']) {
    const min = filters['min-' + key];
    const max = filters['max-' + key];
    if (min && home[key] < Number(min)) return false;
    if (max && home[key] > Number(max)) return false;
  }
  return true;
}
