"use strict";

const select = (selector) => document.querySelector(selector);
const all = (selector) => document.querySelectorAll(selector);
const twoDigits = (number) => String(number).padStart(2, "0");
const photoByName = new Map(workshop.photos.map(photo => [photo.file, photo]));

function setPhoto(image, photo, sizes) {
  const base = "assets/" + photo.file;
  image.alt = photo.alt + ". Иллюстрация.";
  image.sizes = sizes;
  image.srcset = base + "-sm.webp 720w, " + base + ".webp 1440w";
  image.src = base + ".webp";
}

function setLink(link, key) {
  if (key === "phone") {
    link.href = workshop.phoneHref;
  } else {
    link.href = workshop.links[key];
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
}

all("[data-text]").forEach(node => { node.textContent = workshop[node.dataset.text]; });
all("[data-link]").forEach(link => setLink(link, link.dataset.link));
all("[data-photo]").forEach(image => setPhoto(image, photoByName.get(image.dataset.photo), "(max-width:680px) 96vw, 48vw"));
document.title = workshop.name + " — автосервис " + workshop.cityPhrase + " · демоверсия";

const menuToggle = select("#menu-toggle");
const menu = select("#primary-nav");
function setMenu(open) {
  menu.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.firstElementChild.textContent = open ? "Закрыть" : "Меню";
}
menuToggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", event => { if (event.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener("click", event => {
  if (!event.target.closest(".header") && menu.classList.contains("open")) setMenu(false);
});
matchMedia("(min-width:681px)").addEventListener("change", () => setMenu(false));

const viewer = select("#viewer");
let frame = 0;
function showFrame(index) {
  const count = workshop.photos.length;
  frame = (index + count) % count;
  const photo = workshop.photos[frame];
  const number = twoDigits(frame + 1);
  setPhoto(select("#hero-photo"), photo, "(max-width:680px) 96vw, 56vw");
  select("#slide-number").textContent = number;
  select("#slide-total").textContent = "/ " + twoDigits(count);
  select("#slide-title").textContent = photo.title;
  if (viewer.open) {
    setPhoto(select("#viewer-photo"), photo, "(max-width:1100px) 94vw, 1000px");
    select("#viewer-caption").textContent = number + " / " + twoDigits(count) + " · " + photo.title;
  }
}
all("[data-slide]").forEach(button => button.addEventListener("click", () => showFrame(frame + Number(button.dataset.slide))));
select("#expand-photo").addEventListener("click", () => {
  viewer.showModal();
  showFrame(frame);
});
select("#close-viewer").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", event => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
});
viewer.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showFrame(frame + (event.key === "ArrowLeft" ? -1 : 1));
  }
});
showFrame(0);

function showServicePhoto(service) {
  const photo = photoByName.get(service.photo);
  setPhoto(select("#service-photo"), photo, "(max-width:680px) 1px, 36vw");
  select("#service-caption").textContent = photo.title + " · Иллюстрация";
}

const serviceList = select("#service-list");
select("#service-count").textContent = twoDigits(workshop.services.length) + " направлений";
workshop.services.forEach((service, index) => {
  const row = document.createElement("details");
  row.className = "service-row";
  row.name = "services";
  row.open = index === 0;
  row.innerHTML = '<summary><span class="service-no"></span><span class="service-name"></span><span class="indicator" aria-hidden="true"></span></summary><div class="details-body"><p></p><a class="textlink">Уточнить стоимость</a></div>';
  row.querySelector(".service-no").textContent = twoDigits(index + 1);
  row.querySelector(".service-name").textContent = service.title;
  row.querySelector("p").textContent = service.text;
  setLink(row.querySelector("a"), "phone");
  const photo = document.createElement("img");
  photo.className = "mobile-service-photo";
  photo.loading = "lazy";
  const photoNote = document.createElement("span");
  photoNote.className = "mobile-photo-note small-caption";
  photoNote.textContent = "Иллюстрация";
  row.querySelector(".details-body").prepend(photo, photoNote);
  row.addEventListener("toggle", () => {
    if (!row.open) return;
    showServicePhoto(service);
    if (!photo.hasAttribute("src")) setPhoto(photo, photoByName.get(service.photo), "(max-width:680px) 90vw, 1px");
  });
  serviceList.append(row);
});
showServicePhoto(workshop.services[0]);

