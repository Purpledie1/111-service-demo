"use strict";
(() => {
  const dialog = document.querySelector("#booking");
  const form = dialog.querySelector("form");
  const fields = form.elements;
  const carStep = dialog.querySelector("#car-step");
  const visitStep = dialog.querySelector("#visit-step");
  const progress = dialog.querySelector("#step-label");
  const back = dialog.querySelector("#back");
  const advance = dialog.querySelector("#advance");
  const receipt = dialog.querySelector("#receipt");
  const error = form.querySelector("[role=alert]");
  let pending = false;
  const dayFormat = new Intl.DateTimeFormat("sv-SE", { timeZone:"Asia/Irkutsk", year:"numeric", month:"2-digit", day:"2-digit" });
  const today = () => dayFormat.format(new Date());
  const weekend = day => [0,6].includes(new Date(day + "T12:00:00Z").getUTCDay());
  function nextWorkday() {
    const day = new Date(today() + "T12:00:00Z");
    while ([0,6].includes(day.getUTCDay())) day.setUTCDate(day.getUTCDate()+1);
    return day.toISOString().slice(0,10);
  }
  function clearError() {
    error.textContent = "";
    form.querySelectorAll("[aria-invalid]").forEach(input => {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-errormessage");
    });
  }
  error.id = "booking-error";
  function invalid(input, message) {
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-errormessage", error.id);
    error.textContent = message;
    input.focus();
    return false;
  }
  function step(second, focus = true) {
    clearError();
    carStep.hidden = second;
    visitStep.hidden = !second;
    back.hidden = !second;
    progress.textContent = second ? "2 из 2 · Визит" : "1 из 2 · Автомобиль";
    advance.textContent = second ? "Показать заявку мастера" : "Далее";
    if (focus) (second ? fields.date : fields.service).focus();
  }
  function reset() {
    form.reset();
    form.querySelectorAll("details").forEach(item => {item.open = false;});
    receipt.hidden = true;
    form.hidden = false;
    step(false, false);
    updateHint();
  }
  function updateHint() {
    fields.problem.placeholder = fields.service.selectedOptions[0]?.dataset.hint || "Что нужно проверить?";
  }
  function displayPhone(digits) {
    if (!digits) return "";
    const number = digits.slice(0,10);
    let result = "+7 (" + number.slice(0,3);
    if (number.length > 3) result += ") " + number.slice(3,6);
    if (number.length > 6) result += "-" + number.slice(6,8);
    if (number.length > 8) result += "-" + number.slice(8);
    return result;
  }
  fields.phone.addEventListener("focus", () => { if (!fields.phone.value) fields.phone.value = "+7 "; });
  fields.phone.addEventListener("input", () => {
    const input = fields.phone;
    const raw = input.value;
    const before = raw.slice(0,input.selectionStart).replace(/\D/g,"").length;
    const digits = raw.replace(/\D/g,"");
    const hasPrefix = raw.startsWith("+7") || (digits.length === 11 && /^[78]/.test(digits));
    input.value = displayPhone(hasPrefix ? digits.slice(1) : digits);
    let seen = 0, pos = 0;
    const digitLimit = Math.max(0, before + (hasPrefix ? 0 : 1));
    while (pos < input.value.length && seen < digitLimit) {
      if (/\d/.test(input.value[pos])) seen++;
      pos++;
    }
    input.setSelectionRange(pos,pos);
  });
  document.querySelectorAll(".book").forEach(link => link.addEventListener("click", event => {
    event.preventDefault();
    if (!receipt.hidden) reset();
    if (link.dataset.service && !pending) {
      fields.service.value = link.dataset.service;
      updateHint();
      step(false, false);
    }
    fields.date.min = today();
    dialog.showModal();
    dialog.querySelector("#book-title").focus();
  }));
  fields.service.addEventListener("change",updateHint);
  form.addEventListener("input",clearError);
  dialog.querySelector(".dismiss").addEventListener("click",()=>dialog.close());
  dialog.querySelector(".fill-example").addEventListener("click",()=>{
    if (!fields.service.value) fields.service.selectedIndex = 1;
    fields.car.value = "Zeekr 001";
    fields.phone.value = "+7 (000) 000-00-00";
    fields.date.value = nextWorkday();
    fields.period.selectedIndex = 1;
    fields.client.value = "Алексей";
    fields.problem.value = "Тестовое обращение по выбранной услуге.";
    updateHint();
    clearError();
    progress.textContent = (visitStep.hidden ? "1 из 2 · Автомобиль" : "2 из 2 · Визит") + " · Пример заполнен";
  });
  back.addEventListener("click",()=>step(false));
  dialog.querySelector("#another").addEventListener("click",()=>{reset();fields.service.focus();});
  function showReceipt(ticket) {
    const pairs = [
      ["Номер",ticket.id],["Создана",new Date(ticket.createdAt).toLocaleString("ru-RU",{timeZone:"Asia/Irkutsk"})+" · Иркутск"],
      ["Статус","Новая · демо"],["Клиент",ticket.name || "Имя не указано"],["Телефон",ticket.phone],
      ["Автомобиль",ticket.car],["Услуга",ticket.serviceTitle],["Желаемый визит",ticket.date.split("-").reverse().join(".")+" · "+ticket.period],
      ["Описание",ticket.problem || "Без описания"],["Источник",ticket.source]
    ];
    const list = receipt.querySelector("dl");
    list.replaceChildren();
    for (const [label,value] of pairs) {
      const dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = label;
      dd.textContent = value;
      list.append(dt,dd);
    }
    form.hidden = true;
    receipt.hidden = false;
    receipt.querySelector("h3").focus();
  }
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if (pending) return;
    clearError();
    if (!fields.service.value) return invalid(fields.service,"Выберите услугу.");
    if (!fields.car.value.trim()) return invalid(fields.car,"Введите марку и модель автомобиля.");
    if (visitStep.hidden) {step(true);return;}
    const date = fields.date.value;
    if (!date || date < today() || weekend(date)) return invalid(fields.date,"Выберите сегодняшний или будущий будний день по времени Иркутска.");
    if (!fields.period.value) return invalid(fields.period,"Выберите предпочтительный период.");
    if (fields.phone.value !== "+7 (000) 000-00-00") return invalid(fields.phone,"Введите тестовый номер +7 (000) 000-00-00.");
    const request = {serviceId:fields.service.value,serviceTitle:fields.service.selectedOptions[0].textContent,
      car:fields.car.value.trim(),problem:fields.problem.value.trim(),name:fields.client.value.trim(),
      phone:fields.phone.value,date,period:fields.period.value};
    pending = true;
    const controls = [...form.querySelectorAll("input,select,textarea,button")];
    controls.forEach(c=>{c.disabled = true;});
    advance.textContent = "Готовим пример…";
    form.setAttribute("aria-busy","true");
    try {showReceipt(await window.bookingTransport.submit(request));}
    catch {error.textContent = "Не удалось подготовить пример. Данные сохранены в форме. Попробуйте ещё раз.";}
    finally {
      pending = false;
      controls.forEach(c=>{c.disabled = false;});
      advance.textContent = "Показать заявку мастера";
      form.removeAttribute("aria-busy");
      if (!form.hidden && dialog.open) advance.focus();
    }
  });
  updateHint();
})();
