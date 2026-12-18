export const profileDataStorageKey = "comot_profile_data";

export function readProfileData() {
  try {
    const data = JSON.parse(
      window.localStorage.getItem(profileDataStorageKey) || "{}",
    );
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    return {
      ...data,
      fullName: typeof data.fullName === "string" ? data.fullName : "",
      username: typeof data.username === "string" ? data.username : "",
      email: typeof data.email === "string" ? data.email : "",
      phone: typeof data.phone === "string" ? data.phone : "",
      avatar: typeof data.avatar === "string" ? data.avatar : "",
    };
  } catch {
    return {};
  }
}
