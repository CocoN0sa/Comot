import React, { useEffect, useState } from "react";
import { saveVenueReview } from "../utils/venueReviews";

export default function VenueReviewForm({
  venue,
  reviewer,
  existingReview,
  onSaved,
  onCancel,
  submitLabel = "Post review",
}) {
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [comment, setComment] = useState(existingReview?.comment || "");
  const [error, setError] = useState("");

  useEffect(() => {
    setRating(existingReview?.rating || 0);
    setComment(existingReview?.comment || "");
  }, [existingReview]);

  const submitReview = (event) => {
    event.preventDefault();
    if (!rating) {
      setError("Choose a star rating before submitting.");
      return;
    }

    try {
      const reviews = saveVenueReview({
        venueId: venue.id,
        userEmail: reviewer.email,
        displayName: reviewer.name,
        rating,
        comment,
      });
      setError("");
      onSaved(reviews);
    } catch {
      setError("Your review could not be saved. Please try again.");
    }
  };

  return (
    <form className="venue-review-form" onSubmit={submitReview}>
      <fieldset>
        <legend>Your rating</legend>
        <div className="venue-review-stars" role="group" aria-label="Rate this venue">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              className={value <= rating ? "is-selected" : ""}
              aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
              aria-pressed={rating === value}
              onClick={() => {
                setRating(value);
                setError("");
              }}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <label className="venue-review-comment">
        Your review
        <textarea
          value={comment}
          onChange={(event) => {
            setComment(event.target.value);
            setError("");
          }}
          placeholder={`What was your visit to ${venue.venueName || "this venue"} like?`}
          rows={4}
          maxLength={1000}
          required
        />
      </label>
      {error && <p className="venue-review-error" role="alert">{error}</p>}
      <div className="venue-review-form-actions">
        {onCancel && (
          <button type="button" className="venue-review-cancel" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="venue-review-submit">{submitLabel}</button>
      </div>
    </form>
  );
}
