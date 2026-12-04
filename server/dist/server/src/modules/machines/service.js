"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.machinesService = void 0;
exports.machinesService = {
    getMyMachines: () => Promise.resolve({ data: [] }),
    createMachine: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
    updateMachine: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
    deleteMachine: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
};
