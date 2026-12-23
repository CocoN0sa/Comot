import React from "react";

export default function BottomNav({ active, onChange, visibleItems }) {
  const items = [
    {
      key: "explore",
      label: "Explore",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="8.25"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="m14.8 9.2-2 5.6-3.6 1.7 1.7-3.8 3.9-3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      key: "experience",
      label: "Experience",
      icon: (
        <svg width="22" height="22" viewBox="0 0 54 54" fill="none" aria-hidden="true">
          <circle cx="27" cy="15" r="5" fill="currentColor" />
          <circle cx="13.5" cy="21" r="4" fill="currentColor" opacity="0.8" />
          <circle cx="40.5" cy="21" r="4" fill="currentColor" opacity="0.8" />
          <path d="M18 38v-8c0-5 4-9 9-9s9 4 9 9v8" fill="currentColor" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M5 40v-6c0-4.5 3.7-8 8.5-8M49 40v-6c0-4.5-3.7-8-8.5-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        </svg>
      ),
    },
    {
      key: "profile",
      label: "Profile",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M5 20c.7-3.5 3.2-5.4 7-5.4s6.3 1.9 7 5.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ),
    },
  ];
  const navItems = visibleItems
    ? items.filter((item) => visibleItems.includes(item.key))
    : items;

  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <div className="bottom-nav-inner">
        {navItems.map((it) => {
          const isActive = active === it.key;
          return (
            <button
              key={it.key}
              type="button"
              onClick={() => onChange?.(it.key)}
              className={`bottom-nav-button${isActive ? " is-active" : ""}`}
              aria-label={it.label}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="bottom-nav-icon">{it.icon}</span>
              <span className="nav-label">{it.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
