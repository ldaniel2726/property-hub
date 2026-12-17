const usd = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0,
});

export function priceLabel(home) {
  return usd.format(home.price) + (home.rentOrBuy === 'Rent' ? ' / mo' : '');
}
export function unitPrice(home) {
  return home.price / home.size;
}

export function unitLabel(home) {
  return usd.format(unitPrice(home)) + ' / m²' + (home.rentOrBuy === 'Rent' ? ' / mo' : '');
}
