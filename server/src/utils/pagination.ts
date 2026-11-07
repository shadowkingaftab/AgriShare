/**
 * Pagination utility type and helper.
 */
export type PaginationParams = {
  page: number;
  limit: number;
  skip: number;
};

export const pagination = {
  calculate: (page: number, limit: number) => ({
    page,
    limit,
    skip: (page - 1) * limit,
  }),
};