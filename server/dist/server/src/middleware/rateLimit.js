"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimit = void 0;
const rateLimit = (limit, windowMs) => {
    return (req, res, next) => {
        next();
    };
};
exports.rateLimit = rateLimit;
