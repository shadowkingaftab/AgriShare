/**
 * Higher-order function to wrap async handlers
 * and forward errors to Express error middleware.
 */
export const asyncHandler = (fn: any) => {
  return (req: any, res: any, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};