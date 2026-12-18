export function experienceHasPassed(experience, now = Date.now()) {
  if (!experience.date) return false;
  const startsAt = new Date(
    `${experience.date}T${experience.startTime || "23:59"}`,
  );
  return !Number.isNaN(startsAt.getTime()) && startsAt.getTime() < now;
}
