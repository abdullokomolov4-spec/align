/* Meta IT School: sahifalar, animatsiyalar va Telegramga yuboradigan forma. */

/* ====== SOZLAMALAR ======
   Bot token va kanal ID shu yerda. Tokenni almashtirsangiz, faqat shu qatorni o'zgartiring. */
const CONFIG = {
  BOT_TOKEN: "8725691747:AAEhslmb_B_Yv-VIky91SgUS0TcwXu8xHtw",
  CHAT_ID: "-1005912534297",
  COOLDOWN_SECONDS: 20
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ====== Sahifalar (hash orqali) ====== */
const PAGES = ["bosh", "kurslar", "haqimizda", "natijalar", "royxat"];

function currentPage() {
  const h = (location.hash || "").replace("#", "");
  return PAGES.includes(h) ? h : "bosh";
}

function showPage(first) {
  const name = currentPage();
  $$(".page").forEach(p => { p.hidden = p.id !== "page-" + name; });
  const active = $("#page-" + name);
  document.title = active.dataset.title || "Meta IT School";
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === name));
  closeMenu();
  if (!first) window.scrollTo({ top: 0, behavior: "auto" });
  observeVisible();
}
window.addEventListener("hashchange", () => showPage(false));

/* ====== Mobil menyu ====== */
const burger = $("#burger"), menu = $("#menu");
function closeMenu() {
  menu.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
  burger.setAttribute("aria-label", "Menyuni ochish");
}
burger.addEventListener("click", () => {
  const open = !menu.classList.contains("open");
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Menyuni yopish" : "Menyuni ochish");
});
document.addEventListener("click", e => {
  if (!menu.contains(e.target) && !burger.contains(e.target)) closeMenu();
});

/* Joriy sahifaga havola bosilsa, tepaga qaytish */
document.addEventListener("click", e => {
  const a = e.target.closest("[data-link]");
  if (!a) return;
  if (a.dataset.course) {
    const sel = $("#direction");
    if (sel) sel.value = a.dataset.course;
  }
  const target = (a.getAttribute("href") || "").replace("#", "");
  if (target === currentPage()) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

/* ====== Tugma animatsiyasi (ripple) ====== */
document.addEventListener("pointerdown", e => {
  const b = e.target.closest(".btn");
  if (!b) return;
  const r = b.getBoundingClientRect();
  const size = Math.max(r.width, r.height);
  const s = document.createElement("span");
  s.className = "ripple";
  s.style.width = s.style.height = size + "px";
  s.style.left = (e.clientX - r.left - size / 2) + "px";
  s.style.top = (e.clientY - r.top - size / 2) + "px";
  b.appendChild(s);
  setTimeout(() => s.remove(), 650);
});

/* ====== Ko'ringanda animatsiya va sanagich ====== */
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const io = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target;
    el.classList.add("in");
    if (el.dataset.count) countUp(el);
    io.unobserve(el);
  });
}, { threshold: .15 }) : null;

function observeVisible() {
  $$(".rv, [data-count]").forEach(el => {
    if (el.closest("[hidden]")) return;
    if (!io) { el.classList.add("in"); return; }
    if (!el.classList.contains("in") || (el.dataset.count && !el.dataset.done)) io.observe(el);
  });
}

function countUp(el) {
  if (el.dataset.done || reduce) { el.dataset.done = "1"; return; }
  el.dataset.done = "1";
  const end = +el.dataset.count, suffix = el.dataset.suffix || "";
  const t0 = performance.now(), dur = 1200;
  (function step(t) {
    const p = Math.min((t - t0) / dur, 1);
    const v = Math.round(end * (1 - Math.pow(1 - p, 3)));
    el.textContent = v + suffix;
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}

/* ====== Forma ====== */
const form = $("#regForm");
const note = $("#formNote");
const submitBtn = $("#submitBtn");

function fmtPhone(raw) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("998")) d = d.slice(3);
  d = d.slice(0, 9);
  let out = "+998";
  if (d.length > 0) out += " (" + d.slice(0, 2);
  if (d.length >= 2) out += ")";
  if (d.length > 2) out += " " + d.slice(2, 5);
  if (d.length > 5) out += "-" + d.slice(5, 7);
  if (d.length > 7) out += "-" + d.slice(7, 9);
  return d.length ? out : "";
}
function phoneDigits(v) {
  let d = v.replace(/\D/g, "");
  if (d.startsWith("998")) d = d.slice(3);
  return d;
}
$("#phone").addEventListener("input", e => { e.target.value = fmtPhone(e.target.value); });
$("#phone").addEventListener("focus", e => { if (!e.target.value) e.target.value = "+998 ("; });
$("#phone").addEventListener("blur", e => { if (phoneDigits(e.target.value).length === 0) e.target.value = ""; });

const NAME_RE = /^[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳʻʼ'’`\- ]{2,40}$/;
function setErr(name, msg) {
  const f = form.elements[name].closest(".field");
  f.classList.toggle("bad", !!msg);
  $('[data-err="' + name + '"]').textContent = msg || "";
}
function validate() {
  const v = n => form.elements[n].value.trim();
  let ok = true;
  const check = (n, cond, msg) => { setErr(n, cond ? "" : msg); if (!cond) ok = false; };
  check("firstName", NAME_RE.test(v("firstName")), "Ismingizni to'g'ri kiriting");
  check("lastName", NAME_RE.test(v("lastName")), "Familiyangizni to'g'ri kiriting");
  check("phone", phoneDigits(v("phone")).length === 9, "Telefon raqamni to'liq kiriting");
  const age = +v("age");
  check("age", Number.isInteger(age) && age >= 5 && age <= 70, "Yoshni 5 dan 70 gacha kiriting");
  check("direction", v("direction") !== "", "Yo'nalishni tanlang");
  return ok;
}
["firstName", "lastName", "phone", "age", "direction"].forEach(n => {
  form.elements[n].addEventListener("input", () => setErr(n, ""));
  form.elements[n].addEventListener("change", () => setErr(n, ""));
});

function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

function buildMessage(d) {
  const time = new Date().toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" });
  return [
    "🎓 <b>Yangi ariza | Meta IT School</b>",
    "",
    "👤 <b>Ism:</b> " + esc(d.firstName),
    "👤 <b>Familiya:</b> " + esc(d.lastName),
    "📞 <b>Telefon:</b> " + esc(d.phone),
    "🎂 <b>Yosh:</b> " + esc(d.age),
    "📚 <b>Yo'nalish:</b> " + esc(d.direction),
    "",
    "🕒 " + time
  ].join("\n");
}

async function sendToTelegram(d) {
  if (!CONFIG.BOT_TOKEN) return { demo: true };
  const body = new URLSearchParams({
    chat_id: CONFIG.CHAT_ID,
    text: buildMessage(d),
    parse_mode: "HTML"
  });
  const res = await fetch("https://api.telegram.org/bot" + CONFIG.BOT_TOKEN + "/sendMessage", {
    method: "POST",
    body
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) throw new Error(json.description || ("HTTP " + res.status));
  return json;
}

function setNote(msg, kind) {
  note.textContent = msg || "";
  note.className = "form-note" + (kind ? " " + kind : "");
}

function cooldownLeft() {
  try {
    const t = +localStorage.getItem("meta-last-submit") || 0;
    return Math.max(0, Math.ceil((t + CONFIG.COOLDOWN_SECONDS * 1000 - Date.now()) / 1000));
  } catch (e) { return 0; }
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  setNote("");
  if (!validate()) {
    const first = $(".field.bad input, .field.bad select", form);
    if (first) first.focus();
    return;
  }
  const left = cooldownLeft();
  if (left > 0) { setNote("Iltimos, " + left + " soniyadan keyin qayta urinib ko'ring.", "bad"); return; }

  const data = {
    firstName: form.elements.firstName.value.trim(),
    lastName: form.elements.lastName.value.trim(),
    phone: "+998" + phoneDigits(form.elements.phone.value),
    age: form.elements.age.value.trim(),
    direction: form.elements.direction.value
  };

  submitBtn.classList.add("loading");
  try {
    const r = await sendToTelegram(data);
    try { localStorage.setItem("meta-last-submit", String(Date.now())); } catch (er) {}
    showModal(r.demo
      ? "Bu ko'rib chiqish rejimi, shuning uchun ariza Telegramga yuborilmadi. Haqiqiy saytda ariza botga boradi."
      : "Rahmat, " + data.firstName + "! Administrator tez orada siz bilan bog'lanadi.");
    form.reset();
  } catch (err) {
    setNote("Arizani yuborib bo'lmadi. Internetni tekshirib qayta urinib ko'ring yoki +998 94 154 44 88 raqamiga qo'ng'iroq qiling.", "bad");
    console.error("Telegram xatosi:", err);
  } finally {
    submitBtn.classList.remove("loading");
  }
});

/* ====== Modal ====== */
const modal = $("#modal");
function showModal(text) {
  $("#modalText").textContent = text;
  modal.hidden = false;
  $("#modalClose").focus();
}
function hideModal() { modal.hidden = true; }
$("#modalClose").addEventListener("click", hideModal);
modal.addEventListener("click", e => { if (e.target === modal) hideModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { hideModal(); closeMenu(); } });

/* ====== Kartalar uchun yengil 3D effekt ====== */
if (!reduce && window.matchMedia("(hover: hover)").matches) {
  $$(".tilt").forEach(c => {
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = "perspective(800px) rotateX(" + (-y * 5) + "deg) rotateY(" + (x * 5) + "deg) translateY(-3px)";
    });
    c.addEventListener("pointerleave", () => { c.style.transform = ""; });
  });
}

/* ====== Sarlavha soyasi va yil ====== */
const header = $("#header");
window.addEventListener("scroll", () => {
  header.style.boxShadow = window.scrollY > 8 ? "0 10px 30px -18px rgba(0,0,0,.8)" : "none";
}, { passive: true });
$("#year").textContent = new Date().getFullYear();

showPage(true);