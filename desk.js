(() => {
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const exists = (u, f) => fetch(u, { method: "HEAD" }).then(r => r.ok && f()).catch(() => {});
if ($(".cv")) exists("resume.pdf", () => $$(".cv").forEach(e => e.hidden = false));
$$("a.doc").forEach(a => exists(a.getAttribute("href"), () => a.hidden = false));

/* plays a drawing once when it is scrolled into view, and again on request; stop() jumps to the finished drawing */
const player = (el, ms, draw, end) => {
  let id = 0; const stop = () => { cancelAnimationFrame(id); id = 0; end(); };
  const go = () => { cancelAnimationFrame(id); let t0 = 0; const f = t => { t0 = t0 || t; const k = (t - t0) / ms; if (k >= 1) return stop(); draw(k); id = requestAnimationFrame(f); }; draw(0); id = requestAnimationFrame(f); };
  if (!calm && "IntersectionObserver" in window) { draw(0); const io = new IntersectionObserver(q => { if (q.some(x => x.isIntersecting)) { io.disconnect(); go(); } }, { threshold: .6 }); io.observe($("svg", el)); } else end();
  $(".again", el).addEventListener("click", go); return { stop, busy: () => !!id };
};

/* ---------- small demos, one per project ---------- */
const DEMOS = {
  kicksense(el) {
    /* made-up readings, 100 samples a second: acceleration in thousandths of a g away from 1 g, rotation in degrees a second */
    const A = [-4,-9,-1,-24,-14,-4,-13,-2,14,0,2,3,-23,-6,12,-11,-8,-7,8,17,-6,15,-8,1,-3,-11,-1,-22,2,-1,10,-11,14,-4,-8,-24,12,-12,-18,4,-1,6,11,-8,8,0,-5,7,5,-7,-17,15,9,-9,-12,7,-10,2,-18,7,-11,-3,6,-8,-2,6,-15,9,12,7,-6,-14,13,11,23,-6,-14,18,4,-19,-4,12,-4,5,-16,-23,7,-2,-5,4,-18,-21,-14,21,-7,12,1,6,17,-12,-28,4,-18,-7,14,-1,-9,0,-1,8,14,-25,-8,-2,7,-20,-22,-12,13,20,-7,6,-2,7,-4,-6,-2,-8,-4,1,24,5,-14,-13,-10,-21,-2,-19,2,4,3,10,42,82,89,132,128,104,140,109,75,52,28,-13,-67,-92,-126,-132,-174,-169,-169,-160,-139,-112,-34,5,50,91,144,161,218,213,224,216,157,162,80,53,-48,-97,-136,-203,-233,-272,-272,-252,-214,-164,-134,-79,19,67,144,211,229,272,284,284,286,234,189,125,60,-45,-129,-185,-237,-263,-293,-325,-296,-263,-214,-156,-97,1,83,156,210,281,299,319,320,315,246,175,140,36,-32,-126,-184,-249,-307,-334,-339,-326,-285,-198,-151,-90,-6,95,162,226,263,308,326,314,298,258,198,110,45,-51,-127,-172,-234,-263,-302,-274,-266,-252,-214,-151,-85,21,58,159,186,229,251,288,261,240,201,166,93,46,-14,-70,-153,-173,-214,-211,-254,-239,-203,-139,-116,-60,3,49,110,142,175,197,210,188,171,126,102,75,7,-27,-41,-103,-105,-129,-150,-150,-129,-116,-75,-55,-21,0,36,39,58,53,28,0,-1,-5,-18,7,1,12,27,2,-6,16,26,-15,4,12,-16,13,1,17,11,10,-7,7,11,1,-7,1,-3,-9,6,-6,8,13,23,-6,2,-13,-9,3,-5,8,-12,-13,23,0,6,14,-2,-8,6,-18,-6,-17,4,-6,8,-4,17,-7,-17,-10,-12,-13,-16,1,10,3,8,5,-2,12,-9,13,19,-3,8,-1,-2,-13,26,-4,-43,-3,-9,-3,15,6,2,1,1,1,8,-14,-7,-4,-9,6,-1,-1,10,-22,-8,23,-22,-6,-9,0,8,-9,-1,104,178,297,401,486,545,613,670,723,725,758,784,749,744,708,664,623,536,484,369,291,216,89,-10,-19,-48,-102,-114,-146,-165,-210,-226,-235,-250,-295,-309,-317,-327,-364,-367,-377,-374,-377,-397,-403,-388,-374,-379,-353,-356,-354,-355,-331,-301,-291,-267,-219,-213,-201,-170,-141,-118,-52,-67,-26,21,-7,-3,-8,14,-5,16,-5,4,16,-12,2,-23,-13,2,12,5,20,0,-9,19,19,-8,0,9,-5,-8,-11,0,15,-5,16,-16,-8,26,9,4,-1,-7,-3,12,9,-12,24,-8,2,17,-8,-7,-19,-10,-13,3,17,-17,14,38,-22,21,3,7,-15,11,3,-6,0,12,-18,-4,-18,19,4,13,-10,-14,6,4,-18,1,-2,-21,10,2,15,6,-10,7,-21,11,-3,21,-16,3,4,-12,-1,9,-18,3,-1,-3,30,10,-6,-2,0,7,11,-9,14,-9,-8,2,-6,7,-5,11,8,-14,-2,7,-6,0,24,-17,-1,2,-21,-2,5,-11,8,5,-3,-27,-2,-2,-15,4,18,-6,5,1,22,10,353,610,708,595,347,28,9,1,-6,-10,12,-3,0,-1,-7,-28,10,-6,6,7,-6,-7,10,-14,24,16,18,3,5,-16,4,-4,15,20,20,4,11,19,-17,10,3,-3,11,-2,8,24,-3,16,7,16,16,17,-30,-4,15,-4,-8,-3,-17,0,11,0,-2,5,-5,11,3,-4,7,6,1,13,-1,1,-4,-11,17,-24,-11,-2,-10,-11,18,-20,1,-2,-7,1,-1,24,24,5,-8,-6,-8,10,0,-1,-17,-3,10,-11,-16,34,6,-2,-9,5,-3,2,-12,8,6,-7,1,10,-5,-12,-15,-13,-7,3,21,-9,-3,1,-27,-6,18,8,4,-10,11,14,-9,13,0,-14,-21,4,-16,4,1,-5,-2,-2,14,0,4,19,1,4,-4,2,-15,-34,9,-3,9,2,-4,11,-22,-1,11,12,11,11,10,18,79,162,266,307,360,439,502,544,591,602,611,623,647,596,590,539,491,437,393,313,238,165,75,2,-24,-41,-68,-107,-119,-161,-159,-186,-170,-215,-236,-250,-269,-272,-281,-305,-297,-314,-287,-316,-325,-313,-305,-297,-290,-281,-294,-247,-265,-266,-216,-231,-183,-167,-138,-119,-112,-96,-73,-49,-19,8,-15,9,14,-24,2,-15,6,6,16,-13,20,-22,17,7,-5,-5,17,5,10,-11,11,-2,-14,-31,0,6,2,-8,16,5,-4,6,-13,3,11,6,-5,-4,1,-3,17,-6,5,17,-1,19,6,12,-5,-13,-12,22,2,-9,-19,-2,3,-27,-4,-6,-3,17,1,-12,-8,3,-11,3,-4,15,-20,-11,14,3,-3,5,4,-16,-9,-7,-8,-27,-8,-5,17,4,2,-4,4,-23,-10,-14,10,-15,11,-6,-15,-11,-9,-6,17,-14,-3,17,5,4,-10,-8,10,2,22,-2,-14,1,16,-8,-6,-12,33,0,-12,-3,-11], B = [4,6,3,5,6,4,0,1,0,2,2,4,3,0,3,-2,5,1,3,3,-1,1,-1,4,-1,-1,0,-1,-3,1,1,5,-1,2,1,2,5,2,-1,-1,5,-2,0,2,2,1,-3,2,0,2,-4,0,1,1,4,4,2,0,3,-1,-3,5,0,-2,0,-3,0,3,0,-1,0,-5,0,-3,-2,-5,3,2,1,2,7,1,1,2,5,-3,0,0,2,-3,-1,0,1,4,1,2,2,4,1,1,-1,0,0,2,2,1,0,4,0,1,3,-1,-1,3,0,-1,0,0,-1,-2,-1,1,-3,0,1,-1,-2,6,-2,0,0,-4,-2,-1,0,2,-3,3,1,4,-4,5,12,17,21,28,26,29,30,21,19,13,9,-7,-15,-20,-29,-35,-43,-44,-44,-34,-32,-25,-12,-1,16,19,30,38,48,52,52,48,44,31,20,6,-6,-23,-33,-45,-55,-57,-59,-58,-50,-45,-28,-12,0,19,36,48,58,66,70,65,64,52,42,30,9,-10,-22,-40,-56,-66,-70,-73,-72,-62,-51,-38,-16,-2,20,36,53,69,70,78,78,66,58,49,32,12,-10,-27,-43,-59,-70,-77,-81,-70,-66,-53,-37,-18,1,23,38,56,67,74,78,74,66,57,45,30,10,-12,-29,-39,-56,-65,-70,-71,-65,-64,-47,-35,-17,-1,15,35,46,54,65,65,65,60,51,37,20,8,-6,-26,-34,-43,-54,-56,-53,-48,-45,-36,-21,-10,0,13,26,33,40,46,46,44,37,32,27,14,5,0,-12,-22,-28,-30,-41,-37,-30,-24,-19,-14,-4,1,8,13,22,21,2,0,2,0,2,0,2,2,0,2,2,-2,-3,2,2,2,-3,-2,-1,3,0,3,1,0,-1,-1,2,2,0,4,5,0,2,-1,-2,-2,5,-1,-1,2,2,5,-2,-3,-1,-2,-3,0,0,1,-2,0,0,1,1,-3,5,-1,0,2,0,2,1,0,0,-2,2,0,-1,-2,-2,-1,-1,0,0,1,-2,0,-1,0,2,0,0,1,0,6,2,0,0,0,-2,-3,-3,0,1,-1,-7,1,2,0,0,-1,3,-3,5,0,-2,-1,0,-3,-1,25,48,74,96,110,131,150,160,172,180,184,183,187,181,168,164,147,131,114,94,71,50,24,3,-8,-11,-18,-26,-29,-36,-47,-48,-55,-65,-65,-70,-78,-77,-83,-86,-84,-85,-91,-92,-88,-91,-92,-86,-86,-85,-84,-78,-75,-71,-65,-63,-55,-49,-44,-38,-31,-30,-21,-13,-6,3,1,3,4,5,3,4,5,1,2,2,5,1,5,3,0,4,0,-1,-3,0,1,-1,-1,2,0,-3,4,-1,0,-2,-2,-1,1,3,4,0,4,1,4,0,2,2,-1,1,3,-2,1,-2,1,1,0,1,-1,1,-3,3,0,-2,3,2,2,-1,1,-2,2,2,-2,-4,3,2,0,3,-2,0,0,3,0,1,-1,2,-1,2,0,-1,2,-4,0,0,-2,-3,3,1,1,5,1,-1,-2,-4,-3,2,-2,0,2,-2,2,-1,0,1,2,-5,2,-2,0,2,-1,4,1,5,0,1,2,2,2,-2,-1,3,4,-2,0,-1,3,3,0,-1,-3,-1,5,1,-3,1,2,-4,1,-2,79,141,166,139,86,-2,3,-1,-1,2,1,0,-2,-4,0,1,-1,2,4,0,-3,2,3,3,-1,0,-1,3,1,1,0,0,-1,-7,-2,1,-5,0,0,1,1,1,-1,-2,0,-2,1,2,6,2,-2,3,-2,4,-1,2,-1,2,-3,5,0,-2,-3,2,-5,-1,2,5,-2,-2,-1,0,1,-1,7,2,-4,2,3,1,1,0,2,-1,-4,-3,2,-1,-4,-2,0,2,3,1,4,0,1,3,0,-1,0,-3,3,2,-2,1,1,1,2,5,-2,2,-4,1,2,-1,0,-3,2,3,-4,0,1,-4,-2,-2,-3,0,-1,1,-1,-5,-1,1,-2,2,3,4,2,2,3,3,2,2,-2,1,2,2,-2,2,2,4,-1,-2,-4,1,1,1,0,-2,2,3,-6,-4,0,0,-1,3,0,2,21,38,58,72,92,107,114,130,138,146,148,150,152,147,137,130,121,104,91,78,60,38,22,1,-7,-8,-8,-22,-27,-32,-35,-40,-40,-48,-57,-54,-59,-64,-66,-67,-72,-72,-71,-73,-74,-73,-73,-74,-77,-70,-69,-62,-62,-54,-50,-50,-47,-41,-40,-33,-25,-24,-18,-10,-5,6,-4,-1,5,5,4,-2,3,0,1,3,1,0,2,-4,2,0,-1,2,0,-2,-1,1,-1,0,2,-1,2,0,2,-1,2,-1,-1,-2,2,1,0,0,0,0,3,1,3,0,3,-3,1,2,2,0,-1,-2,2,1,1,3,0,5,0,-2,-1,0,-2,0,2,-2,1,3,1,2,2,1,5,2,0,3,-2,-2,-3,2,-3,-1,0,-1,1,2,-5,3,2,-1,-2,2,-5,0,2,0,1,2,-3,0,3,4,-3,0,1,-1,0,2,0,1,-2,1,2,-2,1,1,0,1,-3,5,2,-4,-4], W = [[158,192,"wriggle",15,3],[432,466,"kick",27,1],[641,675,"bump",5,0],[813,847,"kick",23,1]];
    const X = i => 46 + i * .404, YA = g => 88 - (g - .5) / 1.4 * 62, YB = d => 290 - (d + 235) / 435 * 162;
    const path = (v, f) => "M" + v.map((q, i) => X(i).toFixed(1) + " " + f(q).toFixed(1)).join("L");
    const tick = (y, t) => `<path class="grid" d="M46 ${y}H450"/><text class="ax" x="40" y="${y + 4}" text-anchor="end">${t}</text>`;
    el.innerHTML = `<svg class="plot" viewBox="0 0 460 318" role="img" aria-label="Two line graphs over ten seconds. The detector finds kicks near 4.3 and 8.1 seconds, and ignores a wriggle and a bump.">
<text class="ti" x="0" y="13">Acceleration (g)</text>${tick(YA(1), "1")}${tick(YA(1.5), "1.5")}
<text class="ti" x="0" y="116">Rotation, sensor drift removed (°/s)</text>${tick(YB(100), "100")}${tick(YB(0), "0")}${tick(YB(-100), "−100")}
${[0, 2, 4, 6, 8, 10].map(s => `<text class="ax" x="${X(s * 100)}" y="308" text-anchor="middle">${s}${s === 10 ? " s" : ""}</text>`).join("")}
<g class="wins"></g><path class="lim" d="M46 ${YB(40)}H450M46 ${YB(-40)}H450"/>
<clipPath id="drawn"><rect class="cover" x="40" y="0" height="318" width="414"/></clipPath><g class="ink2" clip-path="url(#drawn)"><path class="ra" d="${path(A, q => YA(1 + q / 1000))}"/><path class="rb" d="${path(B, YB)}"/></g>
<g class="cur" hidden><path d="M0 22V290"/><circle r="4.5"/><circle r="4.5"/></g><rect class="hit" x="46" y="18" width="406" height="274" fill="transparent"/></svg>
<div class="ctl"><button aria-pressed="true">Length check</button><button aria-pressed="true">Direction check</button><button class="again">Play again</button></div><p class="say" aria-live="polite"></p><p class="src">Simulated sensor data, not a recording</p>`;
    const [len, dir] = $$("button", el), cover = $(".cover", el), wins = $(".wins", el), out = $(".say", el), cur = $(".cur", el), hit = $(".hit", el), on = b => b.getAttribute("aria-pressed") === "true";
    let head = 1000, shown = -1;
    const passes = w => (w[3] >= 15 || !on(len)) && (w[4] <= 1 || !on(dir));
    const marks = () => { wins.innerHTML = W.filter(w => w[1] <= head).map(w => { const k = passes(w), real = w[2] === "kick", x = X(w[0]); return `<rect x="${x}" y="126" width="${(w[1] - w[0]) * .404 + 1}" height="164" class="${k ? "yes" : "no"}"/><text x="${x + 8}" y="${real ? 282 : 268}" text-anchor="middle" class="${k ? "kt" : ""}">${real ? "kick" : w[2]}</text>${real ? "" : `<text x="${x + 8}" y="284" text-anchor="middle" class="${k ? "kt" : ""}">${k ? "false kick" : "ignored"}</text>`}`; }).join(""); };
    const line = () => { const l = on(len), d = on(dir); out.textContent = l && d ? "Both real kicks found. The wriggle and the bump are ignored." : !l && d ? "The bump slips through. It moved for 5 samples; a kick needs 15." : l ? "The wriggle slips through. It reversed 3 times; a kick reverses once." : "With no checks, anything that moves is a kick."; };
    const sweep = () => { cover.setAttribute("width", X(head) - 39); const n = W.filter(w => w[1] <= head).length; if (n !== shown) { shown = n; marks(); } };
    [len, dir].forEach(b => b.addEventListener("click", () => { b.setAttribute("aria-pressed", !on(b)); show.stop(); marks(); }));
    hit.addEventListener("pointermove", e => { if (show.busy()) return; const r = hit.getBoundingClientRect(), i = Math.max(0, Math.min(999, Math.round((e.clientX - r.left) / r.width * 1000))); if (i > head) return; cur.removeAttribute("hidden"); cur.setAttribute("transform", `translate(${X(i)} 0)`); const c = $$("circle", cur); c[0].setAttribute("cy", YA(1 + A[i] / 1000)); c[1].setAttribute("cy", YB(B[i])); out.textContent = `${(i / 100).toFixed(2)} s: ${(1 + A[i] / 1000).toFixed(2)} g, ${String(B[i]).replace("-", "−")} °/s`; });
    hit.addEventListener("pointerleave", () => { cur.setAttribute("hidden", ""); if (!show.busy()) line(); });
    const show = player(el, 5000, k => { head = k * 1000; cur.setAttribute("hidden", ""); sweep(); const w = W.filter(w => w[1] <= head).pop(), t = !w ? "Watching for a kick" : w[2] === "kick" ? "Kick found" : (w[2] === "bump" ? "Bump" : "Wriggle") + (passes(w) ? " counted as a kick" : " ignored"); if (out.textContent !== t) out.textContent = t; }, () => { head = 1000; sweep(); line(); });
  },
  radar(el) {
    /* printed by our serial monitor, in this order: angle in degrees, distance in cm */
    const D = [[113,32],[111,32],[110,31],[109,31],[107,31],[106,31],[105,34],[102,33],[97,36],[96,28],[95,28],[94,34],[93,32],[92,31],[91,33],[76,23],[75,22],[74,22],[73,23],[72,21],[71,21],[70,21],[66,22],[64,40],[60,37],[59,36],[58,35],[57,35],[56,36],[55,36],[54,35],[53,36],[52,36],[51,37]];
    const S = 4.3, OX = 240, OY = 232, at = (a, d) => [OX + Math.cos(a * Math.PI / 180) * d * S, OY - Math.sin(a * Math.PI / 180) * d * S];
    const arc = (d, w) => "M" + Array.from({ length: 46 }, (_, i) => { const [x, y] = at(i * 4, d + Math.sin(i * .28 + d) * w * 1.6); return x.toFixed(1) + " " + y.toFixed(1); }).join("L");
    el.innerHTML = `<svg class="map" viewBox="0 0 480 262" role="img" aria-label="Map of 34 distance readings taken between 51 and 113 degrees. The closest are about 21 cm away near 71 degrees."><path class="s" d="${arc(50, .22)}"/><path class="s faint" d="${arc(25, .2)}"/><path class="s" d="M22 233Q130 230 240 232T459 231"/><text x="${OX + 25 * S}" y="254" text-anchor="middle">25 cm</text><text x="${OX + 50 * S - 8}" y="254" text-anchor="middle">50 cm</text><path class="ray" d=""/>${D.map(([a, d]) => { const [x, y] = at(a, d); return `<circle class="dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6"/>`; }).join("")}<path class="s" d="M228 224h24v9h-24z"/><text x="240" y="254" text-anchor="middle">sensor</text></svg><div class="ctl"><button class="again">Play again</button></div><p class="say" aria-live="polite"></p><p class="src">34 real readings from our serial monitor</p>`;
    const svg = $("svg", el), dots = $$(".dot", el), ray = $(".ray", el), out = $(".say", el), rest = "The closest thing sat about 21 cm away.";
    let head = 0, pick = -1;
    const paint = () => { const n = Math.min(34, Math.floor(head)); dots.forEach((d, i) => { d.classList.toggle("on", i < n); d.classList.toggle("big", i === pick); }); const i = pick >= 0 ? pick : n && n < 34 ? n - 1 : -1; if (i < 0) { ray.setAttribute("d", ""); out.textContent = n ? rest : "Starting the sweep"; } else { const [x, y] = at(D[i][0], D[i][1]); ray.setAttribute("d", `M${OX} ${OY}L${x} ${y}`); out.textContent = `${D[i][0]}°, ${D[i][1]} cm`; } };
    svg.addEventListener("pointermove", e => { if (head < 34) return; const r = svg.getBoundingClientRect(), q = 480 / r.width, x = (e.clientX - r.left) * q, y = (e.clientY - r.top) * q; let b = 26, w = -1; D.forEach(([a, d], i) => { const [u, v] = at(a, d), h = Math.hypot(u - x, v - y); if (h < b) { b = h; w = i; } }); if (w !== pick) { pick = w; paint(); } });
    svg.addEventListener("pointerleave", () => { pick = -1; paint(); });
    player(el, 4200, k => { head = k * 34; pick = -1; paint(); }, () => { head = 99; paint(); });
  }
};
$$("[data-demo]").forEach(el => DEMOS[el.dataset.demo](el));

/* ---------- the light: click it, or pull the chain down and let go ---------- */
const lamp = $(".lamp"), root0 = document.documentElement;
if (lamp) {
  const show = () => lamp.setAttribute("aria-checked", root0.classList.contains("light")), pull = v => v == null ? lamp.style.removeProperty("--p") : lamp.style.setProperty("--p", v);
  const flip = () => { root0.classList.toggle("light"); try { localStorage.setItem("lamp", root0.classList.contains("light") ? "on" : "off"); } catch {} show(); };
  let y0 = null, far = 0, skip = false;
  lamp.addEventListener("pointerdown", e => { if (e.button) return; y0 = e.clientY; far = 0; skip = false; lamp.setPointerCapture(e.pointerId); lamp.classList.add("held"); });
  lamp.addEventListener("pointermove", e => { if (y0 == null) return; far = Math.max(0, Math.min(26, e.clientY - y0)); pull(4 + far); });
  const drop = ok => { if (y0 == null) return; y0 = null; lamp.classList.remove("held"); pull(null); if (far > 5) { skip = true; setTimeout(() => skip = false, 60); if (ok && far > 12) flip(); } };
  lamp.addEventListener("pointerup", () => drop(true)); lamp.addEventListener("pointercancel", () => drop(false));
  lamp.addEventListener("click", () => { if (skip) { skip = false; return; } pull(14); setTimeout(() => { pull(null); flip(); }, calm ? 0 : 130); });
  /* the Back button can bring up a page from before the switch */
  addEventListener("pageshow", () => { try { root0.classList.toggle("light", localStorage.getItem("lamp") === "on"); } catch {} show(); }); show();
}

/* ---------- live board, loaded only when asked so the page stays quick and scrolls freely ---------- */
$$(".board3d").forEach(w => {
  const btn = $("button", w);
  const fallback = () => {
    if ($(".alt3d", w)) return; const f = $("iframe", w); if (f) f.remove(); const d = document.createElement("div"); d.className = "alt3d";
    d.innerHTML = `<img src="eeducation-1.jpg" alt="3D view of the board"><div><button class="btn" aria-pressed="true">3D view</button><button class="btn" aria-pressed="false">PCB layout</button></div><p>An image of the 3D view</p>`;
    const hint = $(".open"); if (hint) hint.hidden = true; const im = $("img", d), bs = $$("button", d); bs.forEach((b, n) => b.addEventListener("click", () => { bs.forEach(o => o.setAttribute("aria-pressed", o === b)); im.src = n ? "eeducation-4.jpg" : "eeducation-1.jpg"; im.alt = b.textContent + " of the board"; $("p", d).textContent = n ? "An image of the PCB layout" : "An image of the 3D view"; })); w.append(d);
  };
  document.addEventListener("securitypolicyviolation", e => { if (/frame|child/.test(e.effectiveDirective || e.violatedDirective) && /altium/.test(e.blockedURI)) fallback(); });
  btn.addEventListener("click", () => { const f = document.createElement("iframe"); f.src = w.dataset.src; f.title = "Interactive view of the EEducation board"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin"; btn.remove(); w.append(f); f.focus(); });
});

/* ---------- projects on one closed series loop: six LEDs at about 3.2 V each, (24 - 19.2) / 390 = 12 mA ---------- */
$$(".string").forEach((nav, k) => {
  const as = $$("a", nav), s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), DOME = "M253 756C254 720 255 690 256 670C258 654 270 653 277 652C312 648 325 590 330 490C336 360 330 260 375 180C415 110 470 38 603 38C770 38 890 160 893 390C893 450 884 530 885 600C886 650 912 648 935 657C943 662 944 690 948 761C700 757 480 754 253 756Z"; s.setAttribute("aria-hidden", "true");
  s.innerHTML = `<defs><clipPath id="tg${k}"><path d="${DOME}"/></clipPath></defs><path class="wire"/><g class="cell"></g><g class="res"></g>` + as.map(() => `<g class="tled"><path class="lg" d="M417 758C417 900 421 1020 422 1164C440 1166 470 1166 488 1162C484 1040 492 880 487 758ZM707 760C706 900 708 1040 710 1159C735 1162 760 1162 779 1159C780 1020 777 880 779 760Z"/><path class="dm" d="${DOME}"/><g class="lit"><path class="mk" clip-path="url(#tg${k})" d="M250 180L520 20 300 330 760 40 290 480 880 130 280 620 930 260 250 760 950 400 430 800 980 560 700 800 970 720"/><path class="ry" d="M604-60C600-110 606-150 602-205M322 48C290 10 270-20 236-62M884 44C920 6 936-22 968-60M196 300C150 286 110 280 52 262M1010 300C1056 288 1100 278 1152 262"/></g><path class="sh" d="M540 159C478 178 443 225 445 301"/></g>`).join(""); nav.append(s);
  const leds = $$(".tled", s); let cur = as.findIndex(a => a.hasAttribute("aria-current")), over = -1;
  const paint = () => { leds.forEach((l, n) => l.classList.toggle("on", n === over || n === cur)); as.forEach((a, n) => a.classList.toggle("now", n === cur)); };
  const lay = () => {
    /* one row on a computer, two rows of three on a phone, always a single closed loop */
    const small = innerWidth <= 900, Z = small ? .047 : .055, box = s.getBoundingClientRect(), top = as.map(a => a.getBoundingClientRect().top - box.top), up = small ? 78 : 88, r0 = up + 18, bw = small ? 26 : 62, tx = bw + 4, e = box.width - 2, rw = 30, w = [1.3, -1.2, .9, -1.4, 1.1, -.8], tilt = [-2, 1.6, -.8, 2.2, -1.5, 1];
    $(".cell", s).innerHTML = `<path class="bx" d="M3 ${up - 14}C${bw / 2} ${up - 15} ${bw - 6} ${up - 13.4} ${tx - 1} ${up - 14.4}C${tx - .4} ${up} ${tx - 1.4} ${up + 18} ${tx - .8} ${r0 + 14}C${bw / 2} ${r0 + 15} 14 ${r0 + 13.6} 3 ${r0 + 14.4}C2.4 ${up + 20} 3.6 ${up} 3 ${up - 14}Z"/>${small ? "" : `<path d="M${tx - 12} ${up - 14}C${tx - 11.4} ${up + 6} ${tx - 12.4} ${up + 20} ${tx - 11.8} ${r0 + 14}"/>`}<path class="bx" d="M${tx - 1} ${up - 4.5}h7v9h-7zM${tx - 1} ${r0 - 4.5}h7v9h-7z"/><text x="${small ? 16 : 28}" y="${up + 15}" text-anchor="middle"${small ? ' style="font-size:13px"' : ""}>24 V</text><text x="${tx + 3}" y="${up - 8}" text-anchor="middle">+</text>${small ? "" : `<text x="${tx + 3}" y="${r0 + 18}" text-anchor="middle">−</text>`}`;
    const resistor = (x, y) => `<path class="body" d="M${x} ${y - 4.5}C${x + 1} ${y - 7} ${x + 6} ${y - 7} ${x + 8} ${y - 4.5}H${x + rw - 8}C${x + rw - 6} ${y - 7} ${x + rw - 1} ${y - 7} ${x + rw} ${y - 4.5}V${y + 4.5}C${x + rw - 1} ${y + 7} ${x + rw - 6} ${y + 7} ${x + rw - 8} ${y + 4.5}H${x + 8}C${x + 6} ${y + 7} ${x + 1} ${y + 7} ${x} ${y + 4.5}Z"/>` + ["#e8862e", "#fffdf5", "#7a4a26", "#c79a3a"].map((c, i) => `<path class="bd" style="stroke:${c}" d="M${(x + rw * [.14, .4, .58, .86][i]).toFixed(1)} ${y - (i % 3 ? 4 : 5.6)}v${i % 3 ? 8 : 11.2}"/>`).join("");
    const run = (x0, x1, y, k) => { const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 170)), t = (x1 - x0) / n; let o = "", x = x0; for (let i = 0; i < n; i++, x += t) o += `C${(x + t / 3).toFixed(1)} ${y + w[(i + k) % 6]} ${(x + t * 2 / 3).toFixed(1)} ${y - w[(i + k) % 6]} ${(x + t).toFixed(1)} ${y}`; return o; };
    let y = up, at = tx + 6, d = `M${at} ${y}`, res = ""; if (!small) { d += `H88M${88 + rw} ${y}`; at = 88 + rw; res = resistor(88, y) + `<text x="${88 + rw / 2}" y="${y - 14}" text-anchor="middle">390 ohm</text>`; }
    as.forEach((a, n) => {
      const q = a.getBoundingClientRect(), x = q.left - box.left + q.width / 2, l = x + (452 - 600) * Z, m = x + (743 - 600) * Z;
      if (n && top[n] > top[n - 1] + 20) { const g = top[n] - 6, y2 = top[n] + up; d += `${run(at, e - 7, y, n)}Q${e} ${y} ${e} ${y + 7}V${g - 7}Q${e} ${g} ${e - 7} ${g}${run(e - 7, 30 + rw, g, n)}M30 ${g}H21Q14 ${g} 14 ${g + 7}V${y2 - 7}Q14 ${y2} 21 ${y2}`; res = resistor(30, g); at = 21; y = y2; }
      leds[n].setAttribute("transform", `translate(${(x - 600 * Z).toFixed(1)} ${(y - 6 - 1150 * Z).toFixed(1)}) scale(${Z}) rotate(${tilt[n]} 600 1150)`);
      d += `${run(at, l - 7, y, n)}Q${l} ${y} ${l} ${y - 8}M${m} ${y - 8}Q${m} ${y} ${m + 7} ${y}`; at = m + 7;
    });
    const r = y + 18; d += `${run(at, e - 7, y, 2)}Q${e} ${y} ${e} ${y + 7}V${r - 7}Q${e} ${r} ${e - 7} ${r}`;
    d += y === up ? run(e - 7, tx + 6, r, 1) : `${run(e - 7, 10, r, 1)}Q3 ${r} 3 ${r - 7}V${r0 + 34}Q3 ${r0 + 27} 10 ${r0 + 27}H${tx + 7}Q${tx + 14} ${r0 + 27} ${tx + 14} ${r0 + 20}V${r0 + 7}Q${tx + 14} ${r0} ${tx + 6} ${r0}`;
    $(".wire", s).setAttribute("d", d); $(".res", s).innerHTML = res;
  };
  lay(); addEventListener("resize", lay); addEventListener("load", lay); document.fonts.ready.then(lay);
  as.forEach((a, n) => { [["pointerenter", n], ["pointerleave", -1], ["focus", n], ["blur", -1]].forEach(([e, v]) => a.addEventListener(e, () => { over = v; paint(); })); });
  paint();
});

/* ---------- home: first three photos, sized by their own shape; nothing shows until they exist ---------- */
const shots = $(".shots");
if (shots) { const fit = () => { let w = 0; $$("a", shots).forEach(a => { const i = $("img", a), r = i.naturalWidth / i.naturalHeight || 0; a.hidden = !r; if (r) { a.style.setProperty("--r", r); w += r; } }); shots.hidden = !w; shots.style.maxWidth = Math.round(w * 250 + 60) + "px"; }; $$("img", shots).forEach(i => { i.addEventListener("load", fit); i.addEventListener("error", fit); }); fit(); }

/* ---------- photos ---------- */
const light = $("#light");
const open = (src, alt) => { $("img", light).src = src; $("img", light).alt = alt; $("p", light).textContent = alt; light.showModal(); };
if (light) { light.addEventListener("click", e => { if (e.target === light) light.close(); }); $(".x", light).addEventListener("click", () => light.close()); }
$$("button.print").forEach(b => b.addEventListener("click", () => open(b.dataset.src, b.dataset.c)));
const wall = $(".wall");
if (wall) {
  const rowsOf = (list, want) => {
    /* deal wide photos first, then tall, always into the row with the most room. Ordinary shapes (3:2, 4:3, 16:9) count the same here, so a small crop never reorders the rows */
const z = r => r >= 1.2 && r <= 1.9 ? 1.5 : r >= .52 && r <= .84 ? 2 / 3 : r;
    const total = list.reduce((s, p) => s + z(p.r), 0), n = Math.max(1, Math.round(total / want)), cap = Math.ceil(list.length / n), rows = Array.from({ length: n }, () => ({ k: 0, w: 0, a: [] }));
    [...list].sort((a, b) => (b.r >= 1) - (a.r >= 1) || a.i - b.i).forEach(p => { const o = rows.filter(q => q.a.length < cap).sort((x, y) => x.k - y.k)[0]; o.a.push(p); o.k += z(p.r); o.w += p.r; });
    rows.forEach((q, k) => { if (q.a.filter(p => p.r >= 1).length === 1 && q.a.length > 2) q.a.splice(k % q.a.length, 0, q.a.shift()); else if (q.a.length === 3) q.a.splice(1, 0, q.a.pop()); });
    return rows.filter(q => q.a.length);
  };
  const snaps = $$(".snap", wall), root = document.documentElement;
  const build = () => {
    const have = snaps.filter(s => { const i = $("img", s); return i && i.naturalWidth; }), use = have.length ? have : snaps; root.classList.toggle("has-photos", !!have.length);
    const items = use.map(s => { const im = $("img", s); return { s, i: snaps.indexOf(s), r: im && im.naturalWidth ? im.naturalWidth / im.naturalHeight : +s.dataset.wide ? 1.5 : 2 / 3 }; });
    wall.replaceChildren(...rowsOf(items, innerWidth < 640 ? 1.6 : 3.05).map(q => { const d = document.createElement("div"); d.className = "snaps"; d.style.maxWidth = Math.round(q.w * 560 + 60) + "px"; q.a.forEach(p => { p.s.style.setProperty("--r", p.r.toFixed(4)); d.append(p.s); }); return d; }));
  };
  const ready = s => new Promise(ok => { const im = $("img", s); if (!im) return ok(); if (im.complete) { if (!im.naturalWidth) im.remove(); return ok(); } im.addEventListener("load", ok); im.addEventListener("error", () => { im.remove(); ok(); }); });
  build(); Promise.all(snaps.map(ready)).then(build); let small = innerWidth < 640; addEventListener("resize", () => { if (small !== innerWidth < 640) { small = !small; build(); } });
  snaps.forEach(s => { s.addEventListener("click", () => { const i = $("img", s); if (i) open(i.src, ""); }); });
}
})();
