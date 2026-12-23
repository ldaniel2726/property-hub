export function monthlyPayment(price, deposit, rate, years) {
  if (![price, deposit, rate, years].every(Number.isFinite)
    || price <= 0 || deposit < 0 || deposit > price || rate < 0 || rate > 100
    || !Number.isInteger(years) || years < 1 || years > 50) return null;
  const months = years * 12;
  const loan = price - deposit;
  const r = rate / 1200;
  if (!r) return loan / months;
  // Avoid cancellation when the fixed rate is very close to zero.
  return loan * r / -Math.expm1(-months * Math.log1p(r));
}
