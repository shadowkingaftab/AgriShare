/**
 * Money utility functions.
 * All amounts are in paise (integer) to avoid floating point issues.
 */
export const money = {
  toPaise: (amount: number | string) => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return Math.round(num * 100);
  },
  fromPaise: (paise: number) => paise / 100,
};