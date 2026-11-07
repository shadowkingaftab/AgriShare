/**
 * Custom error class for API errors.
 * Maps error codes to user-facing messages via i18n.
 */
export class ApiError extends Error {
  code: string;
  statusCode: number;

  constructor(code: string, message: string, statusCode = 500) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.statusCode = statusCode;
  }
}