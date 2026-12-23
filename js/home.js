const SERVICES = [
  ["Full service", "ఫుల్ సర్వీస్", "Oil change, brakes, chain, plug, tappet and washing", "ఆయిల్ మార్పు, బ్రేకులు, చైన్, ప్లగ్, టాపెట్, వాష్", "gauge", "service"],
  ["Engine work", "ఇంజిన్ పని", "Smoke, noise, low compression, oil leaks", "పొగ, శబ్దం, కంప్రెషన్ తక్కువ, ఆయిల్ లీక్", "engine", "smoke"],
  ["Self start and electrical", "సెల్ఫ్ స్టార్ట్, ఎలక్ట్రికల్", "Battery, charging, lights, horn, wiring", "బ్యాటరీ, చార్జింగ్, లైట్లు, హారన్, వైరింగ్", "bolt", "selfstart"],
  ["Low mileage and pickup", "మైలేజ్, పికప్ తక్కువ", "Fuel system, air filter, clutch", "ఫ్యూయల్ సిస్టమ్, ఎయిర్ ఫిల్టర్, క్లచ్", "smoke", "mileage"],
  ["Brakes", "బ్రేకులు", "Shoes, cables, disc pads and fluid", "షూస్, కేబుల్స్, డిస్క్ ప్యాడ్‌లు, ఫ్లూయిడ్", "brake", "brake"],
  ["Scooter belt and clutch", "స్కూటర్ బెల్ట్, క్లచ్", "Drive belt, rollers, clutch shoes", "డ్రైవ్ బెల్ట్, రోలర్లు, క్లచ్ షూస్", "belt", "judder"],
  ["Chain and sprocket", "చైన్, స్ప్రాకెట్", "Cleaning, setting and replacement", "క్లీనింగ్, సెట్టింగ్, మార్పు", "chain", "chain"],
  ["Tyres, bearings and suspension", "టైర్లు, బేరింగ్‌లు, సస్పెన్షన్", "Handle shake, wheel play, fork oil", "హ్యాండిల్ వణుకు, వీల్ ప్లే, ఫోర్క్ ఆయిల్", "wheel", "wobble"]
];
const $ = id => document.getElementById(id);
const num = n => Number(n).toLocaleString("en-IN");
let dueBike = store.get("bike", "activa"); if (!BIKES[dueBike]) dueBike = "activa";

function drawDue() {
  $("duePlates").innerHTML = Object.entries(BIKES).map(([id, b]) => plate(id, b, id === dueBike, "data-due")).join("");
  const b = BIKES[dueBike], km = Math.max(0, Math.min(300000, Number($("km").value) || 0));
  const word = { R: ["Change", "మార్చాలి"], C: ["Clean", "క్లీన్ చేయాలి"], I: ["Check", "చూడాలి"] };
  const list = b.due.map(([en, te, gap, act]) => {
    const next = (Math.floor(km / gap) + 1) * gap, left = next - km;
    return { en, te, act, next, left, pc: Math.round(100 * (gap - left) / gap), soon: left <= 500 };
  }).sort((a, c) => a.left - c.left);
  $("first").innerHTML = list.slice(0, 3).map(d => `<div class="${d.soon ? "soon" : ""}"><span>${esc(T(d.en, d.te))}</span><b>${num(d.left)}</b><small>${esc(T("km left", "కి.మీ. ఉంది"))}</small></div>`).join("");
  $("bars").innerHTML = list.map(d => `<li><div><b>${esc(T(d.en, d.te))}</b><span class="${d.soon ? "soon" : ""}">${esc(T(`${word[d.act][0]} at ${num(d.next)} km, ${num(d.left)} km left`, `${num(d.next)} కి.మీ. దగ్గర ${word[d.act][1]}, ఇంకా ${num(d.left)} కి.మీ.`, `${num(d.next)} km पर ${hindi(word[d.act][0])}, ${num(d.left)} km बाकी`))}</span></div><div class="track"><i class="${d.soon ? "hot" : ""}" style="width:${d.pc}%"></i></div></li>`).join("");
  $("dueNote").textContent = T(`Intervals from: ${b.src}, for ${b.model[0]}. This assumes earlier services were done on time. Oil is due every 6 months even if you ride less. Dusty roads need earlier service.`,
    `ఈ దూరాలు ${b.model[1]} కోసం: ${b.src}. ఇంతకుముందు సర్వీస్‌లు సమయానికి చేయించారని అనుకుని లెక్క. తక్కువ నడిపినా 6 నెలలకి ఆయిల్ మార్చాలి. దుమ్ము రోడ్లలో ముందుగానే సర్వీస్ చేయించండి.`,
    `ये दूरियाँ ${hindi(b.model[0])} के लिए हैं: ${b.src}। माना गया है कि पिछली सर्विस समय पर हुई थीं। कम चलाने पर भी 6 महीने में तेल बदलें। धूल वाली सड़कों पर सर्विस पहले कराएँ।`);
}
/* the opening picture and the see-through bike */
let kind = BIKES[dueBike].kind, inside;
function drawStage() {
  const svg = bikeSvg("m", "fi", { cls: "roll", label: T("See-through drawing of a motorcycle", "బండి లోపలి భాగాలు కనిపించే బొమ్మ") });
  svg.querySelectorAll("[data-f=petrol],[data-f=spark]").forEach(p => p.classList.add("go"));
  light(svg, ["plug", "tappet"]);
  $("stage").replaceChildren(svg);
}
function drawMock() {
  const p = PROBLEMS.find(x => x.id === "nostart"), s = p.steps[3];
  $("mock").innerHTML = `<header>${esc(L(p.n))}</header><div class="look"></div><div class="txt"><h3>${esc(L(s.t))}</h3><p>${esc(L(s.how))}</p><div class="row"><span>${T("This is OK", "ఇది బాగుంది")}</span><span>${T("Problem is here", "సమస్య ఇక్కడే")}</span></div></div>`;
  closeUp($("mock").querySelector(".look"), "m", "fi", ["plug"], 470, 2.3);
}
function startBooking(problem, bikeKind) {
  $("bProb").value = problem;
  if (bikeKind && BIKES[$("bBike").value] && BIKES[$("bBike").value].kind !== bikeKind) $("bBike").value = bikeKind === "s" ? "activa" : "splendor";
  $("book").scrollIntoView(); $("bName").focus({ preventScroll: true });
}
function draw() {
  drawStage(); drawMock(); $("kmSlide").setAttribute("aria-label", T("Kilometres now", "ఇప్పటి కిలోమీటర్లు"));
  document.querySelectorAll("[data-kind]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.kind === kind)));
  if (inside) inside.redraw();
  else inside = insideView($("insideView"), { brief: true, link: "guide.html", part: "plug", fuel: () => "fi", bike: () => ({ kind, make: "" }),
    actions: p => `<button class="btn y" type="button" data-svc="${PART_FAULT[p.id]}" data-k="${kind}">${T("Book a check", "చెక్ బుక్ చేయండి")}</button><a class="btn w" href="guide.html#parts/${p.id}">${T("More about it", "ఇంకా వివరాలు")}</a>` });
  $("svc").innerHTML = SERVICES.map(s => `<li><button type="button" data-svc="${s[5]}">${icon(s[4])}<b>${esc(T(s[0], s[1]))}</b><span>${esc(T(s[2], s[3]))}</span></button></li>`).join("");
  drawDue();
  const keepB = $("bBike").value || dueBike, keepP = $("bProb").value;
  $("bBike").innerHTML = Object.entries(BIKES).map(([id, b]) => `<option value="${id}">${esc(b.make + " " + b.name)}</option>`).join("") + `<option value="other">${T("Another bike", "వేరే బండి")}</option>`;
  $("bBike").value = keepB;
  $("bProb").innerHTML = `<option value="service">${T("Regular service", "మామూలు సర్వీస్")}</option>` + PROBLEMS.map(p => `<option value="${p.id}">${esc(L(p.n))}</option>`).join("") + `<option value="other">${T("Something else", "వేరే సమస్య")}</option>`;
  if (keepP) $("bProb").value = keepP;
  const soon = T("Coming soon", "త్వరలో");
  const phone = SHOP.phone ? `<a href="tel:+${digits(SHOP.phone)}">${esc(SHOP.phone)}</a>` : soon;
  const addr = (SHOP.address[lang] || SHOP.address.en) || soon;
  const map = /^https:\/\//.test(SHOP.mapLink) ? `<br><a href="${esc(SHOP.mapLink)}" target="_blank" rel="noopener">${T("Open in Google Maps", "Google Maps లో చూడండి")}</a>` : "";
  $("visitList").innerHTML = [[T("Address", "చిరునామా"), esc(addr) + map], [T("Open", "సమయం"), esc(SHOP.hours[lang] || SHOP.hours.en || soon)], [T("Phone", "ఫోన్"), phone]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
  $("noNum").hidden = !!digits(SHOP.whatsapp);
  if (SHOP.phone) { $("callBtn").hidden = false; $("callBtn").href = "tel:+" + digits(SHOP.phone); $("callBtn").textContent = T("Call ", "కాల్ ") + SHOP.phone; }
}
document.addEventListener("click", e => { const b = e.target.closest("[data-due]"); if (b) { dueBike = b.dataset.due; store.set("bike", dueBike); $("bBike").value = dueBike; drawDue(); document.querySelector(`[data-due="${dueBike}"]`).focus(); } });
$("km").addEventListener("input", () => { $("kmSlide").value = $("km").value; drawDue(); });
$("kmSlide").addEventListener("input", () => { $("km").value = $("kmSlide").value; drawDue(); });
document.addEventListener("click", e => {
  const s = e.target.closest("[data-svc]"), k = e.target.closest("[data-kind]"), m = document.querySelector(".menu");
  if (s) startBooking(s.dataset.svc, s.dataset.k || (s.dataset.svc === "judder" ? "s" : s.dataset.svc === "chain" ? "m" : ""));
  if (k) { kind = k.dataset.kind; document.querySelectorAll("[data-kind]").forEach(b => b.setAttribute("aria-pressed", String(b === k))); inside.redraw(); }
  if (m.open && (e.target.closest(".menu a") || !e.target.closest(".menu"))) m.open = false;
});
{ const d = new Date(); $("bDate").min = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
$("bookForm").addEventListener("submit", e => {
  e.preventDefault();
  const opt = id => $(id).selectedOptions[0].textContent;
  const lines = [T("Hello Raj Service Point, I want to book a service.", "నమస్తే రాజ్ సర్వీస్ పాయింట్, నేను సర్వీస్ బుక్ చేయాలి."),
    `${T("Name", "పేరు")}: ${$("bName").value.trim()}`, `${T("Bike", "బండి")}: ${opt("bBike")}`, `${T("Problem", "సమస్య")}: ${opt("bProb")}`];
  if ($("bDate").value) lines.push(`${T("Day", "రోజు")}: ${$("bDate").value.split("-").reverse().join("-")}`);
  if ($("bKm").value) lines.push(`${T("Kilometres", "కిలోమీటర్లు")}: ${num($("bKm").value)}`);
  window.open(waLink(lines.join("\n"), SHOP.whatsapp), "_blank", "noopener");
});
document.addEventListener("langchange", draw);
setLang(lang);

/* a link straight to a section: jump there once the page has its final height */
addEventListener("load", () => {
  const to = location.hash && document.getElementById(location.hash.slice(1));
  if (to) document.fonts.ready.then(() => to.scrollIntoView({ behavior: "instant" }));
});
