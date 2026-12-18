// Role based access control. Each role maps to a list of permission strings.
// "*" grants everything. Permissions are enforced on the server for every admin route.
export const ROLES = ["customer", "super_admin", "operations_admin", "product_manager", "content_editor", "support_staff"];

export const PERMISSIONS = {
  super_admin: ["*"],
  operations_admin: ["dashboard.view", "orders.manage", "inventory.manage", "returns.manage", "warranties.view", "customers.view", "reports.view", "coupons.view", "products.view"],
  product_manager: ["dashboard.view", "products.manage", "products.view", "inventory.view", "orders.view", "reviews.manage", "coupons.manage", "reports.view"],
  content_editor: ["content.manage", "reviews.manage"],
  support_staff: ["orders.view", "returns.manage", "warranties.view", "customers.view", "tickets.manage"],
  customer: [],
};

export const STAFF_ROLES = ROLES.filter((r) => r !== "customer");

export function can(role, permission) {
  const list = PERMISSIONS[role] || [];
  if (list.includes("*")) return true;
  if (list.includes(permission)) return true;
  // "x.manage" implies "x.view"
  const [area, action] = permission.split(".");
  return action === "view" && list.includes(`${area}.manage`);
}
