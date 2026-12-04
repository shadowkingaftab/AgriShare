"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pagination = void 0;
exports.pagination = {
    calculate: (page, limit) => ({
        page,
        limit,
        skip: (page - 1) * limit,
    }),
};
