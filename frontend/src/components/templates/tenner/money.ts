/** Everything is counted in pence, so the sums on the page always add up. */
export const FEE = 0.015;
export const READER = 2900;

export const feeOn = (pence: number) => Math.round(pence * FEE);

const EXACT = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const WHOLE = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

/** £64.80 */
export const pounds = (pence: number) => EXACT.format(pence / 100);
/** £4,320 */
export const roundPounds = (pence: number) => WHOLE.format(pence / 100);
