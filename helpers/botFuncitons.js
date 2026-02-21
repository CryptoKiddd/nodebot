export function formatAllCurrencies(currencies = []) {
  if (!Array.isArray(currencies) || currencies.length === 0) {
    return 'No currencies found.';
  }

  return currencies.map((item) => `${item.symbol} ${item.code} - ${item.rate}`).join(', ');
}

export function formatCurrencyDetails(currency) {
  if (!currency) {
    return 'Currency not found.';
  }

  return `Code: ${currency.code} | Name: ${currency.name} | Symbol: ${currency.symbol} | Rate: ${currency.rate}`;
}