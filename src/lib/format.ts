const tugrik = new Intl.NumberFormat("en-US");

/** 220000 → "220,000₮" */
export function formatPrice(amount: number): string {
  return `${tugrik.format(amount)}₮`;
}
