/* Language, storage and small helpers shared by both pages */
const store = {
  get(k, d) { try { const v = localStorage.getItem("rsp." + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("rsp." + k, JSON.stringify(v)); return true; } catch { return false; } }
};
let lang = new URLSearchParams(location.search).get("lang") || store.get("lang", null) || (navigator.language || "").slice(0, 2);
if (!["en", "te", "hi"].includes(lang)) lang = "en";
/* Texts are written [English, Telugu]; the Hindi is looked up in lang-hi.js by the English text */
const hindi = en => HI[en] ?? en;
const T = (en, te, hi) => (lang === "te" ? te : lang === "hi" ? hi ?? hindi(en) : en);
const L = p => (p ? T(p[0], p[1]) : "");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const digits = s => String(s || "").replace(/\D/g, "");
/* With no number saved, WhatsApp opens and lets the person choose the contact */
const waLink = (text, num) => "https://wa.me/" + digits(num) + "?text=" + encodeURIComponent(text);

function setLang(l) {
  lang = l; store.set("lang", l);
  document.documentElement.lang = l;
  document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
  document.dispatchEvent(new Event("langchange"));
}
document.addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (b) setLang(b.dataset.lang); });

const plate = (id, b, on, attr) => `<button class="plate" type="button" ${attr}="${id}" aria-pressed="${on}"><i aria-hidden="true"></i><b>${esc(T(b.name, b.te))}</b><small>${esc(b.make)}</small></button>`;

const ICON = {
  kick: '<circle cx="15" cy="24" r="9"/><circle cx="13" cy="24" r="2"/><path class="y" d="M24 24h19v8M35 24v6"/>',
  bolt: '<path class="y" d="M27 5L11 27h11l-3 16 18-24H25z"/>',
  sun: '<path d="M6 36h36M13 36a11 11 0 0 1 22 0"/><path class="y" d="M24 9v8M9 18l5 5M39 18l-5 5"/>',
  stop: '<circle cx="24" cy="24" r="17"/><path class="y" d="M18 17v14M30 17v14"/>',
  rain: '<path d="M14 27a8 8 0 0 1 1-16 11 11 0 0 1 20 3 7 7 0 0 1 0 13z"/><path class="y" d="M16 34l-2 6M25 34l-2 6M34 34l-2 6"/>',
  drop: '<path d="M24 6c8 11 13 16 13 23a13 13 0 0 1-26 0c0-7 5-12 13-23z"/><path class="y" d="M18 30a6 6 0 0 0 6 6"/>',
  gauge: '<path d="M7 34a17 17 0 1 1 34 0"/><path class="y" d="M24 34l-9-10"/><path d="M4 40h40"/>',
  sound: '<path d="M8 19h7l10-9v28l-10-9H8z"/><path class="y" d="M32 18a9 9 0 0 1 0 12M37 12a17 17 0 0 1 0 24"/>',
  smoke: '<path d="M5 38h22"/><path d="M5 32h22v12H5z"/><path class="y" d="M32 34c8 0 10-7 3-8-6-1-5-8 1-8s8-6 2-9"/>',
  heat: '<path d="M19 28V10a5 5 0 0 1 10 0v18a9 9 0 1 1-10 0z"/><path class="y" d="M24 17v19"/>',
  leak: '<path d="M9 9h30v14H9zM18 23v6h12v-6"/><path class="y" d="M24 34c3 4 4 5 4 7a4 4 0 0 1-8 0c0-2 1-3 4-7z"/>',
  brake: '<circle cx="24" cy="24" r="17"/><path class="y" d="M15 15a13 13 0 0 0 0 18M33 15a13 13 0 0 1 0 18"/><circle cx="24" cy="24" r="4"/>',
  belt: '<circle cx="14" cy="24" r="5"/><circle cx="35" cy="24" r="4"/><path class="y" d="M14 13h21a11 11 0 0 1 0 22H14a11 11 0 0 1 0-22z"/>',
  gear: '<circle cx="24" cy="24" r="6"/><path class="y" d="M24 7v6M24 35v6M7 24h6M35 24h6M12 12l4 4M32 32l4 4M36 12l-4 4M16 32l-4 4"/><circle cx="24" cy="24" r="12"/>',
  chain: '<rect x="4" y="18" width="18" height="12" rx="6"/><rect x="26" y="18" width="18" height="12" rx="6"/><path class="y" d="M17 24h14"/>',
  wheel: '<circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="3"/><path class="y" d="M5 14c-3 6-3 14 0 20M43 14c3 6 3 14 0 20"/>',
  battery: '<rect x="6" y="15" width="36" height="24" rx="2"/><path d="M13 15V9h6v6M29 15V9h6v6"/><path class="y" d="M13 27h7M28 27h7M31.500 23.500v7"/>',
  lamp: '<path d="M26 10c-13 0-18 7-18 14s5 14 18 14z"/><path class="y" d="M32 14h10M32 24h10M32 34h10"/>',
  engine: '<path d="M12 18h6v-5h12v5h5l4 5h4v12h-4l-3 4H16l-4-5H9v5M9 22v8M16 9h16"/><path class="y" d="M26 22l-5 7h6l-4 6"/>'
};
const icon = k => `<span class="ic"><svg viewBox="0 0 48 48" aria-hidden="true">${ICON[k]}</svg></span>`;

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
