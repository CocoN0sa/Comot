import React from "react";

export default function HostExperienceCard({ onNavigate }) {
  return (
    <section className="experience-host-card" aria-label="Host an experience">
      <div>
        <p className="experience-eyebrow">Have a great idea?</p>
        <h2>HOST AN EXPERIENCE</h2>
        <p>Got a spot and a plan? Create an Experience.</p>
      </div>
      <button
        className="experience-primary-button"
        type="button"
        onClick={() => onNavigate?.("experience-host-basics")}
      >
        Host an experience
        <span aria-hidden="true">→</span>
      </button>
    </section>
  );
}
