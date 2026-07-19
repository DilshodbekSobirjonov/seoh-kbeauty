export const VIDEOS_PER_PAGE = 3;

export function nextLeadingVideoOrder(firstOrder: number | null) {
  return firstOrder === null ? 0 : firstOrder - 1;
}
