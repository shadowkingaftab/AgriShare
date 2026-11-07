export const machinesService = {
  getMyMachines: () => Promise.resolve({ data: [] }),
  createMachine: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  updateMachine: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
  deleteMachine: () => Promise.reject(new Error("NOT_IMPLEMENTED")),
};