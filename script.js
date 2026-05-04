(function () {
  "use strict";

  const STORAGE_KEY = "eclipso-theme";
  const html = document.documentElement;
  const toggleBtn = document.getElementById("themeToggle");
  const toggleLabel = document.getElementById("toggleLabel");

  //  1. DETERMINE INITIAL THEME
  //  Priority: localStorage > system preference > light
  function getSystemPreference() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function getSavedTheme() {
    return localStorage.getItem(STORAGE_KEY);
  }

  function getInitialTheme() {
    const saved = getSavedTheme();
    if (saved === "dark" || saved === "light") return saved;
    return getSystemPreference();
  }

  //  2. APPLY THEME
  function applyTheme(theme) {
    html.setAttribute("data-theme", theme);
    if (toggleLabel) {
      toggleLabel.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
    }
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-pressed", theme === "dark");
      toggleBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
      );
    }
  }

  //  3. SAVE & TOGGLE
  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // localStorage might be unavailable in some contexts; fail silently
      console.warn("localStorage unavailable:", e);
    }
  }

  function toggleTheme() {
    const current = html.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    saveTheme(next);

    // Ripple micro-animation on the button
    if (toggleBtn) {
      toggleBtn.classList.add("toggling");
      setTimeout(() => toggleBtn.classList.remove("toggling"), 300);
    }
  }

  //  4. LISTEN FOR SYSTEM PREFERENCE CHANGES
  //     (only if user hasn't set a manual preference)
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", (e) => {
      const saved = getSavedTheme();
      if (!saved) {
        // No manual preference — follow system
        applyTheme(e.matches ? "dark" : "light");
      }
    });

  //  5. INIT
  const initialTheme = getInitialTheme();
  applyTheme(initialTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", toggleTheme);
  }

  //  6. EXPOSE GLOBALLY (multi-page convenience)
  window.EclipsoTheme = {
    toggle: toggleTheme,
    set: (t) => {
      applyTheme(t);
      saveTheme(t);
    },
    get: () => html.getAttribute("data-theme"),
    clear: () => {
      localStorage.removeItem(STORAGE_KEY);
      applyTheme(getSystemPreference());
    },
  };

  //  7. LOG CONFIRMATION
  console.log(
    `%c✦ Eclipso Theme %c${initialTheme.toUpperCase()} %c(${getSavedTheme() ? "localStorage" : "system default"})`,
    "color: #C9622F; font-weight:bold",
    "color: #E8845A; font-weight:bold",
    "color: #888; font-weight:normal",
  );
})();
