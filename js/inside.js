/* The see-through bike: touch a part, or follow petrol, spark, charging and drive through the bike. Used on both pages. */
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${ART_DEFS}</svg>`);
const ALL_PARTS = [...PARTS, ...MORE_PARTS];
const fitsBike = (x, b, fuel) => (x.on === "h" ? b.make === "Hero" : !x.on || x.on === b.kind) && (!x.f || x.f === fuel);
const partOf = id => ALL_PARTS.find(p => p.id === id);
/* parts that this bike does not have are hidden in the drawing */
const hiddenParts = (kind, fuel) => [fuel === "fi" ? "carb" : "pump injector tps o2", kind === "s" && fuel === "fi" ? "starter" : ""].join(" ").split(" ").filter(Boolean);
const SILENT = (ids, kind, fuel) => ids.map(i => (i === "starter" && kind === "s" && fuel === "fi" ? "stator" : i));

function bikeSvg(kind, fuel, { box = kind === "s" ? "68 20 866 556" : "60 30 880 546", cls = "", label = "" } = {}) {
  const t = document.createElement("template");
  t.innerHTML = `<svg class="bp ${cls}" viewBox="${box}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${ART[kind]}</svg>`;
  for (const id of hiddenParts(kind, fuel)) t.content.querySelectorAll(`[data-a="${id}"]`).forEach(g => g.remove());
  return t.content.firstElementChild;
}
const light = (svg, ids, cls = "on") => svg.querySelectorAll("[data-a]").forEach(g => g.classList.toggle(cls, ids.includes(g.dataset.a)));

/* a close-up of the bike with the given parts lit, for "where to look" */
function closeUp(host, kind, fuel, ids, wide = 520, ratio = 2) {
  const svg = bikeSvg(kind, fuel); host.replaceChildren(svg); ids = SILENT(ids, kind, fuel); light(svg, ids);
  const on = [...svg.querySelectorAll(".on")]; if (!on.length) return false;
  const b = on.map(g => g.getBBox()), x0 = Math.min(...b.map(r => r.x)), y0 = Math.min(...b.map(r => r.y)), x1 = Math.max(...b.map(r => r.x + r.width)), y1 = Math.max(...b.map(r => r.y + r.height));
  const w = Math.min(900, Math.max(wide, x1 - x0 + 90, (y1 - y0 + 60) * ratio)), h = w / ratio;
  const cl = (v, lo, hi) => Math.max(lo, Math.min(Math.max(lo, hi), v));
  svg.setAttribute("viewBox", [cl((x0 + x1) / 2 - w / 2, 50, 950 - w), cl((y0 + y1) / 2 - h / 2, 20, 580 - h), w, h].map(Math.round).join(" "));
  return true;
}

/* opts: bike() -> bike record, fuel() -> "fi"|"carb", part: first part, extra(part) -> html, actions(part) -> html, link: address of the guide */
function insideView(host, opts) {
  const st = { sys: "all", part: opts.part || "plug", step: 0, timer: 0 };
  const kind = () => opts.bike().kind, fits = x => fitsBike(x, opts.bike(), opts.fuel());
  const sys = () => SYSTEMS.find(s => s.id === st.sys), steps = () => sys().steps.filter(fits);
  const here = () => new Set([...host.querySelectorAll("svg [data-a]")].map(g => g.dataset.a));
  const halt = () => { clearTimeout(st.timer); st.timer = 0; };
  const faultLink = id => `${opts.link || ""}#find/${id}`;
  let svg;

  function frame() {
    host.innerHTML = `<div class="ins-sys" role="group" aria-label="${T("What to show", "ఏం చూపించాలి")}">${[["all", ["All parts", "అన్ని పార్ట్‌లు"]], ...SYSTEMS.map(s => [s.id, s.n])].map(([id, n]) => `<button type="button" data-sys="${id}" aria-pressed="${id === st.sys}">${esc(L(n))}</button>`).join("")}</div>
      <div class="ins-main"><div class="ins-art"></div><div class="ins-panel" aria-live="polite"></div></div><div class="ins-rail"></div>
      <p class="ins-note">${T("Simplified drawing. The exact place of a part changes a little by model.", "ఇది సులభంగా గీసిన బొమ్మ. మోడల్‌ని బట్టి పార్ట్ ఉండే చోటు కొంచెం మారుతుంది.")}</p>`;
    svg = bikeSvg(kind(), opts.fuel()); svg.removeAttribute("aria-hidden");
    svg.setAttribute("role", "group"); svg.setAttribute("aria-label", T("Bike drawing. Choose a part.", "బండి బొమ్మ. ఒక పార్ట్ ఎంచుకోండి."));
    host.querySelector(".ins-art").append(svg);
    svg.querySelectorAll("[data-a]").forEach(g => { const p = partOf(g.dataset.a); if (p) { g.setAttribute("role", "button"); g.setAttribute("tabindex", "0"); g.setAttribute("aria-label", L(p.n)); } });
    if (!here().has(st.part)) st.part = "plug";
    update();
  }
  function update() {
    const panel = host.querySelector(".ins-panel"), rail = host.querySelector(".ins-rail"), all = st.sys === "all";
    host.querySelectorAll("[data-sys]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.sys === st.sys)));
    for (const [box, on] of [[".ins-sys", ".ins-sys [aria-pressed=true]"], [".ins-chips", ".ins-chips [aria-pressed=true]"]]) setTimeout(() => { const w = host.querySelector(box), a = host.querySelector(on); if (w && a) w.scrollLeft += a.getBoundingClientRect().left - w.getBoundingClientRect().left - (w.clientWidth - a.offsetWidth) / 2; });
    svg.classList.toggle("dimmed", !all);
    svg.querySelectorAll("[data-f]").forEach(p => p.classList.toggle("go", p.dataset.f === st.sys));
    if (all) {
      const p = partOf(st.part), has = here(); light(svg, [p.id]); light(svg, [], "was");
      panel.innerHTML = `<h3>${esc(L(p.n))}</h3><dl><div><dt>${T("Its job", "దాని పని")}</dt><dd>${esc(L(p.does))}</dd></div><div><dt>${T("Signs it is bad", "పాడైన గుర్తులు")}</dt><dd>${esc(L(p.bad))}</dd></div>${opts.brief ? "" : `<div><dt>${T("How to check", "ఎలా చూడాలి")}</dt><dd>${esc(L(p.test))}</dd></div>`}</dl>${opts.extra ? opts.extra(p) : ""}${!opts.brief && p.dont ? `<p class="mind">${esc(L(p.dont))}</p>` : ""}<div class="row">${opts.actions(p, faultLink(PART_FAULT[p.id]))}</div>`;
      rail.innerHTML = `<div class="ins-chips">${ALL_PARTS.filter(x => has.has(x.id)).map(x => `<button type="button" data-part="${x.id}" aria-pressed="${x.id === p.id}">${esc(L(x.n))}</button>`).join("")}</div>`;
    } else {
      const s = sys(), list = steps(), i = Math.min(st.step, list.length - 1), c = list[i], k = kind(), f = opts.fuel();
      light(svg, SILENT(c.at.split(" "), k, f)); light(svg, SILENT(list.flatMap(x => x.at.split(" ")), k, f), "was");
      panel.innerHTML = `<p class="count">${T(`Step ${i + 1} of ${list.length}`, `స్టెప్ ${i + 1} / ${list.length}`, `स्टेप ${i + 1} / ${list.length}`)}</p><h3>${esc(L(c.t))}</h3><p class="say1">${esc(L(c.say))}</p><div class="stops"><b>${T("If it stops here", "ఇక్కడే ఆగిపోతే")}</b><p>${esc(L(c.stop))}</p></div>
        <div class="row"><button class="btn y" type="button" data-run>${st.timer ? T("Pause", "ఆపండి") : T("Play", "ప్లే చేయండి")}</button><button class="btn w" type="button" data-step="${(i + 1) % list.length}">${i + 1 < list.length ? T("Next", "తర్వాత") : T("From the start", "మొదటి నుంచి")}</button></div><p><a class="go" href="${faultLink(typeof s.fault === "string" ? s.fault : s.fault[k])}">${T("Find this fault step by step", "ఈ ఫాల్ట్‌ని ఒక్కో స్టెప్‌లో కనుక్కోండి")}</a></p>`;
      rail.innerHTML = `<ol class="ins-steps">${list.map((x, n) => `<li class="${n < i ? "past" : n === i ? "now" : ""}"><button type="button" data-step="${n}" ${n === i ? 'aria-current="step"' : ""}><i>${n + 1}</i><span>${esc(L(x.t))}</span></button></li>`).join("")}</ol>`;
    }
  }
  function tick() { st.timer = setTimeout(() => { const n = steps().length; if (!host.isConnected) return halt(); if (st.step + 1 >= n) { halt(); return update(); } st.step++; tick(); update(); }, 4200); }
  const pick = id => { halt(); st.sys = "all"; st.part = id; update(); if (opts.onPart) opts.onPart(id); };

  host.addEventListener("click", e => {
    const g = e.target.closest("svg [role=button]"), b = e.target.closest("button");
    if (g) return pick(g.dataset.a);
    if (!b) return; const d = b.dataset;
    if (d.part) { pick(d.part); host.querySelector(`[data-part="${d.part}"]`)?.focus({ preventScroll: true }); const a = host.querySelector(".ins-art"); if (a.getBoundingClientRect().top < 0 || innerWidth < 900) a.scrollIntoView({ block: "center" }); }
    else if (d.sys) { halt(); st.sys = d.sys; st.step = 0; if (d.sys !== "all" && !matchMedia("(prefers-reduced-motion:reduce)").matches) tick(); update(); }
    else if ("run" in d) { if (st.timer) halt(); else { if (st.step + 1 >= steps().length) st.step = 0; tick(); } update(); host.querySelector("[data-run]").focus({ preventScroll: true }); }
    else if (d.step) { halt(); st.step = Number(d.step); update(); }
  });
  host.addEventListener("keydown", e => { const g = e.target.closest("svg [role=button]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(g.dataset.a); } });
  frame();
  return { redraw: () => { halt(); st.step = 0; frame(); }, show: pick, stop: halt };
}
