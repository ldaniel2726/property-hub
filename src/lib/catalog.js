export function matches(home, query, filters) {
  if (filters.mode && home.rentOrBuy !== filters.mode) return false;
  if (filters.type && home.type !== filters.type) return false;
  for (const [key, value] of Object.entries(filters)) {
    if (value && key.startsWith('has-') && !home.amenities.includes(key.slice(4))) return false;
  }
  const name = [home.name, home.location, home.type].join(' ').toLowerCase();
  if (!query.toLowerCase().trim().split(/\s+/).every(word => name.includes(word))) return false;
  for (const key of ['price', 'size', 'bedrooms', 'bathrooms']) {
    const min = filters['min-' + key];
    const max = filters['max-' + key];
    if (min && home[key] < Number(min)) return false;
    if (max && home[key] > Number(max)) return false;
  }
  return true;
}
