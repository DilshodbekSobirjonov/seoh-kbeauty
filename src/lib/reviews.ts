export const REVIEWS_PER_PAGE = 8;

export function parseReviewRating(value: unknown) {
  if (typeof value !== 'string' || !/^\d$/.test(value)) return null;
  const rating = Number(value);
  return rating >= 1 && rating <= 5 ? rating : null;
}

export function nextLeadingReviewOrder(firstOrder: number | null) {
  return firstOrder === null ? 0 : firstOrder - 1;
}
