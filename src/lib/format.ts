export function formatDZD(amount: number): string {
  return `${new Intl.NumberFormat("fr-DZ", { maximumFractionDigits: 0 }).format(amount)} DA`;
}
