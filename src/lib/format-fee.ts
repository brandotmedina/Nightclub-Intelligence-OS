/** Format a dollar amount for display: whole dollars → "$100", otherwise "$62.50". */
export function formatFee(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}
