import React, { useEffect, useState } from "react";
import TopNav from "../components/TopNav";
import VenueReviewForm from "../components/VenueReviewForm";
import { readProfileData } from "../utils/profileData";
import { readVenueSubmissions } from "../utils/venueSubmissions";
import { readVenueReviews } from "../utils/venueReviews";
import "./VenueDetail.css";

export default function VenueDetail({ onNavigate }) {
  const [venue, setVenue] = useState(null);
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);
  const [venueError, setVenueError] = useState("");
  const [reviews, setReviews] = useState([]);
  const [reviewError, setReviewError] = useState("");
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [profile] = useState(readProfileData);
  const reviewer = {
    email: (profile.email || "").trim().toLowerCase(),
    name:
      (profile.fullName || "").trim() ||
      (profile.username || "").trim() ||
      "COMOT guest",
  };

  useEffect(() => {
    let isMounted = true;
    const loadVenue = async () => {
      try {
        const venueId = decodeURIComponent(window.location.pathname.replace(/^\/venue\//, ""));
        const submissions = await readVenueSubmissions();
        const match = submissions.find((item) => item.id === venueId);
        if (isMounted) setVenue(match || null);
      } catch {
        if (isMounted) setVenueError("This venue could not be loaded. Please try again.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadVenue();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      setReviews(readVenueReviews());
    } catch {
      setReviewError("Venue reviews could not be loaded.");
    }
  }, []);

  useEffect(() => {
    if (selectedImageIndex === null) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelectedImageIndex(null);
      if (event.key === "ArrowRight") {
        setSelectedImageIndex((current) =>
          current === null ? null : (current + 1) % images.length,
        );
      }
      if (event.key === "ArrowLeft") {
        setSelectedImageIndex((current) =>
          current === null
            ? null
            : (current - 1 + images.length) % images.length,
        );
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedImageIndex, images.length]);

  useEffect(() => {
    if (!venue) return undefined;
    const urls = (venue.photos || [])
      .filter((photo) => photo?.blob instanceof Blob)
      .map((photo) => URL.createObjectURL(photo.blob));
    setImages(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [venue]);

  if (isLoading) {
    return (
      <div className="venue-detail-page">
        <TopNav active="explore" onNavigate={onNavigate} />
        <main className="venue-detail-status">Loading venue…</main>
      </div>
    );
  }

  if (!venue) {
    return (
      <div className="venue-detail-page">
        <TopNav active="explore" onNavigate={onNavigate} />
        <main className="venue-detail-status">
          <h1>{venueError ? "Unable to load venue" : "Venue not found"}</h1>
          {venueError && <p role="alert">{venueError}</p>}
          <button type="button" onClick={() => onNavigate("explore")}>Back to Explore</button>
        </main>
      </div>
    );
  }

  const fullDescription = venue.venueDescription?.trim()
    || venue.shortDescription?.trim()
    || "More details about this venue are coming soon.";
  const venueReviews = reviews.filter((review) => review.venueId === venue.id);
  const currentUserReview = venueReviews.find(
    (review) => review.userEmail === reviewer.email,
  );
  const averageRating = venueReviews.length
    ? venueReviews.reduce((total, review) => total + review.rating, 0) /
      venueReviews.length
    : 0;
  const showReviewForm = reviewer.email && (!currentUserReview || isEditingReview);

  const goToImage = (step) => {
    setSelectedImageIndex((current) =>
      (current + step + images.length) % images.length,
    );
  };

  return (
    <div className="venue-detail-page">
      <TopNav active="explore" onNavigate={onNavigate} />
      <main className="venue-detail-main">
        <button
          type="button"
          className="venue-detail-back"
          onClick={() => onNavigate("explore")}
        >
          ← Back to Explore
        </button>

        <section
          className={`venue-detail-gallery gallery-count-${Math.min(images.length, 5)}`}
          aria-label={`Photos of ${venue.venueName}`}
        >
          {images.length ? (
            images.map((src, index) => (
              <button
                type="button"
                key={src}
                className="venue-detail-image-button"
                onClick={() => setSelectedImageIndex(index)}
                aria-label={`View ${venue.venueName || "venue"} photo ${index + 1} full screen`}
              >
                <img
                  src={src}
                  alt={`${venue.venueName || "Venue"} photo ${index + 1} of ${images.length}`}
                />
              </button>
            ))
          ) : (
            <div className="venue-detail-placeholder">Photo preview unavailable</div>
          )}
        </section>

        <section className="venue-detail-content">
          <div className="venue-detail-heading">
            <div>
              <p className="venue-detail-type">{venue.venueType || "Venue"}</p>
              <h1>{venue.venueName || "Untitled venue"}</h1>
              <p className="venue-detail-location">
                {venue.neighbourhood || venue.fullAddress || "Abuja"}
              </p>
              <div className="venue-detail-rating-summary">
                {venueReviews.length ? (
                  <>
                    <span aria-label={`${averageRating.toFixed(1)} out of 5 stars`}>
                      {"★".repeat(Math.round(averageRating))}
                      {"☆".repeat(5 - Math.round(averageRating))}
                    </span>
                    <strong>{averageRating.toFixed(1)}</strong>
                    <span>{venueReviews.length} {venueReviews.length === 1 ? "review" : "reviews"}</span>
                  </>
                ) : (
                  <span>No reviews yet</span>
                )}
              </div>
            </div>
          </div>
          <div className="venue-detail-description">
            <h2>About this venue</h2>
            <p>{fullDescription}</p>
          </div>
          <section className="venue-review-section" aria-labelledby="venue-reviews-title">
            <div className="venue-review-section-heading">
              <div>
                <p className="venue-review-section-eyebrow">FROM THE COMOT COMMUNITY</p>
                <h2 id="venue-reviews-title">Visitor reviews</h2>
              </div>
              <span className="venue-review-total">
                {venueReviews.length} {venueReviews.length === 1 ? "review" : "reviews"}
              </span>
            </div>
            {reviewError && <p className="venue-review-error" role="alert">{reviewError}</p>}
            {venueReviews.length ? (
              <div className="venue-review-list">
                {venueReviews.map((review) => (
                  <article
                    className="venue-review-card"
                    key={`${review.venueId}-${review.userEmail}`}
                  >
                    <div className="venue-review-card-heading">
                      <strong>{review.displayName || "COMOT guest"}</strong>
                      <span className="venue-review-rating-stars" aria-label={`${review.rating} out of 5 stars`}>
                        {"★".repeat(review.rating)}
                        {"☆".repeat(5 - review.rating)}
                      </span>
                    </div>
                    <p>{review.comment}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="venue-review-empty">No reviews yet. Be the first to share how your visit went.</p>
            )}
            {showReviewForm ? (
              <div className="venue-review-write">
                <h3>{currentUserReview ? "Update your review" : "Been here? Leave a review"}</h3>
                <p>Only review this venue after you’ve visited.</p>
                <VenueReviewForm
                  venue={venue}
                  reviewer={reviewer}
                  existingReview={currentUserReview}
                  onSaved={(nextReviews) => {
                    setReviews(nextReviews);
                    setIsEditingReview(false);
                    setReviewError("");
                  }}
                  onCancel={currentUserReview ? () => setIsEditingReview(false) : undefined}
                  submitLabel={currentUserReview ? "Update review" : "Post review"}
                />
              </div>
            ) : currentUserReview ? (
              <button
                type="button"
                className="venue-review-edit"
                onClick={() => setIsEditingReview(true)}
              >
                Edit your review
              </button>
            ) : (
              <div className="venue-review-sign-in">
                <p>Sign in to share a rating and review after your visit.</p>
                <button type="button" onClick={() => onNavigate("login")}>Sign in to review</button>
              </div>
            )}
          </section>
        </section>
      </main>

      {selectedImageIndex !== null && (
        <div
          className="venue-detail-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${venue.venueName || "Venue"} photo viewer`}
          onClick={() => setSelectedImageIndex(null)}
        >
          <button
            type="button"
            className="venue-detail-lightbox-close"
            onClick={() => setSelectedImageIndex(null)}
            aria-label="Close photo viewer"
          >×</button>
          {images.length > 1 && (
            <button
              type="button"
              className="venue-detail-lightbox-arrow is-prev"
              onClick={(event) => {
                event.stopPropagation();
                goToImage(-1);
              }}
              aria-label="Previous photo"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 4l-8 8 8 8" />
              </svg>
            </button>
          )}
          <img
            src={images[selectedImageIndex]}
            alt={`${venue.venueName || "Venue"}, photo ${selectedImageIndex + 1} of ${images.length}`}
            onClick={(event) => event.stopPropagation()}
          />
          {images.length > 1 && (
            <button
              type="button"
              className="venue-detail-lightbox-arrow is-next"
              onClick={(event) => {
                event.stopPropagation();
                goToImage(1);
              }}
              aria-label="Next photo"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 4l8 8-8 8" />
              </svg>
            </button>
          )}
          <div className="venue-detail-lightbox-count">
            {selectedImageIndex + 1} / {images.length}
          </div>
        </div>
      )}
    </div>
  );
}
