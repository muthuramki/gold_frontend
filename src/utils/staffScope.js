import { normalizeRoleNames } from "./roleUtils";

/** BRANCH_ADMIN and STAFF are locked to their own branch on the backend. */
export function isBranchLocked(user) {
  const roles = normalizeRoleNames(user);
  return !roles.includes("SUPER_ADMIN") && !roles.includes("SHOP_ADMIN");
}
