export const savedExperienceIdsStorageKey = "comot_saved_experience_ids";

export function readSavedExperienceIds() {
  try {
    const savedIds = JSON.parse(
      window.localStorage.getItem(savedExperienceIdsStorageKey) || "[]",
    );
    return Array.isArray(savedIds)
      ? savedIds.filter((id) => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function writeSavedExperienceIds(savedIds) {
  window.localStorage.setItem(
    savedExperienceIdsStorageKey,
    JSON.stringify(savedIds),
  );
}
