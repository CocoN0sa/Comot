export function getExperienceDestinationId(location = window.location) {
  const match = location.pathname.match(/^\/experience\/([^/]+)\/?$/);
  if (!match) return null;

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

export function getSharedExperienceId(location = window.location) {
  if (new URLSearchParams(location.search).get("shared") !== "1") return null;
  return getExperienceDestinationId(location);
}

export function getExperienceShareUrl(experienceId) {
  const url = new URL(
    `/experience/${encodeURIComponent(experienceId)}`,
    window.location.origin,
  );
  url.searchParams.set("shared", "1");
  return url.toString();
}
