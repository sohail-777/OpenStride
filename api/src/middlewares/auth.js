import { verifyAccess } from "../utils/tokens.js";
import { ApiError } from "../utils/ApiError.js";
import { can } from "../config/permissions.js";

// Reads the access token (cookie or Bearer header). Never fails: guests simply have no req.user.
export function attachUser(req, _res, next) {
  const header = req.headers.authorization;
  const token = req.cookies?.access_token || (header?.startsWith("Bearer ") ? header.slice(7) : null);
  if (token) {
    try {
      const p = verifyAccess(token);
      req.user = { id: p.sub, role: p.role };
    } catch {
      /* expired or invalid: treated as guest, client will refresh */
    }
  }
  next();
}

export function requireAuth(req, _res, next) {
  if (!req.user) return next(ApiError.unauthorized());
  next();
}

export const requirePermission = (permission) => (req, _res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!can(req.user.role, permission)) return next(ApiError.forbidden());
  next();
};

export const requireStaff = (req, _res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (req.user.role === "customer") return next(ApiError.forbidden());
  next();
};
