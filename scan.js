/* ===== v3.42 NAVEGACIÓN (sin FAB; el escáner vive en la barra) =====
   Escanea en el pasillo antes de pagar. No duplica el flujo de Agregar:
   reusa quickAddCarObject (1 tap), addWishForCatalog y jumpToSet, y la
   foto con Gemini sigue viviendo solo en el Paso 2 de "Añadir vehículo".
   HONESTIDAD SOBRE EL CÓDIGO DE BARRAS: el catálogo NO guarda EAN/UPC
   (0 de 293 carros tienen código de barras; solo guarda el código de
   juguete en "casting", ej. JHW68). Por eso el escáner resuelve así:
   1) código de juguete impreso en la tarjeta (JHW68, HNW46...) — fiable;
   2) código de barras leído con BarcodeDetector — solo resuelve si ese
      código ya se aprendió antes (al agregar el carro se guarda la
      relación código→carro en rdp_scan_barcodes, en este teléfono);
   3) si no hay coincidencia, NO se inventa nada: "No está en el catálogo"
      con buscar por nombre, agregar manual o guardar como sugerencia.
   Todo el catálogo, el garaje y los deseos ya viven en local (catalog.js
   + IndexedDB), así que el escaneo y la comprobación de duplicados
   funcionan sin internet. Gemini sí necesita internet y llave.
   BarcodeDetector existe en Chrome/Edge, NO en Safari de iPhone: ahí la
   cámara solo sirve de visor y el código se escribe a mano (o por nombre).
   Sin permiso de cámara, el buscador manual funciona igual. */
"use strict";
const SCAN_BARCODE_KEY = "rdp_scan_barcodes";
const SCAN_HISTORY_KEY = "rdp_scan_history";
const SCAN_SUGGEST_KEY = "rdp_scan_suggestions";
const SCAN_MAX_HISTORY = 200;
let scanStream = null, scanDetector = null, scanRaf = 0, scanFacing = "environment", scanTorch = false;
let scanFrozenUntil = 0, scanLastCode = "", scanLastAt = 0;
let scanCurrent = null; /* {car, code, via, historyId} */
let scanSession = []; /* {key, catalogId, code, name, status, added, at} */
let scanBatch = false;

function scanLoad(key, fallback) { try { let v = JSON.parse(localStorage.getItem(key) || "null"); return v == null ? fallback : v; } catch (e) { return fallback; } }
function scanSave(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
function normScanCode(s) { return String(s || "").toUpperCase().replace(/[\s\-_]/g, "").trim(); }
function castingTokens(c) {
  let out = [];
  String(c.casting || "").split(/[·,]/).forEach(t => { t = t.trim(); if (t) out.push(t); });
  if (c.id) out.push(c.id);
  return out;
}
/* Búsqueda por código de juguete: coincidencia EXACTA con un token de
   casting (JHW68, HNW46, HYP73...), nunca por prefijo ("JHW6" no vale). */
function findCatalogByCode(raw) {
  let norm = normScanCode(raw);
  if (!norm) return null;
  let list = window.CATALOG || [];
  let hit = list.find(c => castingTokens(c).some(t => normScanCode(t) === norm));
  if (hit) return hit;
  /* Si pegó "JHW68 · HNW46" entero, probar cada trozo. */
  let parts = String(raw || "").split(/[·,\s]+/).map(normScanCode).filter(Boolean);
  for (let p of parts) { hit = list.find(c => castingTokens(c).some(t => normScanCode(t) === p)); if (hit) return hit; }
  return null;
}
/* Código de barras: solo resuelve si se aprendió antes en este teléfono. */
function findCatalogByBarcode(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.length < 8) return null;
  let map = scanLoad(SCAN_BARCODE_KEY, {});
  let id = map[digits] || map[String(raw || "").trim()];
  if (!id) return null;
  return (window.CATALOG || []).find(c => c.id === id) || null;
}
function learnBarcode(code, catalogId) {
  let digits = String(code || "").replace(/\D/g, "");
  if (digits.length < 8 || !catalogId) return false;
  let map = scanLoad(SCAN_BARCODE_KEY, {});
  if (map[digits] === catalogId) return false;
  map[digits] = catalogId; scanSave(SCAN_BARCODE_KEY, map);
  return true;
}
function scanStatusFor(c) {
  let owned = 0; try { owned = dupCount(c.id, garageCars); } catch (e) { owned = 0; }
  let inWish = false; try { inWish = (wishList || []).some(w => w.catalogId === c.id); } catch (e) {}
  let inHunt = false;
  try { inHunt = huntItems(garageCars, wishList).some(e => e.c.id === c.id); } catch (e) {}
  let sets = []; try { sets = setsForCatalog(c.id); } catch (e) {}
  return {
    key: owned > 0 ? "owned" : "missing", owned: owned, inWish: inWish, inHunt: inHunt,
    missingSet: !owned && sets.length > 0, sets: sets,
    isTH: c.hunt === "TH", isSTH: c.hunt === "STH", isChase: !!c.chase
  };
}
function scanBeep() {
  try {
    let AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    let ctx = scanBeep._ctx || (scanBeep._ctx = new AC());
    if (ctx.state === "suspended") ctx.resume();
    let o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = 880; g.gain.value = 0.06;
    o.connect(g); g.connect(ctx.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12); o.stop(ctx.currentTime + 0.13);
  } catch (e) {}
}
function scanVibrate() { try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) {} }
function scanSafeShow(d) { if (!d) return; try { if (!d.open) d.showModal(); } catch (e) { try { d.setAttribute("open", ""); d.open = true; } catch (e2) {} } }
function scanSafeClose(d) { if (!d) return; try { if (d.open) d.close(); } catch (e) { try { d.removeAttribute("open"); d.open = false; } catch (e2) {} } }

function updateScanOffline() {
  let b = $("scanOffline"); if (!b) return;
  let off = false; try { off = navigator.onLine === false; } catch (e) {}
  b.classList.toggle("hidden", !off);
  b.textContent = off ? "📵 Modo sin conexión — valores guardados. Puedes agregar al garaje igual; se sincroniza cuando vuelva el internet." : "";
  let g = $("scanGeminiBtn"); if (g) { g.disabled = off; g.title = off ? "Gemini necesita internet" : ""; }
}
/* v3.42: sin botón flotante — el acceso principal al escáner es el botón
   central de la barra inferior (móvil) y "Escanear" en la barra superior.
   Se mantiene como no-op para no romper RDP_SCAN.updateScanFab. */
function updateScanFab() { return; }

function openScanner() {
  let d = $("scanModal"); if (!d) return;
  scanSafeClose($("carModal"));
  updateScanOffline(); renderScanSession(); renderScanHistory();
  let perm = $("scanPerm"), cam = $("scanCamBox");
  if (perm) perm.classList.remove("hidden");
  if (cam) cam.classList.add("hidden");
  let res = $("scanResult"); if (res) res.innerHTML = '<p class="hint">Apunta al código de barras o escribe el código impreso en la tarjeta (ej. JHW68).</p>';
  scanSafeShow(d); updateScanFab();
  try { let inp = $("scanCodeInput"); if (inp) inp.focus(); } catch (e) {}
}
function closeScanner() { stopScanCamera(); scanSafeClose($("scanModal")); updateScanFab(); }

async function requestScanCamera() {
  let perm = $("scanPerm"), cam = $("scanCamBox"), denied = $("scanDenied"), status = $("scanStatus");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (perm) perm.classList.add("hidden");
    if (cam) cam.classList.remove("hidden");
    if (status) status.textContent = "Este navegador no abre la cámara aquí. Usa el código impreso o busca por nombre abajo — funciona igual.";
    return false;
  }
  try {
    if (status) status.textContent = "Abriendo cámara…";
    scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: scanFacing }, audio: false });
    let v = $("scanVideo");
    if (v) { v.srcObject = scanStream; try { await v.play(); } catch (e) {} }
    if (perm) perm.classList.add("hidden");
    if (denied) denied.classList.add("hidden");
    if (cam) cam.classList.remove("hidden");
    if (status) status.textContent = "Cámara lista. Apunta al código de barras dentro del marco.";
    if ("BarcodeDetector" in window) {
      try { scanDetector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39"] }); } catch (e) { scanDetector = null; }
      if (!scanDetector && status) status.textContent = "Cámara lista, pero este navegador no lee códigos de barras solo. Escribe el código impreso (ej. JHW68) o busca por nombre.";
    } else if (status) {
      status.textContent = "Cámara lista, pero este navegador no lee códigos de barras solo (Safari). Escribe el código impreso (ej. JHW68) o busca por nombre.";
    }
    scanDetectLoop();
    return true;
  } catch (e) {
    if (perm) perm.classList.add("hidden");
    if (cam) cam.classList.add("hidden");
    if (denied) denied.classList.remove("hidden");
    if (status) status.textContent = "Sin permiso de cámara. Puedes escanear por código o por nombre abajo.";
    return false;
  }
}
function stopScanCamera() {
  try { if (scanRaf) cancelAnimationFrame(scanRaf); } catch (e) {}
  scanRaf = 0;
  try { if (scanStream) scanStream.getTracks().forEach(t => t.stop()); } catch (e) {}
  scanStream = null; scanDetector = null; scanTorch = false;
}
async function scanDetectLoop() {
  if (!scanStream || !scanDetector) return;
  let v = $("scanVideo");
  try {
    let codes = await scanDetector.detect(v);
    if (codes && codes.length && Date.now() >= scanFrozenUntil) {
      let raw = codes[0].rawValue || "";
      if (raw) handleScanCode(raw, "camera");
    }
  } catch (e) {}
  if (scanStream) scanRaf = requestAnimationFrame(() => { setTimeout(scanDetectLoop, 400); });
}
async function toggleScanTorch() {
  try {
    if (!scanStream) { toast("Primero abre la cámara"); return; }
    let track = scanStream.getVideoTracks()[0];
    let caps = track.getCapabilities ? track.getCapabilities() : {};
    if (!caps.torch) { toast("Este teléfono no tiene linterna para la cámara"); return; }
    scanTorch = !scanTorch;
    await track.applyConstraints({ advanced: [{ torch: scanTorch }] });
    let b = $("scanTorchBtn"); if (b) b.textContent = scanTorch ? "🔦 Linterna: sí" : "🔦 Linterna";
  } catch (e) { toast("No se pudo encender la linterna"); }
}
async function flipScanCamera() {
  scanFacing = scanFacing === "environment" ? "user" : "environment";
  stopScanCamera();
  await requestScanCamera();
}

/* --- Resolución de un código (cámara, manual o pegado) --- */
function handleScanCode(raw, via) {
  raw = String(raw || "").trim();
  if (!raw) return null;
  let norm = normScanCode(raw);
  let now = Date.now();
  if (via === "camera" && now < scanFrozenUntil) return null;
  if (norm === scanLastCode && now - scanLastAt < 3000) { toast("Ya escaneado hace un momento"); return scanCurrent ? scanCurrent.car : null; }
  scanLastCode = norm; scanLastAt = now; scanFrozenUntil = now + 1000;
  let car = null, resolvedVia = via || "manual";
  let digits = raw.replace(/\D/g, "");
  if (digits.length >= 8) { car = findCatalogByBarcode(raw); if (car) resolvedVia = "barcode"; }
  if (!car) { car = findCatalogByCode(raw); if (car) resolvedVia = "code"; }
  if (!car) {
    scanCurrent = null;
    addScanHistory({ id: uid(), at: now, code: raw, catalogId: null, name: "", result: "no-catalogo", store: scanStoreVal(), added: false });
    renderScanNotFound(raw, resolvedVia);
    renderScanHistory();
    return null;
  }
  let st = scanStatusFor(car);
  let key = car.id;
  if (!scanSession.some(e => e.key === key)) {
    scanSession.push({ key: key, catalogId: car.id, code: raw, name: car.name, status: st.key, added: false, at: now });
  } else {
    toast("Ya está en esta sesión — no se repite");
  }
  let entry = { id: uid(), at: now, code: raw, catalogId: car.id, name: car.name, result: st.key, store: scanStoreVal(), added: false };
  addScanHistory(entry);
  scanCurrent = { car: car, code: raw, via: resolvedVia, historyId: entry.id };
  scanBeep(); scanVibrate();
  renderScanResult(car, raw, resolvedVia);
  renderScanSession(); renderScanHistory();
  return car;
}
function scanStoreVal() { try { return ($("scanStore") && $("scanStore").value || "").trim(); } catch (e) { return ""; } }
function scanPriceVal() { let v = 0; try { v = parseFloat(($("scanPrice") && $("scanPrice").value) || "0") || 0; } catch (e) {} return v; }

function scanBigBadge(st, c) {
  if (st.isSTH) return '<span class="scanbig scan-sth">🔥 SUPER TREASURE HUNT</span>';
  if (st.isTH) return '<span class="scanbig scan-th">🔥 TREASURE HUNT</span>';
  if (st.isChase) return '<span class="scanbig scan-chase">🏁 CHASE</span>';
  return "";
}
function renderScanResult(c, code, via) {
  let el = $("scanResult"); if (!el) return;
  let st = scanStatusFor(c);
  let g = guideEstFor(c.id);
  let sets = st.sets.map(s => esc(s.name)).join(", ") || "Sin set en el catálogo";
  let banner, cls;
  if (st.key === "owned") { cls = "scan-owned"; banner = "¡YA LO TIENES! Tienes " + st.owned + " en tu garaje" + (st.owned > 1 ? " (duplicado)" : ""); }
  else { cls = "scan-missing"; banner = "NO LO TIENES — Te falta para tu set"; }
  let want = "";
  if (st.inWish) want += '<span class="tag scan-want">♥ ESTÁ EN TU LISTA DE DESEOS</span>';
  if (st.inHunt) want += '<span class="tag scan-want">🎯 ESTÁ EN TU CACERÍA</span>';
  el.innerHTML =
    '<article class="scancard ' + cls + '">' +
    (c.photo ? '<img src="' + esc(c.photo) + '" alt="' + esc(c.name) + '">' : '<span class="placeholder">HW</span>') +
    '<div class="scaninfo"><div class="scanbanner">' + esc(banner) + '</div>' + scanBigBadge(st, c) + want +
    '<h3>' + esc(c.name) + '</h3>' +
    '<p class="meta">' + esc(c.series) + ' · ' + esc(c.variation || "") + '</p>' +
    '<p class="meta">Set: ' + sets + '</p>' +
    '<p class="meta">Código: ' + esc(c.casting || "—") + ' · Escaneado: ' + esc(code) + (via === "barcode" ? " (código de barras aprendido)" : " (código de juguete)") + '</p>' +
    '<p class="price">' + (g ? ("Valor est.: " + money(g.value) + (c.guideLow !== c.guideHigh ? " · Guía " + money(c.guideLow) + "–" + money(c.guideHigh) : "")) : "Sin estimar") + '</p>' +
    '<p class="meta">' + (typeof liveBadge === "function" ? liveBadge(c) : "") + ' ' + (typeof liveShortLine === "function" ? liveShortLine(c) : "") + '</p>' +
    '<div class="scanactions">' +
    '<button type="button" class="primary" id="scanAddBtn">' + (st.key === "owned" ? "＋ Agregar otro igual (duplicado)" : "＋ Agregar al garaje") + '</button>' +
    '<button type="button" class="small" id="scanWishBtn">♥ Añadir a deseos</button>' +
    '<button type="button" class="small" id="scanSetBtn">Ver en set</button>' +
    '</div>' +
    '<p class="hint">Se guarda con precio de arriba (o $0) y condición “Nuevo / sellado”. Puedes editarlo después desde el garaje.</p>' +
    '</div></article>';
  let ab = $("scanAddBtn"); if (ab) ab.onclick = () => addScanCurrent();
  let wb = $("scanWishBtn"); if (wb) wb.onclick = () => addScanWish();
  let sb = $("scanSetBtn"); if (sb) sb.onclick = () => viewScanSet();
  try { el.scrollIntoView({ block: "nearest" }); } catch (e) {}
}
function renderScanNotFound(code, via) {
  let el = $("scanResult"); if (!el) return;
  let isBarcode = /^\d{8,}$/.test(String(code || "").replace(/\D/g, ""));
  el.innerHTML =
    '<article class="scancard scan-notfound"><div class="scaninfo">' +
    '<div class="scanbanner">No está en el catálogo</div>' +
    '<h3>Código: ' + esc(code) + '</h3>' +
    '<p class="hint">' + (isBarcode
      ? "Ese código de barras no está guardado todavía: el catálogo no trae códigos de barras, solo el código de juguete impreso en la tarjeta (ej. JHW68). Si agregas este carro, el escáner aprende su código de barras para la próxima vez."
      : "Ningún carro del catálogo tiene ese código. Revisa que lo escribiste bien (ej. JHW68, no JHW6).") + '</p>' +
    '<div class="scanactions">' +
    '<button type="button" class="small" id="scanNameBtn">🔍 Buscar por nombre</button>' +
    '<button type="button" class="small" id="scanManualBtn">✎ Agregar manual</button>' +
    '<button type="button" class="small" id="scanSuggestBtn">💡 Guardar como sugerencia</button>' +
    '<button type="button" class="small" id="scanGeminiBtn2">📷 Foto con Gemini</button>' +
    '</div></div></article>';
  let nb = $("scanNameBtn"); if (nb) nb.onclick = () => { let n = $("scanNameInput"); if (n) { n.focus(); renderScanNameResults(); } };
  let mb = $("scanManualBtn"); if (mb) mb.onclick = () => openScanManual(code);
  let sg = $("scanSuggestBtn"); if (sg) sg.onclick = () => saveScanSuggestion(code);
  let gb = $("scanGeminiBtn2"); if (gb) gb.onclick = () => openScanGemini(code);
}
function openScanManual(code) {
  closeScanner();
  openCar();
  try {
    if (code) { $("casting").value = code; }
    manualMode = true; updateSave();
    $("catalogSelected").textContent = "Modo manual: el código " + code + " no está en el catálogo. Escribe el modelo abajo.";
  } catch (e) {}
}
function saveScanSuggestion(code) {
  let list = scanLoad(SCAN_SUGGEST_KEY, []);
  list.unshift({ code: code, store: scanStoreVal(), at: Date.now() });
  scanSave(SCAN_SUGGEST_KEY, list.slice(0, 100));
  toast("💡 Sugerencia guardada: " + code);
}
function openScanGemini(code) {
  /* La identificación con foto vive en el Paso 2 de Añadir vehículo;
     aquí solo se abre ese flujo, no se duplica. */
  closeScanner();
  openCar();
  try {
    if (code) { $("casting").value = code; $("notes").value = "Escaneado: " + code; }
    manualMode = true; updateSave();
    let g = $("geminiPhoto"); if (g) g.scrollIntoView({ block: "center" });
    toast("Sube 1 foto en el Paso 2 (Gemini) — solo si tú quieres");
  } catch (e) {}
}

async function addScanCurrent() {
  if (!scanCurrent || !scanCurrent.car) { toast("Primero escanea un carro"); return; }
  let c = scanCurrent.car, code = scanCurrent.code;
  let obj = quickAddCarObject(c);
  obj.price = scanPriceVal();
  obj.location = scanStoreVal();
  if (code) obj.notes = "Escaneado: " + code;
  await put("cars", obj);
  if (scanCurrent.via === "barcode") learnBarcode(code, c.id);
  let ent = scanSession.find(e => e.key === c.id); if (ent) ent.added = true;
  let hist = scanLoad(SCAN_HISTORY_KEY, []);
  let h = hist.find(x => x.id === scanCurrent.historyId); if (h) { h.added = true; scanSave(SCAN_HISTORY_KEY, hist); }
  await refresh();
  toast("✓ Agregado al garaje: " + c.name);
  renderScanResult(c, code, scanCurrent.via);
  renderScanSession(); renderScanHistory();
}
async function addScanWish() {
  if (!scanCurrent || !scanCurrent.car) return;
  await addWishForCatalog(scanCurrent.car.id);
  renderScanResult(scanCurrent.car, scanCurrent.code, scanCurrent.via);
}
function viewScanSet() {
  if (!scanCurrent || !scanCurrent.car) return;
  let c = scanCurrent.car;
  let sets = []; try { sets = setsForCatalog(c.id); } catch (e) {}
  closeScanner();
  if (sets.length) jumpToSet(sets[0].id);
  else { document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x.dataset.tab === "sets")); document.querySelectorAll(".view").forEach(v => v.classList.toggle("hidden", v.id !== "sets")); }
  updateScanFab();
}

/* --- Modo lote: sesión y resumen --- */
function renderScanSession() {
  let list = $("scanSessionList"); if (!list) return;
  let sum = $("scanSummary");
  if (!scanSession.length) {
    list.innerHTML = '<p class="hint">Todavía no escaneaste nada en esta sesión.</p>';
    if (sum) sum.innerHTML = "";
  } else {
    list.innerHTML = scanSession.map(e => {
      let c = (window.CATALOG || []).find(x => x.id === e.catalogId);
      let flag = c && (c.hunt === "STH" ? "🔥 STH" : c.hunt === "TH" ? "🔥 TH" : c.chase ? "🏁 CHASE" : "");
      return '<div class="scanrow"><span>' + esc(e.name) + ' ' + flag + '</span><span class="tag ' + (e.status === "owned" ? "scan-tag-owned" : "scan-tag-missing") + '">' + (e.status === "owned" ? "YA LO TIENES" : "TE FALTA") + '</span><span>' + (e.added ? "✓ En garaje" : "—") + '</span></div>';
    }).join("");
    let total = scanSession.length;
    let missing = scanSession.filter(e => e.status !== "owned").length;
    let owned = total - missing;
    let th = scanSession.filter(e => { let c = (window.CATALOG || []).find(x => x.id === e.catalogId); return c && (c.hunt === "TH" || c.hunt === "STH" || c.chase); }).length;
    if (sum) sum.innerHTML = "Escaneaste <b>" + total + "</b>, <b>" + missing + "</b> te faltan, <b>" + owned + "</b> ya los tienes, <b>" + th + "</b> " + (th === 1 ? "es TH/STH/Chase" : "son TH/STH/Chase");
  }
  let addAll = $("scanAddAllBtn"); if (addAll) addAll.disabled = !scanSession.some(e => !e.added && e.catalogId);
  let clear = $("scanClearSessionBtn"); if (clear) clear.disabled = !scanSession.length;
}
async function addScanAll() {
  let ids = scanSession.filter(e => !e.added && e.catalogId).map(e => e.catalogId);
  if (!ids.length) { toast("Nada que agregar en esta sesión"); return; }
  let store = scanStoreVal();
  /* Lote = igual que "Seleccionar varios": precio $0, Nuevo / sellado.
     Si hay tienda escrita, se guarda como ubicación en cada uno. */
  for (let id of ids) {
    let c = (window.CATALOG || []).find(x => x.id === id); if (!c) continue;
    let obj = quickAddCarObject(c); obj.location = store;
    await put("cars", obj);
    let ent = scanSession.find(e => e.catalogId === id); if (ent) ent.added = true;
  }
  await refresh();
  toast("✓ " + ids.length + " carro(s) agregados al garaje");
  renderScanSession(); renderScanHistory();
}

/* --- Historial --- */
function addScanHistory(entry) {
  let list = scanLoad(SCAN_HISTORY_KEY, []);
  list.unshift(entry);
  scanSave(SCAN_HISTORY_KEY, list.slice(0, SCAN_MAX_HISTORY));
}
function renderScanHistory() {
  let el = $("scanHistoryList"); if (!el) return;
  let list = scanLoad(SCAN_HISTORY_KEY, []);
  if (!list.length) { el.innerHTML = '<p class="hint">Sin escaneos todavía.</p>'; return; }
  el.innerHTML = list.slice(0, 30).map(h => {
    let d = new Date(h.at || Date.now());
    let label = h.result === "owned" ? "YA LO TIENES" : h.result === "missing" ? "TE FALTA" : h.result === "no-catalogo" ? "NO ESTÁ EN CATÁLOGO" : h.result;
    return '<div class="scanrow"><span>' + esc(d.toLocaleDateString("es-MX") + " " + d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })) + ' · ' + esc(h.code || "") + (h.name ? " · " + esc(h.name) : "") + (h.store ? " · 📍 " + esc(h.store) : "") + '</span><span>' + esc(label) + (h.added ? " · ✓ Agregado" : "") + '</span><button type="button" class="small danger" data-hdel="' + esc(h.id) + '">×</button></div>';
  }).join("");
  el.querySelectorAll("[data-hdel]").forEach(b => b.onclick = () => {
    let list2 = scanLoad(SCAN_HISTORY_KEY, []).filter(x => x.id !== b.dataset.hdel);
    scanSave(SCAN_HISTORY_KEY, list2); renderScanHistory();
  });
}
function clearScanHistory() {
  if (!confirm("¿Borrar todo el historial de escaneos?")) return;
  scanSave(SCAN_HISTORY_KEY, []); renderScanHistory(); toast("Historial borrado");
}

/* --- Búsqueda por nombre dentro del escáner --- */
function renderScanNameResults() {
  let el = $("scanNameResults"); if (!el) return;
  let q = (($("scanNameInput") && $("scanNameInput").value) || "").toLowerCase().trim();
  if (!q) { el.innerHTML = ""; return; }
  let list = (window.CATALOG || []).filter(c => [c.name, c.series, c.casting, c.variation].join(" ").toLowerCase().includes(q)).slice(0, 8);
  if (!list.length) { el.innerHTML = '<p class="hint">Nada con ese nombre en el catálogo. Prueba con el código de la tarjeta o agrégalo manual.</p>'; return; }
  el.innerHTML = list.map(c => '<button type="button" class="scanname" data-scanname="' + esc(c.id) + '">' + (c.photo ? '<img src="' + esc(c.photo) + '" alt="">' : "") + '<span><b>' + esc(c.name) + '</b><small>' + esc(c.series) + ' · ' + esc(c.variation || "") + ' · ' + esc(c.casting || "") + '</small></span></button>').join("");
  el.querySelectorAll("[data-scanname]").forEach(b => b.onclick = () => {
    let c = (window.CATALOG || []).find(x => x.id === b.dataset.scanname); if (!c) return;
    handleScanCode(castingTokens(c)[0] || c.id, "manual");
  });
}

function wireScanButtons() {
  let openers = [$("scanCenter"), $("scanDesktop"), $("scanFromAdd"), $("scanHero")];
  openers.forEach(b => { if (b) b.onclick = () => openScanner(); });
  let closeBtn = $("closeScan"); if (closeBtn) closeBtn.onclick = () => closeScanner();
  let start = $("scanStartBtn"); if (start) start.onclick = () => requestScanCamera();
  let manual = $("scanManualAlt"); if (manual) manual.onclick = () => { let p = $("scanPerm"); if (p) p.classList.add("hidden"); let inp = $("scanCodeInput"); if (inp) inp.focus(); };
  let torch = $("scanTorchBtn"); if (torch) torch.onclick = () => toggleScanTorch();
  let flip = $("scanFlipBtn"); if (flip) flip.onclick = () => flipScanCamera();
  let stop = $("scanStopBtn"); if (stop) stop.onclick = () => { stopScanCamera(); let cam = $("scanCamBox"); if (cam) cam.classList.add("hidden"); let p = $("scanPerm"); if (p) p.classList.remove("hidden"); };
  let codeBtn = $("scanCodeBtn"); if (codeBtn) codeBtn.onclick = () => { let inp = $("scanCodeInput"); if (inp && inp.value.trim()) { handleScanCode(inp.value.trim(), "manual"); inp.value = ""; inp.focus(); } };
  let codeInp = $("scanCodeInput"); if (codeInp) codeInp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); if (codeBtn) codeBtn.click(); } });
  let nameInp = $("scanNameInput"); if (nameInp) nameInp.addEventListener("input", () => renderScanNameResults());
  let batch = $("scanBatchToggle"); if (batch) batch.onchange = () => { scanBatch = !!batch.checked; let lbl = $("scanBatchLabel"); if (lbl) lbl.textContent = scanBatch ? "Modo lote: escanea tarjeta tras tarjeta, sin detenerte" : "Modo lote apagado: un carro a la vez"; toast(scanBatch ? "Modo lote activado" : "Modo lote apagado"); };
  let addAll = $("scanAddAllBtn"); if (addAll) addAll.onclick = () => addScanAll();
  let clearS = $("scanClearSessionBtn"); if (clearS) clearS.onclick = () => { scanSession = []; renderScanSession(); };
  let clearH = $("scanClearHistoryBtn"); if (clearH) clearH.onclick = () => clearScanHistory();
  let gem = $("scanGeminiBtn"); if (gem) gem.onclick = () => openScanGemini(scanCurrent ? scanCurrent.code : "");
  try { window.addEventListener("online", updateScanOffline); window.addEventListener("offline", updateScanOffline); } catch (e) {}
}
wireScanButtons();
window.RDP_SCAN = {
  findCatalogByCode: findCatalogByCode, findCatalogByBarcode: findCatalogByBarcode,
  scanStatusFor: scanStatusFor, handleScanCode: handleScanCode, openScanner: openScanner,
  closeScanner: closeScanner, addScanCurrent: addScanCurrent, addScanAll: addScanAll,
  learnBarcode: learnBarcode, updateScanOffline: updateScanOffline, updateScanFab: updateScanFab,
  get session() { return scanSession; }, get current() { return scanCurrent; },
  get batch() { return scanBatch; }, set batch(v) { scanBatch = !!v; let t = $("scanBatchToggle"); if (t) t.checked = !!v; }
};
