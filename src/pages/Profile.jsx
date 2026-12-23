import React, { useEffect, useMemo, useRef, useState } from "react";
import HostExperienceCard from "../components/HostExperienceCard";
import TopNav from "../components/TopNav";
import { accountExistsStorageKey } from "../utils/account";
import { availableLocations, signupLocationStorageKey } from "../utils/locations";
import { profileDataStorageKey, readProfileData } from "../utils/profileData";
import {
  experienceSubmissionsUpdateKey,
  readExperienceSubmissions,
} from "../utils/experienceSubmissions";
import { experienceHasPassed } from "../utils/experienceDates";
import { readVenueSubmissions } from "../utils/venueSubmissions";
import {
  readSavedExperienceIds,
  savedExperienceIdsStorageKey,
  writeSavedExperienceIds,
} from "../utils/savedExperiences";
import "./Profile.css";

const savedStorageKey = "comot_saved_venue_ids";

function readSavedIds() {
  try {
    const savedIds = JSON.parse(
      window.localStorage.getItem(savedStorageKey) || "[]",
    );
    return Array.isArray(savedIds)
      ? savedIds.filter((id) => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function readLocation() {
  try {
    const location = window.localStorage.getItem(signupLocationStorageKey);
    return availableLocations.includes(location) ? location : "Abuja";
  } catch {
    return "Abuja";
  }
}

function formatExperienceDate(experience) {
  if (!experience.date) return "Date to be announced";
  const date = new Date(`${experience.date}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? "Date to be announced"
    : date.toLocaleDateString(undefined, { dateStyle: "medium" });
}

export default function Profile({ onNavigate }) {
  const [profile, setProfile] = useState(readProfileData);
  const [location, setLocation] = useState(readLocation);
  const [savedIds, setSavedIds] = useState(readSavedIds);
  const [venues, setVenues] = useState([]);
  const [isLoadingVenues, setIsLoadingVenues] = useState(true);
  const [venueError, setVenueError] = useState("");
  const [savedExperienceIds, setSavedExperienceIds] = useState(
    readSavedExperienceIds,
  );
  const [experiences, setExperiences] = useState([]);
  const [isLoadingExperiences, setIsLoadingExperiences] = useState(true);
  const [experienceError, setExperienceError] = useState("");
  const [savedExperienceError, setSavedExperienceError] = useState("");
  const [activeTab, setActiveTab] = useState("upcoming");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [avatarCropSrc, setAvatarCropSrc] = useState("");
  const [avatarCropSize, setAvatarCropSize] = useState({ width: 0, height: 0 });
  const [avatarZoom, setAvatarZoom] = useState(1);
  const [avatarOffset, setAvatarOffset] = useState({ x: 0, y: 0 });
  const avatarDragRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    readVenueSubmissions()
      .then((submissions) => {
        if (isMounted) {
          setVenues(submissions.filter((venue) => venue.status === "approved"));
        }
      })
      .catch(() => {
        if (isMounted) setVenueError("Saved venues could not be loaded. Please try again.");
      })
      .finally(() => {
        if (isMounted) setIsLoadingVenues(false);
      });

    const syncSavedVenues = (event) => {
      if (event.key === savedStorageKey || event.key === null) {
        setSavedIds(readSavedIds());
      }
    };
    window.addEventListener("storage", syncSavedVenues);
    return () => {
      isMounted = false;
      window.removeEventListener("storage", syncSavedVenues);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadExperiences = async () => {
      try {
        const allExperiences = await readExperienceSubmissions();
        if (isMounted) setExperiences(allExperiences);
      } catch {
        if (isMounted) {
          setExperienceError("Your saved experiences could not be loaded. Please try again.");
        }
      } finally {
        if (isMounted) setIsLoadingExperiences(false);
      }
    };
    const syncExperienceStorage = (event) => {
      if (
        event.key === savedExperienceIdsStorageKey ||
        event.key === null
      ) {
        setSavedExperienceIds(readSavedExperienceIds());
      }
      if (
        event.key === experienceSubmissionsUpdateKey ||
        event.key === null
      ) {
        loadExperiences();
      }
    };

    loadExperiences();
    window.addEventListener("storage", syncExperienceStorage);
    return () => {
      isMounted = false;
      window.removeEventListener("storage", syncExperienceStorage);
    };
  }, []);

  useEffect(() => {
    if (!isSettingsOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsSettingsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isSettingsOpen]);

  const savedVenues = useMemo(
    () => savedIds.map((id) => venues.find((venue) => venue.id === id)).filter(Boolean),
    [savedIds, venues],
  );
  const savedExperiences = useMemo(
    () =>
      savedExperienceIds
        .map((id) => experiences.find((experience) => experience.id === id))
        .filter(Boolean),
    [experiences, savedExperienceIds],
  );
  const tabExperiences = useMemo(
    () =>
      savedExperiences
        .filter((experience) =>
          activeTab === "past"
            ? experienceHasPassed(experience)
            : !experienceHasPassed(experience),
        )
        .sort((left, right) => {
          const dateOrder = (left.date || "").localeCompare(right.date || "");
          return activeTab === "past" ? -dateOrder : dateOrder;
        }),
    [activeTab, savedExperiences],
  );
  const displayName = profile.fullName?.trim() || profile.username?.trim() || "Your profile";
  const initials = displayName === "Your profile"
    ? "?"
    : displayName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();

  const removeSavedVenue = (venueId) => {
    const nextSavedIds = savedIds.filter((id) => id !== venueId);
    try {
      window.localStorage.setItem(savedStorageKey, JSON.stringify(nextSavedIds));
      setSavedIds(nextSavedIds);
    } catch {
      setVenueError("This venue could not be removed from your saved list.");
    }
  };

  const removeSavedExperience = (experienceId) => {
    const nextSavedIds = savedExperienceIds.filter(
      (id) => id !== experienceId,
    );
    try {
      writeSavedExperienceIds(nextSavedIds);
      setSavedExperienceIds(nextSavedIds);
      setSavedExperienceError("");
    } catch {
      setSavedExperienceError(
        "This experience could not be removed from your profile. Please try again.",
      );
    }
  };

  const uploadAvatar = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAvatarError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setAvatarError("Choose an image smaller than 8 MB.");
      return;
    }

    setAvatarZoom(1);
    setAvatarOffset({ x: 0, y: 0 });
    setAvatarCropSrc(URL.createObjectURL(file));
    setAvatarError("");
  };

  const closeAvatarCrop = () => {
    if (avatarCropSrc) URL.revokeObjectURL(avatarCropSrc);
    setAvatarCropSrc("");
  };

  const getAvatarCropDimensions = () => {
    if (!avatarCropSize.width || !avatarCropSize.height) return null;
    const coverScale =
      Math.max(
        280 / avatarCropSize.width,
        280 / avatarCropSize.height,
      ) * avatarZoom;
    return {
      width: avatarCropSize.width * coverScale,
      height: avatarCropSize.height * coverScale,
    };
  };

  const clampAvatarOffset = (x, y) => {
    const dimensions = getAvatarCropDimensions();
    if (!dimensions) return { x, y };
    return {
      x: Math.max(
        -(dimensions.width - 280) / 2,
        Math.min((dimensions.width - 280) / 2, x),
      ),
      y: Math.max(
        -(dimensions.height - 280) / 2,
        Math.min((dimensions.height - 280) / 2, y),
      ),
    };
  };

  const saveAvatarCrop = () => {
    const dimensions = getAvatarCropDimensions();
    if (!dimensions || !avatarCropSrc) return;
    const image = new Image();
    image.onload = () => {
      const screenScaleX = dimensions.width / image.naturalWidth;
      const screenScaleY = dimensions.height / image.naturalHeight;
      const left = (280 - dimensions.width) / 2 + avatarOffset.x;
      const top = (280 - dimensions.height) / 2 + avatarOffset.y;
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const context = canvas.getContext("2d");
      if (!context) {
        setAvatarError("Your photo could not be cropped.");
        return;
      }
      context.drawImage(
        image,
        -left / screenScaleX,
        -top / screenScaleY,
        280 / screenScaleX,
        280 / screenScaleY,
        0,
        0,
        512,
        512,
      );
      const avatar = canvas.toDataURL("image/jpeg", 0.88);
      const updatedProfile = { ...profile, avatar };
      try {
        window.localStorage.setItem(
          profileDataStorageKey,
          JSON.stringify(updatedProfile),
        );
        setProfile(updatedProfile);
        setAvatarError("");
        closeAvatarCrop();
      } catch {
        setAvatarError("Your photo could not be saved. Please try another image.");
      }
    };
    image.onerror = () => setAvatarError("Your photo could not be cropped.");
    image.src = avatarCropSrc;
  };

  const saveSettings = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const updatedProfile = {
      ...profile,
      fullName: String(formData.get("fullName")).trim(),
      username: String(formData.get("username")).trim(),
      email: String(formData.get("email")).trim(),
    };
    const updatedLocation = String(formData.get("location"));

    try {
      window.localStorage.setItem(
        profileDataStorageKey,
        JSON.stringify(updatedProfile),
      );
      window.localStorage.setItem(signupLocationStorageKey, updatedLocation);
      setProfile(updatedProfile);
      setLocation(updatedLocation);
      setSettingsError("");
      setIsSettingsOpen(false);
    } catch {
      setSettingsError("Your profile could not be saved. Please try again.");
    }
  };

  const handleLogout = () => {
    window.localStorage.removeItem(accountExistsStorageKey);
    window.localStorage.removeItem("comot_remember_email");
    setIsSettingsOpen(false);
    onNavigate?.("login");
  };

  return (
    <div className="profile-page">
      <div className="profile-page-inner">
        <TopNav active="profile" onNavigate={onNavigate} />

        <main className="profile-content">
          <section className="profile-header" aria-labelledby="profile-name">
            <div className="profile-identity">
              <div className="profile-avatar" aria-hidden="true">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="" />
                ) : (
                  <span>{initials === "?" ? "C" : initials}</span>
                )}
              </div>
              <div className="profile-identity-copy">
                <p className="profile-eyebrow">YOUR COMOT ACCOUNT</p>
                <h1 id="profile-name">{displayName}</h1>
                {profile.username && (
                  <p className="profile-account-details">
                    <span>@{profile.username}</span>
                  </p>
                )}
                <span className="profile-city-badge">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
                    <circle cx="12" cy="10" r="2.3" />
                  </svg>
                  {location}
                </span>
                <div className="profile-photo-control">
                  <label className="profile-photo-action" htmlFor="profile-photo-upload">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 7.5h3l1.5-2h7l1.5 2h3v11H4z" />
                      <circle cx="12" cy="13" r="3.2" />
                    </svg>
                    {profile.avatar ? "Change photo" : "Add a profile photo"}
                  </label>
                  <input
                    id="profile-photo-upload"
                    className="profile-visually-hidden"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={uploadAvatar}
                  />
                  {avatarError && <p className="profile-error" role="alert">{avatarError}</p>}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="profile-settings-button"
              aria-label="Profile settings"
              title="Profile settings"
              onClick={() => {
                setSettingsError("");
                setIsSettingsOpen(true);
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
                <circle cx="12" cy="12" r="5" />
                <circle cx="12" cy="12" r="2" />
              </svg>
            </button>
            <div className="profile-statistics" aria-label="Account statistics">
              <div className="profile-stat">
                <span className="profile-stat-number">0</span>
                <span>Experiences attended</span>
              </div>
              <div className="profile-stat-divider" aria-hidden="true" />
              <div className="profile-stat">
                <span className="profile-stat-number">{savedIds.length}</span>
                <span>Venues saved</span>
              </div>
            </div>
          </section>

          <section className="profile-section" aria-labelledby="saved-venues-title">
            <div className="profile-section-heading">
              <div>
                <p className="profile-eyebrow">KEEP YOUR FAVOURITES CLOSE</p>
                <h2 id="saved-venues-title">Saved venues</h2>
              </div>
              <button
                type="button"
                className="profile-text-link"
                onClick={() => onNavigate?.("explore")}
              >
                Explore places <span aria-hidden="true">→</span>
              </button>
            </div>
            {venueError && <p className="profile-error" role="alert">{venueError}</p>}
            {isLoadingVenues ? (
              <div className="profile-empty-state" role="status">Loading your saved places…</div>
            ) : savedVenues.length ? (
              <div className="profile-saved-grid">
                {savedVenues.map((venue) => (
                  <SavedVenueCard
                    key={venue.id}
                    venue={venue}
                    onOpen={() => onNavigate?.("venue", venue.id)}
                    onRemove={() => removeSavedVenue(venue.id)}
                  />
                ))}
              </div>
            ) : savedIds.length ? (
              <div className="profile-empty-state">
                <p>Your saved venues aren’t available right now.</p>
                <button type="button" className="profile-text-link" onClick={() => onNavigate?.("explore")}>
                  Explore places <span aria-hidden="true">→</span>
                </button>
              </div>
            ) : (
              <div className="profile-empty-state">
                <span className="profile-empty-icon profile-bookmark-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-3.8L6 21V4.8Z" /></svg>
                </span>
                <p>No saved venues yet. Explore to find your first.</p>
                <button type="button" className="profile-empty-action" onClick={() => onNavigate?.("explore")}>
                  Explore venues
                </button>
              </div>
            )}
          </section>

          <section className="profile-section" aria-labelledby="experience-history-title">
            <div className="profile-section-heading">
              <div>
                <p className="profile-eyebrow">YOUR SAVED PLANS</p>
                <h2 id="experience-history-title">My experiences</h2>
              </div>
            </div>
            <div className="profile-experience-tabs" role="tablist" aria-label="Experience history">
              {["upcoming", "past"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  id={`profile-${tab}-tab`}
                  aria-selected={activeTab === tab}
                  aria-controls={`profile-${tab}-panel`}
                  className={activeTab === tab ? "is-active" : ""}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === "upcoming" ? "Upcoming" : "Past"}
                </button>
              ))}
            </div>
            {experienceError && <p className="profile-error" role="alert">{experienceError}</p>}
            {savedExperienceError && <p className="profile-error" role="alert">{savedExperienceError}</p>}
            {isLoadingExperiences ? (
              <div className="profile-experience-panel" role="status">Loading your saved experiences…</div>
            ) : tabExperiences.length ? (
              <div
                className="profile-experience-grid"
                role="tabpanel"
                id={`profile-${activeTab}-panel`}
                aria-labelledby={`profile-${activeTab}-tab`}
              >
                {tabExperiences.map((experience) => (
                  <SavedExperienceCard
                    key={experience.id}
                    experience={experience}
                    onOpen={() => onNavigate?.("experience-detail", experience.id)}
                    onRemove={() => removeSavedExperience(experience.id)}
                  />
                ))}
              </div>
            ) : (
              <div
                className="profile-experience-panel"
                role="tabpanel"
                id={`profile-${activeTab}-panel`}
                aria-labelledby={`profile-${activeTab}-tab`}
              >
                <span className="profile-empty-icon profile-calendar-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <rect x="3.5" y="5" width="17" height="16" rx="2" />
                    <path d="M7.5 3v4M16.5 3v4M3.5 9.5h17" />
                    <path d="m9 15 2 2 4-4" />
                  </svg>
                </span>
                <p>
                  {savedExperienceIds.length
                    ? activeTab === "upcoming"
                      ? "No upcoming experiences. Your saved outings will appear here."
                      : "No past experiences yet. Saved outings move here after they pass."
                    : "No experiences yet. Find your first outing."}
                </p>
                <button type="button" className="profile-empty-action" onClick={() => onNavigate?.("experience")}>
                  Discover experiences
                </button>
              </div>
            )}
          </section>

          <HostExperienceCard onNavigate={onNavigate} />
        </main>
      </div>

      {avatarCropSrc && (
        <div className="profile-avatar-crop-backdrop" role="presentation">
          <section
            className="profile-avatar-crop-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="avatar-crop-title"
          >
            <h2 id="avatar-crop-title">Crop profile photo</h2>
            <p>Drag to position the photo, then zoom if needed.</p>
            {(() => {
              const dimensions = getAvatarCropDimensions();
              return (
                <div
                  className="profile-avatar-crop-stage"
                  onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    avatarDragRef.current = {
                      pointerX: event.clientX,
                      pointerY: event.clientY,
                      offsetX: avatarOffset.x,
                      offsetY: avatarOffset.y,
                    };
                  }}
                  onPointerMove={(event) => {
                    if (!avatarDragRef.current) return;
                    const next = clampAvatarOffset(
                      avatarDragRef.current.offsetX +
                        event.clientX -
                        avatarDragRef.current.pointerX,
                      avatarDragRef.current.offsetY +
                        event.clientY -
                        avatarDragRef.current.pointerY,
                    );
                    setAvatarOffset(next);
                  }}
                  onPointerUp={() => {
                    avatarDragRef.current = null;
                  }}
                  onPointerCancel={() => {
                    avatarDragRef.current = null;
                  }}
                >
                  <img
                    src={avatarCropSrc}
                    alt=""
                    draggable="false"
                    onLoad={(event) => {
                      const image = event.currentTarget;
                      if (
                        image.naturalWidth !== avatarCropSize.width ||
                        image.naturalHeight !== avatarCropSize.height
                      ) {
                        setAvatarCropSize({
                          width: image.naturalWidth,
                          height: image.naturalHeight,
                        });
                        setAvatarOffset({ x: 0, y: 0 });
                      }
                    }}
                    style={
                      dimensions
                        ? {
                            width: `${dimensions.width}px`,
                            height: `${dimensions.height}px`,
                            left: `${(280 - dimensions.width) / 2 + avatarOffset.x}px`,
                            top: `${(280 - dimensions.height) / 2 + avatarOffset.y}px`,
                          }
                        : {
                            width: "280px",
                            height: "280px",
                            left: "0",
                            top: "0",
                            objectFit: "contain",
                          }
                    }
                  />
                </div>
              );
            })()}
            <label className="profile-avatar-zoom">
              Zoom
              <input
                type="range"
                min="1"
                max="3"
                step="0.01"
                value={avatarZoom}
                onChange={(event) => {
                  setAvatarZoom(Number(event.target.value));
                  setAvatarOffset({ x: 0, y: 0 });
                }}
              />
            </label>
            <div className="profile-avatar-crop-actions">
              <button type="button" onClick={closeAvatarCrop}>
                Cancel
              </button>
              <button type="button" onClick={saveAvatarCrop}>
                Use photo
              </button>
            </div>
          </section>
        </div>
      )}

      {isSettingsOpen && (
        <div
          className="profile-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsSettingsOpen(false);
          }}
        >
          <section
            className="profile-settings-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-settings-title"
          >
            <div className="profile-dialog-heading">
              <div>
                <p className="profile-eyebrow">YOUR ACCOUNT</p>
                <h2 id="profile-settings-title">Profile settings</h2>
              </div>
              <button type="button" className="profile-dialog-close" aria-label="Close settings" onClick={() => setIsSettingsOpen(false)}>×</button>
            </div>
            <form onSubmit={saveSettings}>
              <label>
                Display name
                <input name="fullName" defaultValue={profile.fullName || ""} required />
              </label>
              <label>
                Username
                <input name="username" defaultValue={profile.username || ""} required />
              </label>
              <label>
                Email address
                <input name="email" type="email" defaultValue={profile.email || ""} required />
              </label>
              <label>
                City
                <select name="location" defaultValue={location}>
                  {availableLocations.map((city) => <option key={city} value={city}>{city}</option>)}
                </select>
              </label>
              {settingsError && <p className="profile-error" role="alert">{settingsError}</p>}
              <button type="submit" className="profile-settings-save">Save changes</button>
            </form>
            <button type="button" className="profile-logout" onClick={handleLogout}>
              Log out
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

function SavedVenueCard({ venue, onOpen, onRemove }) {
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    const photo = (venue.photos || []).find((item) => item?.blob instanceof Blob);
    if (!photo) {
      setImageUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(photo.blob);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [venue.photos]);

  return (
    <article className="profile-saved-card">
      <button type="button" className="profile-saved-card-open" onClick={onOpen} aria-label={`View ${venue.venueName || "venue"}`}>
        <span className="profile-saved-card-image">
          {imageUrl ? <img src={imageUrl} alt="" /> : <span aria-hidden="true">COMOT</span>}
        </span>
        <span className="profile-saved-card-copy">
          <span className="profile-saved-card-type">{venue.venueType || "Venue"}</span>
          <strong>{venue.venueName || "Untitled venue"}</strong>
          <span>{venue.neighbourhood || venue.fullAddress || "Abuja"}</span>
        </span>
      </button>
      <button type="button" className="profile-unsave-button" onClick={onRemove} aria-label={`Remove ${venue.venueName || "venue"} from saved venues`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-3.8L6 21V4.8Z" /></svg>
      </button>
    </article>
  );
}

function SavedExperienceCard({ experience, onOpen, onRemove }) {
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    const photo = (experience.photos || []).find(
      (item) => item?.blob instanceof Blob,
    );
    if (!photo) {
      setImageUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(photo.blob);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [experience.photos]);

  const neighbourhood =
    experience.neighbourhood === "Other — specify"
      ? experience.customNeighbourhood
      : experience.neighbourhood;

  return (
    <article className="profile-experience-card">
      <button
        type="button"
        className="profile-experience-card-open"
        onClick={onOpen}
        aria-label={`View ${experience.experienceName || "experience"}`}
      >
        <span className="profile-experience-card-image">
          {imageUrl ? <img src={imageUrl} alt="" /> : <span aria-hidden="true">COMOT</span>}
        </span>
        <span className="profile-experience-card-copy">
          <span className="profile-experience-card-category">
            {experience.category || "Experience"}
          </span>
          <strong>{experience.experienceName || "Untitled experience"}</strong>
          <span>
            {[experience.venueName, neighbourhood].filter(Boolean).join(" · ") ||
              "Location to be announced"}
          </span>
          <span className="profile-experience-card-date">
            {formatExperienceDate(experience)}
            {experience.startTime ? ` · ${experience.startTime}` : ""}
          </span>
        </span>
      </button>
      <button
        type="button"
        className="profile-experience-remove"
        onClick={onRemove}
        aria-label={`Remove ${experience.experienceName || "experience"} from saved experiences`}
        title="Remove from saved experiences"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-3.8L6 21V4.8Z" />
        </svg>
      </button>
    </article>
  );
}
