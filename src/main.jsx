import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const root = createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

const normalizeTypographyScreens = () => {
  document
    .querySelectorAll(".explore-page, .experience-page, .profile-page")
    .forEach((page) => {
      [page, ...page.querySelectorAll("*")].forEach((element) => {
        if (/^H[1-6]$/.test(element.tagName)) return;
        const size = Number.parseFloat(window.getComputedStyle(element).fontSize);
        if (size < 14) {
          element.style.setProperty("font-size", "14px", "important");
        }
      });
    });
};

const scheduleTypographyNormalization = () => {
  window.requestAnimationFrame(normalizeTypographyScreens);
};

const typographyObserver = new MutationObserver(scheduleTypographyNormalization);
typographyObserver.observe(document.getElementById("root"), {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["class", "style"],
});

scheduleTypographyNormalization();
