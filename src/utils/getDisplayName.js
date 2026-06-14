export function getDisplayName(user) {
  if (!user) return 'Guest'
  return `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email || 'User'
}
