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

const photoDialog = document.querySelector("#photo-dialog");
const photos = [...document.querySelectorAll("[data-photo]")];
let currentPhoto = 0;
function changePhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const item = photos[currentPhoto];
  const image = photoDialog.querySelector("img");
  image.src = item.href;
  image.alt = item.querySelector("img").alt;
  photoDialog.querySelector("p").textContent = item.parentElement.querySelector("figcaption").textContent;
}
photos.forEach((item,index) => item.addEventListener("click", event => {
  event.preventDefault();
  changePhoto(index);
  photoDialog.showModal();
}));
photoDialog.querySelector(".dismiss").addEventListener("click",()=>photoDialog.close());
photoDialog.querySelectorAll("[data-dir]").forEach(button => button.addEventListener("click",()=>changePhoto(currentPhoto + Number(button.dataset.dir))));
photoDialog.addEventListener("keydown",event=>{
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault();
    changePhoto(currentPhoto + (event.key === "ArrowRight" ? 1 : -1));
  }
});
const mapLoader = document.querySelector(".map-load");
mapLoader.hidden = false;
mapLoader.addEventListener("click",()=>{
  const map = document.createElement("iframe");
  map.src = mapLoader.dataset.map;
  map.title = "111 Сервис на Яндекс Картах";
  map.referrerPolicy = "no-referrer";
  mapLoader.replaceWith(map);
  map.focus();
});
const search = document.querySelector("#find-service");
const emptyResults = document.querySelector("#empty-services");
search.parentElement.hidden = false;
function filterServices() {
  const query = search.value.toLocaleLowerCase("ru").trim();
  let count = 0;
  document.querySelectorAll(".service").forEach(row => {
    row.hidden = !(row.textContent + " " + row.dataset.keywords).toLocaleLowerCase("ru").includes(query);
    if (!row.hidden) count++;
  });
  emptyResults.hidden = count > 0;
}
search.addEventListener("input",filterServices);
emptyResults.querySelector("button").addEventListener("click",()=>{
  search.value = "";
  filterServices();
  search.focus();
});
