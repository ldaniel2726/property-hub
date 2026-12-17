import { unitPrice } from './format.js';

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

export function restoreFilters(params, homes) {
  const values = {};
  const amenities = new Set(homes.flatMap(home => home.amenities));
  for (const [key, value] of params) {
    if (!value) continue;
    if (key === 'mode' && ['Buy', 'Rent'].includes(value)) values.mode = value;
    if (key === 'type' && homes.some(home => home.type === value)) values.type = value;
    if (key.startsWith('has-') && amenities.has(key.slice(4)) && value === '1') values[key] = value;
    if (/^(min-(price|size|bedrooms|bathrooms)|max-(price|size))$/.test(key)
        && /^\d+$/.test(value) && Number.isSafeInteger(Number(value))) values[key] = value;
  }
  return values;
}

export function orderedHomes(homes, sort) {
  const [key, direction] = sort.split('-');
  const sign = direction === 'desc' ? -1 : 1;
  const value = key === 'unit' ? unitPrice : home => home[key];
  return [...homes].sort((a, b) => sign * (value(a) - value(b)) || a.id - b.id);
}

export function recommendations(homes, current) {
  const score = home => Math.abs(home.price - current.price);
  return homes
    .filter(home => home.id !== current.id && home.rentOrBuy === current.rentOrBuy)
    .sort((a, b) => Number(b.type === current.type) - Number(a.type === current.type)
      || score(a) - score(b) || a.id - b.id)
    .slice(0, 3);
}
