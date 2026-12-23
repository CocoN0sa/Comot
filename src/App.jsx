import React, { useCallback, useEffect, useState } from "react";
import BottomNav from "./components/BottomNav";
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Experience from "./pages/Experience";
import Profile from "./pages/Profile";
import GetStarted from "./pages/GetStarted";
import Login from "./pages/Login";
import ListYourVenue from "./pages/ListYourVenue";
import AdminDashboard from "./pages/AdminDashboard";
import VenueDetail from "./pages/VenueDetail";
import ExperienceDetail from "./pages/ExperienceDetail";
import { hasRegisteredAccount } from "./utils/account";
import { experienceHostSteps } from "./utils/experienceRoutes";
import {
  getExperienceDestinationId,
  getSharedExperienceId,
} from "./utils/experienceSharing";

function InfoPage({ title, paragraphs, action, onBack }) {
  return (
    <section
      style={{
        minHeight: "100vh",
        boxSizing: "border-box",
        padding: "32px 24px",
        background: "#f7f2e8",
        color: "#263b5b",
      }}
    >
      <button
        type="button"
        onClick={onBack}
        style={{
          border: 0,
          background: "transparent",
          color: "#263b5b",
          fontSize: "16px",
          cursor: "pointer",
        }}
      >
        Back
      </button>
      <h1 style={{ maxWidth: "720px", margin: "32px auto 20px" }}>{title}</h1>
      <div style={{ maxWidth: "720px", margin: "0 auto" }}>
        {paragraphs.map((paragraph) => (
          <p key={paragraph} style={{ fontSize: "18px", lineHeight: 1.6 }}>
            {paragraph}
          </p>
        ))}
        {action && (
          <a
            href={action.href}
            style={{
              display: "inline-block",
              marginTop: "16px",
              color: "#a45f4c",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            {action.label}
          </a>
        )}
      </div>
    </section>
  );
}

function getInitialPage() {
  const pathname = window.location.pathname.replace(/\/$/, "") || "/";
  const hostStep = experienceHostSteps.find((item) => item.path === pathname);
  if (hostStep) return hostStep.page;
  if (pathname === "/community-guidelines") return "community-guidelines";
  if (pathname === "/help") return "help";
  if (pathname === "/contact") return "contact";
  if (pathname === "/admin") return "admin";
  if (pathname.startsWith("/venue/")) return "venue";
  if (getExperienceDestinationId()) {
    if (getSharedExperienceId()) {
      return hasRegisteredAccount() ? "login" : "getstarted";
    }
    if (!hasRegisteredAccount()) return "getstarted";
    return "experience-detail";
  }
  if (
    pathname.startsWith("/experience/") &&
    !pathname.startsWith("/experience/host/")
  ) {
    return "experience-detail";
  }
  if (new URLSearchParams(window.location.search).has("venue")) {
    return hasRegisteredAccount() ? "explore" : "getstarted";
  }
  return "home";
}

export default function App() {
  const [active, setActive] = useState(getInitialPage);
  const [shouldPromptForSavedVenueReviews, setShouldPromptForSavedVenueReviews] =
    useState(false);

  useEffect(() => {
    const syncRoute = () => setActive(getInitialPage());
    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);

  const navigate = (page, itemId) => {
    const menuPages = [
      "community-guidelines",
      "help",
      "contact",
      "experience-host-basics",
      "listvenue",
    ];
    const menuOrigin =
      menuPages.includes(page) && !menuPages.includes(active)
        ? active
        : null;
    const shouldGateExperience =
      page === "experience-detail" && itemId && !hasRegisteredAccount();
    const destinationPage = shouldGateExperience ? "getstarted" : page;
    const hostStep = experienceHostSteps.find(
      (item) => item.page === destinationPage,
    );
    const nextPath =
      hostStep
        ? hostStep.path
        : destinationPage === "admin"
          ? "/admin"
          : destinationPage === "community-guidelines"
            ? "/community-guidelines"
            : destinationPage === "help"
              ? "/help"
              : destinationPage === "contact"
                ? "/contact"
                : page === "venue" && itemId
            ? `/venue/${encodeURIComponent(itemId)}`
            : page === "experience-detail" && itemId
              ? `/experience/${encodeURIComponent(itemId)}`
              : "/";
    const nextUrl = new URL(nextPath, window.location.origin);
    const experienceDestinationId = getExperienceDestinationId();
    if (
      ["getstarted", "login"].includes(destinationPage) &&
      experienceDestinationId
    ) {
      nextUrl.pathname = `/experience/${encodeURIComponent(experienceDestinationId)}`;
      nextUrl.searchParams.set("shared", "1");
    }
    if (shouldGateExperience) {
      nextUrl.searchParams.set("shared", "1");
    }
    const sharedVenueId = new URLSearchParams(window.location.search).get(
      "venue",
    );
    if (
      ["explore", "getstarted", "login"].includes(destinationPage) &&
      sharedVenueId
    ) {
      nextUrl.searchParams.set("venue", sharedVenueId);
    }
    if (
      window.location.pathname !== nextUrl.pathname ||
      window.location.search !== nextUrl.search
    ) {
      window.history.pushState(
        menuOrigin ? { comotMenuOrigin: menuOrigin } : {},
        "",
        nextUrl,
      );
    }
    setActive(destinationPage);
  };

  const navigateBackFromMenuPage = () => {
    const origin =
      window.sessionStorage.getItem("comotMenuOrigin") || "home";
    window.sessionStorage.removeItem("comotMenuOrigin");
    navigate(origin);
  };

  const handleLoginSuccess = useCallback(() => {
    if (!getExperienceDestinationId()) {
      setShouldPromptForSavedVenueReviews(true);
    }
  }, []);
  const completeSavedVenueReviewPrompt = useCallback(
    () => setShouldPromptForSavedVenueReviews(false),
    [],
  );

  const showBottomNav = ["explore", "experience", "profile"].includes(active);
  const experienceStep = experienceHostSteps.findIndex(
    (item) => item.page === active,
  );

  function renderPage() {
    if (active === "home") return <Home onNavigate={navigate} />;
    if (active === "explore") {
      return (
        <Explore
          onNavigate={navigate}
          shouldPromptForSavedVenueReviews={shouldPromptForSavedVenueReviews}
          onSavedVenueReviewPromptComplete={completeSavedVenueReviewPrompt}
        />
      );
    }
    if (active === "venue") return <VenueDetail onNavigate={navigate} />;
    if (active === "experience-detail") return <ExperienceDetail onNavigate={navigate} />;
    if (active === "experience" || experienceStep !== -1) {
      return (
        <Experience
          onNavigate={navigate}
          step={experienceStep === -1 ? null : experienceStep}
        />
      );
    }
    if (active === "getstarted") return <GetStarted onNavigate={navigate} />;
    if (active === "login") {
      return <Login onNavigate={navigate} onLoginSuccess={handleLoginSuccess} />;
    }
    if (active === "listvenue") return <ListYourVenue onNavigate={navigate} />;
    if (active === "admin") return <AdminDashboard onNavigate={navigate} />;
    if (active === "community-guidelines") {
      return (
        <InfoPage
          title="Community guidelines"
          onBack={navigateBackFromMenuPage}
          paragraphs={[
            "Comot exists to help people discover their cities and connect in safe, enjoyable, and respectful ways.",
            "Be considerate of other people, respect boundaries, follow venue and event rules, and communicate honestly.",
            "Harassment, discrimination, unsafe behavior, fraud, and unwanted contact are not tolerated.",
          ]}
        />
      );
    }
    if (active === "help") {
      return (
        <InfoPage
          title="Help"
          onBack={navigateBackFromMenuPage}
          paragraphs={[
            "Find answers and account support here.",
            "For account, event, venue, or app help, contact the Comot team through the Contact page.",
          ]}
        />
      );
    }
    if (active === "contact") {
      return (
        <InfoPage
          title="Contact"
          onBack={navigateBackFromMenuPage}
          paragraphs={[
            "Questions, feedback, and support requests can be sent to the Comot team.",
          ]}
          action={{ label: "Email Comot", href: "mailto:hello@comot.app" }}
        />
      );
    }
    return <Profile onNavigate={navigate} />;
  }

  return (
    <div
      className={`app-shell min-h-screen flex flex-col${showBottomNav ? " has-bottom-nav" : ""}`}
      style={{ background: "#f7f2e8" }}
    >
      <main className="flex-1">
        <div className="mx-auto w-full">{renderPage()}</div>
      </main>

      {showBottomNav && (
        <BottomNav active={active} onChange={(page) => navigate(page)} />
      )}
    </div>
  );
}
