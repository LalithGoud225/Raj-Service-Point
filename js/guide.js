const $ = id => document.getElementById(id);
const view = $("view");
const TABS = [["find", ["Find the fault", "ఫాల్ట్ కనుక్కోండి"], ["Fault", "ఫాల్ట్"], '<circle cx="21" cy="21" r="13"/><path d="M31 31l11 11"/>'],
  ["parts", ["Inside the bike", "బండి లోపల"], ["Inside", "లోపల"], ICON.engine],
  ["specs", ["Bike figures", "బైక్ విలువలు"], ["Figures", "విలువలు"], ICON.gauge],
  ["light", ["Warning light", "వార్నింగ్ లైట్"], ["Light", "లైట్"], '<path d="M24 7L44 41H4z"/><path d="M24 19v10M24 35v.5"/>'],
  ["notes", ["Shop notes", "షాప్ నోట్స్"], ["Notes", "నోట్స్"], '<path d="M10 6h20l9 9v27H10zM17 21h15M17 29h15"/>']];
const wide = matchMedia("(min-width:901px)");
const APP = {
  bike: BIKES[store.get("bike", "")] ? store.get("bike", "") : "activa",
  fuel: store.get("fuel", "fi") === "carb" ? "carb" : "fi",
  q: "", cur: 0, marks: {}, shown: "", draft: null
};
const bike = () => BIKES[APP.bike];
const fits = x => fitsBike(x, bike(), APP.fuel);
const stepsOf = p => p.steps.filter(fits);
const checkTag = v => (v.ok ? "" : `<span class="chk">${T("check manual", "మాన్యువల్ చూడండి")}</span>`);

const fig = v => (lang === "en" ? v : FIG_WORDS.reduce((s, w) => s.replaceAll(w[0], w[lang === "te" ? 1 : 2]), v));

/* Figures were read for the BS6 (FI) models, so older bikes always get the "check manual" mark */
function figures(keys) {
  const rows = (keys || []).filter(k => bike().spec[k]).map(k => { const v = bike().spec[k]; return `<div><dt>${esc(L(SPEC_NAMES[k]))}</dt><dd>${esc(fig(v.v))}${checkTag({ ok: v.ok && APP.fuel === "fi" })}</dd></div>`; });
  return rows.length ? `<dl class="figs">${rows.join("")}</dl>` : "";
}
const picker = () => `<div class="plates">${Object.entries(BIKES).map(([id, b]) => plate(id, b, id === APP.bike, "data-bike")).join("")}</div>`;
const fuelSwitch = () => `<div class="seg" role="group" aria-label="${T("Fuel system", "ఫ్యూయల్ సిస్టమ్")}"><button type="button" data-fuel="fi" aria-pressed="${APP.fuel === "fi"}">${T("BS6, with FI", "BS6, FI ఉన్నది")}</button><button type="button" data-fuel="carb" aria-pressed="${APP.fuel === "carb"}">${T("Older, carburettor", "పాతది, కార్బురేటర్")}</button></div>`;

/* ── find ── */
/* Hindi can be typed with or without the small dot and moon (फ़/फ, धुआँ/धुआं), so both count as the same */
const norm = s => s.toLowerCase().normalize("NFD").replace(/\u093c/g, "").replace(/\u0901/g, "\u0902").replace(/\s+/g, " ").trim();
const words3 = p => (p ? [...p, HI[p[0]] || ""] : []);
function problemList() {
  const words = norm(APP.q).split(" ").filter(Boolean);
  const hit = text => words.every(w => norm(text).includes(w));
  const list = PROBLEMS.filter(fits).filter(p => !words.length || hit([p.k, ...words3(p.n), ...words3(p.sub), ...stepsOf(p).flatMap(s => [...words3(s.t), ...words3(s.parts)])].join(" ")));
  let out = Object.entries(GROUPS).map(([g, name]) => {
    const items = list.filter(p => p.g === g);
    return items.length ? `<section class="grp"><h2>${esc(L(name))}</h2><div class="probs">${items.map(p => `<a href="#find/${p.id}">${icon(p.icon)}<span><b>${esc(L(p.n))}</b><small>${esc(L(p.sub))}</small></span></a>`).join("")}${"<i></i>".repeat((6 - items.length % 6) % 6 % 3)}</div></section>` : "";
  }).join("");
  if (words.length) {
    const parts = PARTS.filter(p => hit([p.k, ...words3(p.n)].join(" ")));
    const notes = getNotes().filter(n => hit(`${n.bike} ${n.problem} ${n.fix}`));
    if (parts.length) out += `<section class="grp"><h2>${T("Parts", "పార్ట్‌లు")}</h2><p>${parts.map(p => `<a href="#parts/${p.id}">${esc(L(p.n))}</a>`).join(", ")}</p></section>`;
    if (notes.length) out += `<section class="grp"><h2>${T("From your shop notes", "మీ షాప్ నోట్స్ నుంచి")}</h2><ul class="log">${notes.map(noteRow).join("")}</ul></section>`;
  }
  return out || `<p class="empty">${T("Nothing matches. Try one word, such as start, brake, noise or smoke.", "ఏమీ దొరకలేదు. start, brake, శబ్దం, పొగ లాంటి ఒక్క పదం రాయండి.")}</p>`;
}
function drawFind() {
  view.innerHTML = `<section class="gb dk"><div class="in"><h1>${T("Which bike is it?", "ఏ బండి?")}</h1>${picker()}${fuelSwitch()}</div></section>
  <section class="gb lt paper"><div class="in"><h1>${T("What is the problem?", "సమస్య ఏమిటి?")}</h1>
  <div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15.500 15.500L21 21"/></svg><input id="q" type="search" autocomplete="off" aria-label="${T("Search problems", "సమస్య వెతకండి")}" placeholder="${T("Search: start, brake, smoke, mileage", "వెతకండి: స్టార్ట్, బ్రేక్, పొగ, మైలేజ్")}" value="${esc(APP.q)}"></div>
  <div id="list">${problemList()}</div></div></section>`;
  $("q").addEventListener("input", e => { APP.q = e.target.value; $("list").innerHTML = problemList(); });
}

/* ── one problem, check by check ── */
const problem = () => PROBLEMS.find(p => p.id === APP.shown);
const markKey = s => `${APP.bike}/${APP.fuel}/${APP.shown}/${s.t[0]}`;
function drawFlow() {
  const p = problem(), st = stepsOf(p), n = st.length, done = APP.cur >= n;
  const side = `<div class="list"><ol class="checks">${st.map((s, i) => { const m = APP.marks[markKey(s)]; return `<li class="${m || ""} ${i === APP.cur ? "cur" : ""}"><button type="button" data-go="${i}" ${i === APP.cur ? 'aria-current="step"' : ""}><i>${m === "ok" ? "✓" : m === "bad" ? "!" : i + 1}</i><span>${esc(L(s.t))}</span></button></li>`; }).join("")}</ol></div>`;
  let card;
  if (done) {
    const bad = st.filter(s => APP.marks[markKey(s)] === "bad");
    card = `<div class="card"><h2>${bad.length ? T("All checks finished", "అన్ని చెక్‌లు అయ్యాయి") : T("All checks are OK, but the fault is still there?", "అన్నీ బాగున్నా ఫాల్ట్ ఇంకా ఉందా?")}</h2>
      <p>${T("Send the problem and the checks you did on WhatsApp. When you find the answer, save it in the shop notes so the next person knows.", "సమస్యని, మీరు చేసిన చెక్‌లని WhatsApp లో పంపండి. జవాబు దొరికాక షాప్ నోట్స్‌లో సేవ్ చేయండి; తర్వాతి వాళ్లకి ఉపయోగపడుతుంది.")}</p>
      <div class="row"><button class="btn k" type="button" data-ask>${T("Ask on WhatsApp", "WhatsApp లో అడగండి")}</button><button class="btn o" type="button" data-save>${T("Save what fixed it", "ఏం చేస్తే సరైందో సేవ్ చేయండి")}</button><button class="btn o" type="button" data-restart>${T("Start again", "మళ్లీ మొదలుపెట్టండి")}</button></div></div>`;
  } else {
    const s = st[APP.cur], bad = APP.marks[markKey(s)] === "bad";
    card = `<div class="card">${s.warn ? `<p class="warn">${esc(L(s.warn))}</p>` : ""}
      <span class="step">${T(`Check ${APP.cur + 1} of ${n}`, `చెక్ ${APP.cur + 1} / ${n}`, `जाँच ${APP.cur + 1} / ${n}`)}</span><h2 id="stepTitle" tabindex="-1">${esc(L(s.t))}</h2><p>${esc(L(s.how))}</p>${figures(s.spec)}
      ${bad ? `<div class="fix"><h3>${T("Do this", "ఇలా చేయండి")}</h3><p>${esc(L(s.fix))}</p>${s.parts ? `<h3>${T("Keep ready", "సిద్ధంగా ఉంచుకోండి")}</h3><p>${esc(L(s.parts))}</p>` : ""}
        <div class="row"><button class="btn k" type="button" data-save>${T("Fixed. Save a note", "సరైంది. నోట్ సేవ్ చేయండి")}</button><button class="btn o" type="button" data-next>${T("Not fixed. Next check", "సరి కాలేదు. తర్వాతి చెక్")}</button></div></div>`
        : `<div class="row"><button class="btn k" type="button" data-ok>${T("This is OK. Next", "ఇది బాగుంది. తర్వాత")}</button><button class="btn r" type="button" data-bad>${T("Problem is here", "సమస్య ఇక్కడే")}</button></div>`}
      <button class="sayit" type="button" data-say>${T("Read this aloud", "చదివి వినిపించండి")}</button></div>`;
  }
  const steps0 = p.steps, look = done ? null : WHERE[p.id][steps0.indexOf(st[APP.cur])].split(" ");
  view.innerHTML = `<section class="gb dk"><div class="in"><a class="back" href="#find">${T("← All problems", "← అన్ని సమస్యలు")}</a>
    <h1>${esc(L(p.n))}</h1><p class="lead" style="margin-top:8px">${esc(T(bike().make + " " + bike().name, bike().te, hindi(bike().name)))}, ${APP.fuel === "fi" ? T("BS6 with FI", "BS6 FI") : T("older, carburettor", "పాతది, కార్బురేటర్")}. ${T("The easy and cheap checks come first.", "సులువైన, ఖర్చు తక్కువ చెక్‌లు ముందు ఉన్నాయి.")}</p>
    <div class="prog" aria-hidden="true">${st.map((s, i) => `<i class="${APP.marks[markKey(s)] || ""} ${i === APP.cur ? "cur" : ""}"></i>`).join("")}</div></div></section>
    <section class="gb lt paper flowpage"><div class="in"><div class="flow">${look ? `<div class="where"><div class="look"></div><p>${T("Look here", "ఇక్కడ చూడండి")}: ${esc([...new Set(SILENT(look, bike().kind, APP.fuel))].filter(id => !hiddenParts(bike().kind, APP.fuel).includes(id)).map(id => (id === "wheel" ? T("Wheels", "చక్రాలు") : L(partOf(id).n))).join(", "))}</p></div>` : ""}${side}${card}</div></div></section>`;
  if (look) closeUp(view.querySelector(".look"), bike().kind, APP.fuel, look, wide.matches ? 560 : 500, wide.matches ? 1.9 : 2.5);
}
function goStep(i) { APP.cur = i; stopTalk(); drawFlow(); const h = $("stepTitle"); if (h) h.focus({ preventScroll: true }); const c = view.querySelector(".card"); if (c && c.getBoundingClientRect().top < 120) (view.querySelector(".where") || c).scrollIntoView({ block: "start" }); }
function askText() {
  const p = problem(), st = stepsOf(p);
  const word = { ok: T("OK", "బాగుంది"), bad: T("problem found", "సమస్య ఉంది") };
  return [T("Need help with this bike", "ఈ బండికి సహాయం కావాలి"), `${bike().make} ${bike().name} (${APP.fuel === "fi" ? "BS6 FI" : T("carburettor", "కార్బురేటర్")})`, `${T("Problem", "సమస్య")}: ${L(p.n)}`, `${T("Checks done", "చేసిన చెక్‌లు")}:`, ...st.map(s => `- ${L(s.t)}: ${word[APP.marks[markKey(s)]] || T("not checked", "చూడలేదు")}`)].join("\n");
}

/* ── read aloud ── */
const stopTalk = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); };
function talk(text) {
  if (!("speechSynthesis" in window)) return toast(T("This browser cannot read aloud.", "ఈ బ్రౌజర్ చదివి వినిపించలేదు."));
  if (speechSynthesis.speaking) return stopTalk();
  const want = lang, voices = speechSynthesis.getVoices();
  const v = voices.find(x => x.lang.replace("_", "-").toLowerCase() === want + "-in") || voices.find(x => x.lang.toLowerCase().startsWith(want));
  if (lang === "te" && voices.length && !v) return toast("ఈ ఫోన్‌లో తెలుగు వాయిస్ లేదు. Settings లో Text-to-speech కి వెళ్లి తెలుగు డౌన్‌లోడ్ చేయండి.");
  if (lang === "hi" && voices.length && !v) return toast("इस फोन में हिंदी आवाज़ नहीं है। Settings में Text-to-speech में जाकर हिंदी डाउनलोड करें।");
  const u = new SpeechSynthesisUtterance(text); u.lang = want + "-IN"; if (v) u.voice = v; u.rate = .92; speechSynthesis.speak(u);
}

/* ── figures ── */
function drawSpecs() {
  const b = bike(), act = { R: ["change", "మార్చాలి"], C: ["clean", "క్లీన్ చేయాలి"], I: ["check", "చూడాలి"] };
  const top = ["oil", "gap", "tyre", "valve"].filter(k => b.spec[k]);
  view.innerHTML = `<section class="gb dk"><div class="in"><h1>${T("Bike figures", "బైక్ విలువలు")}</h1>${picker()}<dl class="keys">${top.map(k => `<div><dt>${esc(L(SPEC_NAMES[k]))}</dt><dd>${esc(fig(b.spec[k].v.replace(/ \(.*\)$/, "")))}<small>${esc(fig((b.spec[k].v.match(/ \((.*)\)$/) || ["", ""])[1]))}</small>${checkTag(b.spec[k])}</dd></div>`).join("")}</dl></div></section>
  <section class="gb lt paper"><div class="in two"><div><h2>${esc(L(b.model))}</h2>
    <table class="spec"><tbody>${Object.entries(b.spec).map(([k, v]) => `<tr><th scope="row">${esc(L(SPEC_NAMES[k]))}</th><td>${esc(fig(v.v))}${checkTag(v)}</td></tr>`).join("")}</tbody></table>
    <p class="fine">${T("Source", "ఆధారం")}: ${esc(b.src)}. ${T("Figures marked “check manual” come from an older or related model. These are BS6 figures; older bikes can be different.", "“మాన్యువల్ చూడండి” గుర్తు ఉన్నవి పాత లేదా దగ్గరి మోడల్ నుంచి తీసుకున్నవి. ఇవి BS6 విలువలు; పాత బండ్లకి వేరుగా ఉండవచ్చు.")}</p></div>
    <div><p class="note">${esc(L(b.note))}</p><h2 style="margin-top:34px">${T("Every how many km", "ఎన్ని కి.మీ.కి ఒకసారి")}</h2>
    <table class="spec"><tbody>${b.due.map(d => `<tr><th scope="row">${esc(T(d[0], d[1]))}</th><td>${d[2].toLocaleString("en-IN")} ${T("km", "కి.మీ.")}, ${esc(L(act[d[3]]))}</td></tr>`).join("")}</tbody></table></div></div></section>`;
}

/* ── parts ── */
let inside;
function drawParts(open) {
  if (open && partOf(open)) {
    if (partOf(open).f && partOf(open).f !== APP.fuel) APP.fuel = partOf(open).f;
    /* a link to a part this bike does not have: switch to one that has it */
    if (!ART[bike().kind].includes(`data-a="${open}"`)) APP.bike = bike().kind === "s" ? "splendor" : "activa";
    if (hiddenParts(bike().kind, APP.fuel).includes(open)) { if (open === "starter") APP.bike = "splendor"; else APP.fuel = open === "carb" ? "carb" : "fi"; }
  }
  view.innerHTML = `<section class="gb dk"><div class="in"><h1>${T("Inside the bike", "బండి లోపల")}</h1><p class="lead">${T("Touch a part to learn it. Or press Petrol, Spark or Charging and follow it. The place where it stops is the fault.", "పార్ట్‌ని తాకి తెలుసుకోండి. లేదా పెట్రోల్, స్పార్క్, చార్జింగ్ నొక్కి దాని వెంట వెళ్లండి. ఎక్కడ ఆగిపోతే అక్కడే ఫాల్ట్.")}</p>${picker()}${fuelSwitch()}<div class="ins" id="ins"></div></div></section>`;
  inside = insideView($("ins"), { bike, fuel: () => APP.fuel, part: open && partOf(open) ? open : "plug", extra: p => figures(p.spec),
    onPart: id => history.replaceState(null, "", "#parts/" + id),
    actions: (p, href) => `<a class="btn y" href="${href}">${T("Find the fault", "ఫాల్ట్ కనుక్కోండి")}</a>` });
  if (open) $("ins").scrollIntoView({ block: "start" });
}

/* ── warning light ── */
let lampTimers = [];
const stopLamp = () => { lampTimers.forEach(clearTimeout); lampTimers = []; };
function playCode(code) {
  stopLamp();
  const long = Math.floor(code / 10), short = code % 10, seq = [...Array(long).fill(1300), ...Array(short).fill(450)];
  $("pulse").innerHTML = seq.map(d => `<i class="${d > 1000 ? "l" : ""}"></i>`).join("");
  $("lampText").textContent = T(`Code ${code}: ${long ? long + " long, " : ""}${short} short`, `కోడ్ ${code}: ${long ? long + " పొడవు, " : ""}${short} చిన్నవి`, `कोड ${code}: ${long ? long + " लंबी, " : ""}${short} छोटी`);
  const lamp = $("lamp"); lamp.classList.remove("on"); let t = 300;
  for (const d of seq) { lampTimers.push(setTimeout(() => lamp.classList.add("on"), t), setTimeout(() => lamp.classList.remove("on"), t + d)); t += d + 450; }
}
function drawLight() {
  const rules = [
    ["Turn the key ON. The light must come on, and go off after a moment or when the engine starts.", "కీ ON చేయండి. లైట్ వచ్చి, కాసేపటికి లేదా ఇంజిన్ స్టార్ట్ అయ్యాక పోవాలి."],
    ["If it stays on or blinks, check the battery, the fuse and the connectors first.", "అలాగే ఉన్నా, మెరుస్తున్నా ముందు బ్యాటరీ, ఫ్యూజ్, కనెక్టర్లు చూడండి."],
    ["Honda: count the blinks. One long blink is 10, one short blink is 1. Two long and three short is code 23.", "హోండా: మెరుపులు లెక్కించండి. ఒక పొడవు మెరుపు 10, ఒక చిన్న మెరుపు 1. రెండు పొడవు, మూడు చిన్నవి అంటే కోడ్ 23."],
    ["Hero: use a scan tool to read the code. If the light stays on, reduce speed and do not ride far.", "హీరో: కోడ్ చదవడానికి స్కాన్ టూల్ వాడండి. లైట్ అలాగే ఉంటే నెమ్మదిగా వెళ్లండి, ఎక్కువ దూరం నడపకండి."]
  ];
  view.innerHTML = `<section class="gb dk"><div class="in"><h1>${T("Engine warning light", "ఇంజిన్ వార్నింగ్ లైట్")}</h1><ol class="rules">${rules.map(r => `<li>${esc(L(r))}</li>`).join("")}</ol></div></section>
  <section class="gb lt paper"><div class="in"><div class="two"><div><h2>${T("Honda blink codes", "హోండా బ్లింక్ కోడ్‌లు")}</h2><p class="lead">${T("Press a code to see how the light blinks.", "కోడ్ నొక్కితే లైట్ ఎలా మెరుస్తుందో కనిపిస్తుంది.")}</p>
    <ul class="codes">${CODES.map(c => `<li><button type="button" data-code="${c[0]}"><b>${c[0]}</b><span><strong>${esc(L(c[1]))}</strong>${esc(L(c[2]))}</span></button></li>`).join("")}</ul>
    <p class="fine">${T("These codes were read in Honda service manuals for other models (SH125, CRF250R, CB900F, NSS250S). Use them as a first clue on Activa and Shine, and confirm with a scan tool before buying a part.", "ఈ కోడ్‌లు ఇతర హోండా మోడళ్ల (SH125, CRF250R, CB900F, NSS250S) సర్వీస్ మాన్యువల్స్ నుంచి తీసుకున్నవి. యాక్టివా, షైన్‌కి వీటిని మొదటి సూచనగా మాత్రమే వాడండి; పార్ట్ కొనే ముందు స్కాన్ టూల్‌తో చూడండి.")}</p></div>
  <div class="lampbox"><div class="lamp" id="lamp"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 18h6v-5h12v5h5l4 5h4v12h-4l-3 4H16l-4-5H9v5M9 22v8M16 9h16"/></svg></div><div class="pulse" id="pulse"></div><p id="lampText" aria-live="polite">${T("Press a code", "ఒక కోడ్ నొక్కండి")}</p></div></div>
  <p style="margin-top:28px"><a class="btn k" href="#find/fi">${T("Find the fault step by step", "స్టెప్ బై స్టెప్ ఫాల్ట్ కనుక్కోండి")}</a></p></div></section>`;
}

/* ── shop notes (kept on this phone only) ── */
const getNotes = () => { const n = store.get("notes", []); return Array.isArray(n) ? n : []; };
const noteRow = n => `<li><b>${esc(n.bike)}: ${esc(n.problem)}</b><p>${esc(n.fix)}</p><small>${esc(n.day)}</small><div class="row" style="gap:4px 20px"><button class="link" type="button" data-share="${esc(n.id)}">${T("Share on WhatsApp", "WhatsApp లో పంపండి")}</button><button class="link" type="button" data-del="${esc(n.id)}">${T("Delete", "తీసేయండి")}</button></div></li>`;
const noteText = n => `${n.bike}: ${n.problem}\n${n.fix}\n(${n.day})`;
function drawNotes() {
  const notes = getNotes(), d = APP.draft || {};
  view.innerHTML = `<section class="gb dk"><div class="in"><h1>${T("Shop notes", "షాప్ నోట్స్")}</h1><p class="lead">${T("Write down what fixed a difficult bike. Next time, search will find it. Notes stay on this phone only.", "కష్టమైన బండి ఎలా సరైందో రాసి పెట్టండి. తర్వాత వెతికితే దొరుకుతుంది. నోట్స్ ఈ ఫోన్‌లో మాత్రమే ఉంటాయి.")}</p>
    <form id="noteForm"><label for="nBike">${T("Bike and year", "బండి, సంవత్సరం")}<input id="nBike" required maxlength="80" value="${esc(d.bike || "")}"></label><label for="nProb">${T("Problem", "సమస్య")}<input id="nProb" required maxlength="140" value="${esc(d.problem || "")}"></label>
    <label class="full" for="nFix">${T("What fixed it", "ఏం చేస్తే సరైంది")}<textarea id="nFix" rows="3" required maxlength="1500">${esc(d.fix || "")}</textarea></label><div class="full"><button class="btn y" type="submit">${T("Save note", "నోట్ సేవ్ చేయండి")}</button></div></form></div></section>
  <section class="gb lt paper"><div class="in">${notes.length ? `<ul class="log">${notes.map(noteRow).join("")}</ul><p style="margin-top:22px"><button class="btn o" type="button" data-shareall>${T("Send all notes on WhatsApp", "అన్ని నోట్స్ WhatsApp లో పంపండి")}</button></p>` : `<p class="empty">${T("No notes yet. After you fix a fault in the guide, press “Fixed. Save a note”.", "ఇంకా నోట్స్ లేవు. గైడ్‌లో ఫాల్ట్ సరిచేశాక “సరైంది. నోట్ సేవ్ చేయండి” నొక్కండి.")}</p>`}</div></section>`;
  $("noteForm").addEventListener("submit", e => {
    e.preventDefault();
    const now = new Date(), n = { id: String(now.getTime()), bike: $("nBike").value.trim(), problem: $("nProb").value.trim(), fix: $("nFix").value.trim(), day: now.toLocaleDateString("en-GB") };
    if (!store.set("notes", [n, ...getNotes()])) return toast(T("Could not save. This browser is blocking storage.", "సేవ్ కాలేదు. ఈ బ్రౌజర్ స్టోరేజ్‌ని ఆపుతోంది."));
    APP.draft = null; drawNotes(); toast(T("Note saved", "నోట్ సేవ్ అయింది"));
  });
  for (const [id, k] of [["nBike", "bike"], ["nProb", "problem"], ["nFix", "fix"]]) $(id).addEventListener("input", e => { APP.draft = { ...(APP.draft || {}), [k]: e.target.value }; });
}

let toastTimer;
function toast(msg, undo) {
  const box = $("toast"); clearTimeout(toastTimer);
  box.innerHTML = `<div class="toast"><span>${esc(msg)}</span>${undo ? `<button type="button">${T("Undo", "వెనక్కి")}</button>` : ""}</div>`;
  if (undo) box.querySelector("button").onclick = () => { undo(); box.innerHTML = ""; };
  toastTimer = setTimeout(() => { box.innerHTML = ""; }, 6000);
}

/* ── routing and clicks ── */
function draw() {
  stopTalk(); stopLamp();
  const [tab0, arg] = location.hash.slice(1).split("/"), tab = TABS.some(t => t[0] === tab0) ? tab0 : "find";
  $("tabs").innerHTML = TABS.map(t => `<a href="#${t[0]}" ${t[0] === tab ? 'aria-current="page"' : ""}><svg viewBox="0 0 48 48" aria-hidden="true">${t[3]}</svg>${esc(L(wide.matches ? t[1] : t[2]))}</a>`).join("");
  if (inside) { inside.stop(); inside = null; }
  if (tab === "find") {
    const p = PROBLEMS.find(x => x.id === arg);
    if (p) {
      if (p.f && p.f !== APP.fuel) { APP.fuel = p.f; store.set("fuel", APP.fuel); }
      if (!fits(p)) { APP.bike = p.on === "s" ? "activa" : "splendor"; store.set("bike", APP.bike); }
      if (APP.shown !== p.id) { APP.shown = p.id; APP.cur = 0; }
      return drawFlow();
    }
    APP.shown = ""; return drawFind();
  }
  APP.shown = "";
  ({ specs: drawSpecs, parts: () => drawParts(arg), light: drawLight, notes: drawNotes })[tab]();
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  const mark = v => { APP.marks[markKey(stepsOf(problem())[APP.cur])] = v; };
  if (d.bike) { APP.bike = d.bike; store.set("bike", d.bike); const y0 = scrollY; draw(); scrollTo(0, y0); view.querySelector(`[data-bike="${d.bike}"]`)?.focus({ preventScroll: true }); }
  else if (d.fuel) { APP.fuel = d.fuel; store.set("fuel", d.fuel); draw(); view.querySelector(`[data-fuel="${d.fuel}"]`)?.focus({ preventScroll: true }); }
  else if ("go" in d) goStep(Number(d.go));
  else if ("ok" in d) { mark("ok"); goStep(APP.cur + 1); }
  else if ("bad" in d) { mark("bad"); drawFlow(); view.querySelector(".fix").scrollIntoView({ block: "nearest" }); }
  else if ("next" in d) goStep(APP.cur + 1);
  else if ("restart" in d) { for (const s of stepsOf(problem())) delete APP.marks[markKey(s)]; goStep(0); }
  else if ("ask" in d) window.open(waLink(askText(), SHOP.ownerWhatsapp || SHOP.whatsapp), "_blank", "noopener");
  else if ("save" in d) { const s = stepsOf(problem())[APP.cur]; APP.draft = { bike: `${bike().make} ${bike().name}`, problem: L(problem().n), fix: s ? `${L(s.t)}: ` : "" }; location.hash = "#notes"; }
  else if ("say" in d) { const s = stepsOf(problem())[APP.cur]; talk([s.warn && L(s.warn), L(s.t), L(s.how), APP.marks[markKey(s)] === "bad" && L(s.fix)].filter(Boolean).join(". ")); }
  else if (d.code) playCode(Number(d.code));
  else if (d.share) { const n = getNotes().find(x => x.id === d.share); if (n) window.open(waLink(noteText(n)), "_blank", "noopener"); }
  else if ("shareall" in d) window.open(waLink(getNotes().map(noteText).join("\n\n")), "_blank", "noopener");
  else if (d.del) { const old = getNotes(); store.set("notes", old.filter(x => x.id !== d.del)); draw(); toast(T("Note deleted", "నోట్ తీసేశాం"), () => { store.set("notes", old); draw(); }); }
});
addEventListener("hashchange", () => { draw(); if (location.hash.split("/")[0] !== "#parts") scrollTo(0, 0); });
document.addEventListener("langchange", draw);
wide.addEventListener("change", draw);
if ("speechSynthesis" in window) speechSynthesis.getVoices();
setLang(lang);
