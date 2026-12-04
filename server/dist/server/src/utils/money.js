"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.money = void 0;
/**
 * Money utility functions.
 * All amounts are in paise (integer) to avoid floating point issues.
 */
exports.money = {
    toPaise: (amount) => {
        const num = typeof amount === "string" ? parseFloat(amount) : amount;
        return Math.round(num * 100);
    },
    fromPaise: (paise) => paise / 100,
};
