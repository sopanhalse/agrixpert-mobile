/** Parses a number typed by the user ("2.5", "2,5", " 3 "). Returns null if it is not a valid number. */
export function parseDecimal(input: string): number | null {
  const cleaned = input.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  return Number(cleaned);
}

/** Optional number field: empty → undefined, invalid → null. */
export function parseOptionalDecimal(input: string): number | undefined | null {
  return input.trim() === '' ? undefined : parseDecimal(input);
}
