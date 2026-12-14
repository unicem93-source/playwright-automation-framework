/**
 * Turns shop price text into a number of rupees, so tests can do maths.
 *   "₹449"        -> 449
 *   "From ₹449"   -> 449
 *   "₹1,028"      -> 1028
 *   "Free"        -> 0
 */
export function rupees(text: string | null): number {
  const digits = (text ?? '').replace(/[^\d.]/g, '');
  return digits === '' ? 0 : Number(digits);
}
