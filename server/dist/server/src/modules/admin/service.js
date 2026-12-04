"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminService = void 0;
exports.adminService = {
    getOverview: () => ({ totalUsers: 0, totalMachines: 0, totalBookings: 0, totalRevenue: 0 }),
    getUsers: () => [],
    suspendUser: () => { },
    unsuspendUser: () => { },
    getPenalties: () => [],
};
