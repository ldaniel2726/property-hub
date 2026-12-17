const usd = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0,
});

export function priceLabel(home) {
  return usd.format(home.price) + (home.rentOrBuy === 'Rent' ? ' / mo' : '');
}
