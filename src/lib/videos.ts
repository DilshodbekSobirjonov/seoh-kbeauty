export const VIDEOS_PER_PAGE = 3;

export function nextLeadingVideoOrder(firstOrder: number | null) {
  return firstOrder === null ? 0 : firstOrder - 1;
}

export function optionalVideoProductId(value: unknown) {
  if (typeof value !== 'string') return null;
  return value.trim() || null;
}
