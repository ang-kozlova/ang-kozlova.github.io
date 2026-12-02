"use strict";

const themeToggle = document.querySelector(".theme-toggle");
const themeRoot = document.documentElement;
const themeLabel = themeToggle.querySelector(".theme-label");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let themeTransition;

function updateThemeToggle() {
  themeLabel.textContent = themeRoot.dataset.theme === "dark" ? "Светлая тема" : "Тёмная тема";
}

function applyTheme(theme) {
  themeRoot.dataset.theme = theme;
  updateThemeToggle();
  try {
    localStorage.setItem("gift-theme", theme);
  } catch {
    // The theme still works when storage is disabled.
  }
}

themeToggle.addEventListener("click", () => {
  if (themeTransition) return;

  const theme = themeRoot.dataset.theme === "dark" ? "light" : "dark";
  if (reducedMotion.matches) {
    applyTheme(theme);
    return;
  }

  if (typeof document.startViewTransition === "function") {
    themeTransition = document.startViewTransition(() => applyTheme(theme));
    const clearTransition = () => { themeTransition = undefined; };
    themeTransition.finished.then(clearTransition, clearTransition);
    return;
  }

  applyTheme(theme);
  document.querySelector("main").animate(
    [{ opacity: .58 }, { opacity: 1 }],
    { duration: 360, easing: "ease-out" },
  );
});

updateThemeToggle();
themeToggle.hidden = false;
