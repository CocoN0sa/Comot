const venueReviewsStorageKey = "comot_venue_reviews";

export function readVenueReviews() {
  const saved = window.localStorage.getItem(venueReviewsStorageKey);
  if (!saved) return [];

  const reviews = JSON.parse(saved);
  if (!Array.isArray(reviews)) {
    throw new Error("Saved venue reviews are invalid.");
  }

  return reviews.filter(
    (review) =>
      review &&
      typeof review.venueId === "string" &&
      typeof review.userEmail === "string" &&
      Number.isInteger(review.rating) &&
      review.rating >= 1 &&
      review.rating <= 5 &&
      typeof review.comment === "string",
  );
}

export function saveVenueReview(review) {
  const normalizedReview = {
    ...review,
    userEmail: review.userEmail.trim().toLowerCase(),
    comment: review.comment.trim(),
  };
  if (
    !normalizedReview.venueId ||
    !normalizedReview.userEmail ||
    !Number.isInteger(normalizedReview.rating) ||
    normalizedReview.rating < 1 ||
    normalizedReview.rating > 5 ||
    !normalizedReview.comment
  ) {
    throw new Error("Add a rating and review before submitting.");
  }

  const currentReviews = readVenueReviews();
  const existingReview = currentReviews.find(
    (item) =>
      item.venueId === normalizedReview.venueId &&
      item.userEmail === normalizedReview.userEmail,
  );
  const nextReview = {
    ...normalizedReview,
    createdAt: existingReview?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const nextReviews = [
    ...currentReviews.filter(
      (item) =>
        item.venueId !== normalizedReview.venueId ||
        item.userEmail !== normalizedReview.userEmail,
    ),
    nextReview,
  ];

  window.localStorage.setItem(
    venueReviewsStorageKey,
    JSON.stringify(nextReviews),
  );
  return nextReviews;
}
