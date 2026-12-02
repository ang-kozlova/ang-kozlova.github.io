"use strict";

const themeToggle = document.querySelector(".theme-toggle");
const themeRoot = document.documentElement;

function updateThemeToggle() {
  themeToggle.setAttribute("aria-pressed", String(themeRoot.dataset.theme === "dark"));
}

themeToggle.addEventListener("click", () => {
  const dark = themeRoot.dataset.theme !== "dark";
  themeRoot.dataset.theme = dark ? "dark" : "light";
  updateThemeToggle();
  try {
    localStorage.setItem("gift-theme", themeRoot.dataset.theme);
  } catch {
    // The theme still works when storage is disabled.
  }
});

updateThemeToggle();
themeToggle.hidden = false;
