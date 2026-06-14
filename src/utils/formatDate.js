export function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  return date.toLocaleDateString("en-IN", {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatLongDate(value) {
  const date = value ? new Date(value) : new Date();
  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
