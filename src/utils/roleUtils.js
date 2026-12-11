export const normalizeRoleNames = (user) => {
  const roles = Array.isArray(user?.roles) ? user.roles : [];

  return roles
    .map((role) => String(role?.name ?? role ?? "").trim().toUpperCase())
    .filter(Boolean);
};

export const hasAnyRole = (user, allowedRoles = []) => {
  const roles = normalizeRoleNames(user);
  return allowedRoles.some((role) => roles.includes(String(role).trim().toUpperCase()));
};

export const getRoleHomePath = (user) => {
  const roles = normalizeRoleNames(user);

  if (roles.includes("SUPER_ADMIN")) return "/dashboard";
  if (roles.includes("SHOP_ADMIN")) return "/shop_dashboard";
  if (roles.includes("BRANCH_ADMIN")) return "/branch-admin/dashboard";
  if (roles.includes("STAFF")) return "/staff/dashboard";
  if (roles.includes("CUSTOMER")) return "/customer/dashboard";

  return "/login";
};
