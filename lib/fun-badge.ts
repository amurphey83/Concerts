export function funRatingBadgeClass(rating: number): string {
  if (rating >= 8) return "badge-success";
  if (rating >= 4) return "badge-warning";
  return "badge-error";
}
