export class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function validate(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ApiError(400, 'Please check the submitted information', result.error.flatten());
  }
  return result.data;
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
