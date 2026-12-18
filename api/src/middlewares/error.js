import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

export const notFound = (req, _res, next) => next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));

export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let code = err.code || "INTERNAL_ERROR";
  let message = err.message || "Something went wrong";
  let details = err.details;

  if (err instanceof ZodError) {
    status = 422; code = "VALIDATION_ERROR";
    details = err.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
    message = details[0]?.message || "Validation failed";
  } else if (err.name === "CastError") {
    status = 400; code = "BAD_REQUEST"; message = "Invalid identifier";
  } else if (err.name === "ValidationError" && err.errors) {
    status = 422; code = "VALIDATION_ERROR";
    details = Object.values(err.errors).map((e) => ({ path: e.path, message: e.message }));
    message = details[0]?.message || "Validation failed";
  } else if (err.code === 11000) {
    status = 409; code = "CONFLICT";
    message = `Duplicate value for ${Object.keys(err.keyPattern || {}).join(", ") || "a unique field"}`;
  } else if (err.type === "entity.parse.failed") {
    status = 400; code = "BAD_REQUEST"; message = "Malformed JSON body";
  }

  if (status >= 500) {
    console.error("[error]", err);
    if (env.isProd) message = "Something went wrong. Please try again.";
  }
  res.status(status).json({ success: false, error: { code, message, ...(details ? { details } : {}) } });
}
