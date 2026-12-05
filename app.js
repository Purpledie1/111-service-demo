"use strict";
document.documentElement.classList.add("has-js");
const menuButton = document.querySelector("#menu");
const mobileNav = document.querySelector("#mobile-nav");
menuButton.hidden = false;
function toggleMenu(open) {
  mobileNav.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
}
menuButton.addEventListener("click", () => toggleMenu(mobileNav.hidden));
document.addEventListener("click", event => {
  if (!event.target.closest("header") || event.target.closest("nav a")) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !mobileNav.hidden) {
    toggleMenu(false);
    menuButton.focus();
  }
});
matchMedia("(min-width:761px)").addEventListener("change", () => toggleMenu(false));

const modes = document.querySelector(".switch");
modes.hidden = false;
modes.addEventListener("click", event => {
  const button = event.target.closest("[data-mode]");
  if (!button) return;
  document.querySelector(".service-list").classList.toggle("names-mode", button.dataset.mode === "names");
  for (const option of modes.querySelectorAll("button")) {
    option.setAttribute("aria-pressed", String(option === button));
  }
});

const quickCall = document.querySelector(".quick-call");
const hero = document.querySelector(".hero");
const contacts = document.querySelector("#contacts");
const observed = new Map();
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) observed.set(entry.target, entry.isIntersecting);
  quickCall.hidden = observed.get(hero) !== false || observed.get(contacts) !== false;
});
observer.observe(hero);
observer.observe(contacts);
