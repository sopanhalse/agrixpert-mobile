/**
 * Checks that mirror the API's rules, so a form can point at the field before sending instead of
 * getting a VALIDATION_FAILED back. The API stays the final judge.
 */

/** Empty is fine (email is optional); otherwise something@domain with no spaces. */
export function isValidEmail(value: string): boolean {
  const email = value.trim();
  return email === '' || /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*$/.test(email);
}

/** Year a qualification was completed: optional, else 1950 to 2100 as the API requires. */
export function isValidYear(value: string): boolean {
  if (value === '') return true;
  const year = Number(value);
  return Number.isInteger(year) && year >= 1950 && year <= 2100;
}
