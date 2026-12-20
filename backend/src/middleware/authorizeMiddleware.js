import { ROLE_PERMISSIONS } from "../config/permissions.js"

export const requirePermission = (permission) => {
  return (req, res, next) => {
    const userRole = req.user?.role;
    const allowed = ROLE_PERMISSIONS[userRole]?.includes(permission);

    if (!allowed) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }
    next();
  };
}
