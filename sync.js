/* ===== v3.38 NUBE (Firebase Firestore + Auth, plan Spark gratis) =====
   La nube es el respaldo y la fuente de restauración del garaje.
   - IndexedDB local sigue siendo la base; cada cambio local se escribe también en la nube.
   - Las fotos (frontPhoto/photo, data URLs hasta 5 MB) NUNCA suben: un doc de Firestore
     tiene límite de 1 MiB. Al restaurar, la foto se conserva si sigue en este teléfono.
   - La llave de Gemini NUNCA se sincroniza: solo vive en localStorage de este teléfono.
   - La apiKey de abajo es un identificador público del cliente web (así funciona Firebase);
     lo que protege los datos son las reglas de Firestore: cada cuenta solo ve su users/{uid}.
   - El inicio con Google usa signInWithPopup: funciona en Safari normal, NO dentro de una
     app de pantalla de inicio (Google bloquea OAuth en webviews). Ahí toca correo+contraseña.
   Si este módulo no carga (sin internet), la app sigue funcionando solo en local. */
const FB_VERSION = "13.1.0";
const FB_BASE = "https://www.gstatic.com/firebasejs/" + FB_VERSION + "/";
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDSPyO8QUzbGYrR0EjKbwAOVoR_ouxQ_N8",
  authDomain: "rayo-diecast-pro.firebaseapp.com",
  projectId: "rayo-diecast-pro",
  storageBucket: "rayo-diecast-pro.firebasestorage.app",
  messagingSenderId: "630143800764",
  appId: "1:630143800764:web:5710a85575b1a5248f07b9"
};
const SETTINGS_KEYS = ["rdp_hide_values", "rdp_hunt_found", "rdp_sets_collapsed", "rdp_custom_collections", "rdp_trade_draft", "rdp_value_history", "rdp_sightings", "rdp_alert_settings", "rdp_muted_alerts", "rdp_followed_sets", "rdp_hunt_notify", "rdp_home_summary_collapsed"];
const SETTINGS_DOC = "settings";
const PHOTO_FIELDS = ["frontPhoto", "photo"];

const RDP_SYNC = {
  state: "loading", /* loading | signedOut | syncing | synced | offline | error */
  user: null,
  applying: false,
  lastSyncAt: null,
  _fb: null, _auth: null, _db: null, _unsubs: [],
  _localTs: {}, /* id -> último updatedAt conocido (local o nube) */
  _settingsPushAt: 0,
  _settingsTimer: null
};
window.RDP_SYNC = RDP_SYNC;

function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function toast(s) { let t = $("toast"); if (!t) return; t.textContent = s; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2600); }
function cloudStatusText() {
  return { loading: "☁️ Conectando…", signedOut: "☁️ Guardado local", syncing: "☁️ Sincronizando…", synced: "☁️ Sincronizado", offline: "☁️ Sin conexión", error: "☁️ Error de nube" }[RDP_SYNC.state] || "☁️ Nube";
}
function updateCloudUI() {
  let b = $("cloudBtn"); if (b) { b.textContent = cloudStatusText(); b.classList.toggle("cloud-on", RDP_SYNC.state === "synced"); b.classList.toggle("cloud-off", RDP_SYNC.state === "signedOut" || RDP_SYNC.state === "offline"); }
  let line = $("cloudStatusLine");
  if (line) {
    if (RDP_SYNC.user) line.textContent = "Sesión: " + (RDP_SYNC.user.email || RDP_SYNC.user.uid) + (RDP_SYNC.user.emailVerified ? " · correo verificado ✓" : " · correo sin verificar (sin verificar no se puede asegurar que el correo sea tuyo)") + (RDP_SYNC.lastSyncAt ? " · Última sincronización: " + new Date(RDP_SYNC.lastSyncAt).toLocaleTimeString() : "");
    else if (RDP_SYNC.state === "offline") line.textContent = "Sin conexión a la nube. La app sigue funcionando solo en este teléfono; recarga con internet para entrar.";
    else line.textContent = "Guardado local: tu garaje vive solo en este teléfono. Entra para guardarlo también en la nube.";
  }
  let so = $("cloudSignOutBtn"); if (so) so.classList.toggle("hidden", !RDP_SYNC.user);
  let gi = $("cloudGoogleBtn"); if (gi) gi.disabled = !!RDP_SYNC.user;
}
function setState(s) { RDP_SYNC.state = s; updateCloudUI(); }

function stripForCloud(doc) {
  let c = {};
  Object.keys(doc || {}).forEach(k => { if (PHOTO_FIELDS.indexOf(k) === -1) c[k] = doc[k]; });
  c.updatedAt = Date.now();
  return c;
}
function docTs(doc) { return (doc && (doc.updatedAt || doc.addedAt)) || 0; }
function uidPath(store) { return "users/" + RDP_SYNC.user.uid + "/" + store; }

async function pushDoc(store, doc) {
  if (!RDP_SYNC.user || !RDP_SYNC._fb) return;
  let F = RDP_SYNC._fb.firestore;
  try {
    let clean = stripForCloud(doc);
    await F.setDoc(F.doc(RDP_SYNC._db, uidPath(store), String(doc.id)), clean);
    RDP_SYNC._localTs[store + ":" + doc.id] = clean.updatedAt;
    RDP_SYNC.lastSyncAt = Date.now();
  } catch (e) { console.warn("cloud push falló (se reintentará al reconectar):", e); }
}
async function deleteCloudDoc(store, id) {
  if (!RDP_SYNC.user || !RDP_SYNC._fb) return;
  let F = RDP_SYNC._fb.firestore;
  try { await F.deleteDoc(F.doc(RDP_SYNC._db, uidPath(store), String(id))); delete RDP_SYNC._localTs[store + ":" + id]; }
  catch (e) { console.warn("cloud delete falló:", e); }
}
RDP_SYNC.onLocalPut = function (store, value) {
  if (!RDP_SYNC.user || RDP_SYNC.applying) return;
  if (store !== "cars" && store !== "wishes") return;
  pushDoc(store, value);
};
RDP_SYNC.onLocalDelete = function (store, id) {
  if (!RDP_SYNC.user || RDP_SYNC.applying) return;
  if (store !== "cars" && store !== "wishes") return;
  deleteCloudDoc(store, id);
};

function readSettingsLocal() {
  let out = {};
  SETTINGS_KEYS.forEach(k => { try { let v = localStorage.getItem(k); if (v != null) out[k] = v; } catch (e) {} });
  try {
    if (out.rdp_value_history) {
      let h = JSON.parse(out.rdp_value_history);
      Object.keys(h).forEach(id => { if (Array.isArray(h[id])) h[id] = h[id].slice(-5); });
      out.rdp_value_history = JSON.stringify(h);
    }
  } catch (e) {}
  return out;
}
async function pushSettings() {
  if (!RDP_SYNC.user || !RDP_SYNC._fb) return;
  let F = RDP_SYNC._fb.firestore;
  let data = readSettingsLocal();
  data.updatedAt = Date.now();
  try {
    await F.setDoc(F.doc(RDP_SYNC._db, uidPath("meta"), SETTINGS_DOC), data);
    RDP_SYNC._settingsPushAt = data.updatedAt;
  } catch (e) { console.warn("cloud settings push falló:", e); }
}
RDP_SYNC.pushSettingsNow = function () { pushSettings(); };
function scheduleSettingsPush() {
  if (!RDP_SYNC.user) return;
  clearTimeout(RDP_SYNC._settingsTimer);
  RDP_SYNC._settingsTimer = setTimeout(pushSettings, 800);
}
function watchSettingsWrites() {
  try {
    let origSet = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function (k, v) {
      origSet(k, v);
      if (SETTINGS_KEYS.indexOf(k) !== -1) scheduleSettingsPush();
    };
  } catch (e) {}
}

async function getLocalAll(store) {
  try { return await window.all(store); } catch (e) { return []; }
}
async function applyRemoteDoc(store, remote) {
  let local = await getLocalAll(store);
  let mine = local.find(x => String(x.id) === String(remote.id));
  let merged = Object.assign({}, remote);
  if (mine) { /* la foto local se conserva: la nube nunca la trae */
    PHOTO_FIELDS.forEach(f => { if (mine[f]) merged[f] = mine[f]; });
    if (!merged.catalogPhoto && mine.catalogPhoto) merged.catalogPhoto = mine.catalogPhoto;
  }
  RDP_SYNC.applying = true;
  try { await window.put(store, merged); } finally { RDP_SYNC.applying = false; }
  RDP_SYNC._localTs[store + ":" + remote.id] = remote.updatedAt || 0;
}
async function applyRemoteDelete(store, id) {
  RDP_SYNC.applying = true;
  try { await window.del(store, id); } finally { RDP_SYNC.applying = false; }
  delete RDP_SYNC._localTs[store + ":" + id];
}

async function migrateIfNeeded() {
  let uid = RDP_SYNC.user.uid;
  let flag = "rdp_cloud_migrated_" + uid;
  if (localStorage.getItem(flag) === "1") return;
  let F = RDP_SYNC._fb.firestore;
  setState("syncing");
  try {
    for (let store of ["cars", "wishes"]) {
      let local = await getLocalAll(store);
      let snap = await F.getDocs(F.collection(RDP_SYNC._db, uidPath(store)));
      let cloud = [];
      snap.forEach(d => cloud.push(Object.assign({ id: d.id }, d.data())));
      if (!cloud.length && local.length) {
        let batch = F.writeBatch(RDP_SYNC._db), n = 0;
        for (let doc of local) {
          let clean = stripForCloud(doc);
          batch.set(F.doc(RDP_SYNC._db, uidPath(store), String(doc.id)), clean);
          RDP_SYNC._localTs[store + ":" + doc.id] = clean.updatedAt;
          if (++n >= 400) { await batch.commit(); batch = F.writeBatch(RDP_SYNC._db); n = 0; }
        }
        if (n) await batch.commit();
      } else if (!local.length && cloud.length) {
        for (let doc of cloud) await applyRemoteDoc(store, doc);
      } else if (local.length && cloud.length) {
        let cloudById = {};
        cloud.forEach(d => cloudById[String(d.id)] = d);
        for (let doc of local) {
          let c = cloudById[String(doc.id)];
          if (!c || docTs(doc) > (c.updatedAt || 0)) await pushDoc(store, doc);
        }
        for (let doc of cloud) {
          let mine = local.find(x => String(x.id) === String(doc.id));
          if (!mine || (doc.updatedAt || 0) > docTs(mine)) await applyRemoteDoc(store, doc);
        }
      }
    }
    /* Ajustes: si la nube ya tiene, manda la nube (es la fuente de restauración);
       si no, sube los locales. */
    let sSnap = await F.getDoc(F.doc(RDP_SYNC._db, uidPath("meta"), SETTINGS_DOC));
    if (sSnap.exists()) {
      let remote = sSnap.data() || {};
      let changed = false;
      Object.keys(remote).forEach(k => {
        if (k === "updatedAt") return;
        try { if (localStorage.getItem(k) !== String(remote[k])) { localStorage.setItem(k, String(remote[k])); changed = true; } } catch (e) {}
      });
      RDP_SYNC._settingsPushAt = remote.updatedAt || 0;
      if (changed && !sessionStorage.getItem("rdp_settings_applied_" + uid)) {
        sessionStorage.setItem("rdp_settings_applied_" + uid, "1");
        localStorage.setItem(flag, "1");
        location.reload();
        return;
      }
    } else {
      await pushSettings();
    }
    localStorage.setItem(flag, "1");
    if (window.refresh) await window.refresh();
  } catch (e) {
    console.warn("migración a la nube falló (se reintentará al entrar de nuevo):", e);
    setState("error");
  }
}

function startListeners() {
  stopListeners();
  let F = RDP_SYNC._fb.firestore;
  let pendingTimer = null;
  function onSnap(store) {
    return F.onSnapshot(F.collection(RDP_SYNC._db, uidPath(store)), { includeMetadataChanges: true }, async snap => {
      if (snap.metadata && snap.metadata.hasPendingWrites) { setState("syncing"); return; }
      let changed = false;
      for (let ch of snap.docChanges()) {
        let data = Object.assign({ id: ch.doc.id }, ch.doc.data());
        let key = store + ":" + ch.doc.id;
        let known = RDP_SYNC._localTs[key] || 0;
        if (ch.type === "removed") {
          if (known !== -1) { await applyRemoteDelete(store, ch.doc.id); RDP_SYNC._localTs[key] = -1; changed = true; }
        } else {
          let remoteTs = data.updatedAt || 0;
          if (remoteTs > known) { await applyRemoteDoc(store, data); changed = true; }
        }
      }
      if (changed && window.refresh) { await window.refresh(); }
      RDP_SYNC.lastSyncAt = Date.now();
      setState("synced");
      clearTimeout(pendingTimer);
    }, err => { console.warn("cloud listener falló:", err); setState("error"); });
  }
  RDP_SYNC._unsubs.push(onSnap("cars"), onSnap("wishes"));
  /* Ajustes en vivo: si otro dispositivo los cambia, se aplican al recargar. */
  RDP_SYNC._unsubs.push(F.onSnapshot(F.doc(RDP_SYNC._db, uidPath("meta"), SETTINGS_DOC), snap => {
    if (!snap.exists()) return;
    let remote = snap.data() || {};
    if ((remote.updatedAt || 0) > RDP_SYNC._settingsPushAt) {
      let changed = false;
      Object.keys(remote).forEach(k => {
        if (k === "updatedAt") return;
        try { if (localStorage.getItem(k) !== String(remote[k])) { localStorage.setItem(k, String(remote[k])); changed = true; } } catch (e) {}
      });
      if (changed && !sessionStorage.getItem("rdp_settings_applied_" + RDP_SYNC.user.uid)) {
        sessionStorage.setItem("rdp_settings_applied_" + RDP_SYNC.user.uid, "1");
        location.reload();
      }
    }
  }));
}
function stopListeners() { RDP_SYNC._unsubs.forEach(u => { try { u(); } catch (e) {} }); RDP_SYNC._unsubs = []; }

function authErrorText(e) {
  let c = (e && e.code) || "";
  if (c === "auth/popup-blocked") return "El navegador bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo de nuevo.";
  if (c === "auth/operation-not-supported-in-this-environment" || c === "auth/web-storage-unsupported") return "El inicio con Google no funciona desde el icono de la pantalla de inicio. Abre la app en Safari, o entra con correo y contraseña.";
  if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "Se cerró la ventana de Google antes de terminar.";
  if (c === "auth/user-not-found" || c === "auth/wrong-password" || c === "auth/invalid-credential") return "Correo o contraseña incorrectos.";
  if (c === "auth/email-already-in-use") return "Ese correo ya tiene cuenta — entra con tu contraseña.";
  if (c === "auth/weak-password") return "La contraseña debe tener al menos 6 caracteres.";
  if (c === "auth/invalid-email") return "Ese correo no parece válido.";
  if (c === "auth/network-request-failed") return "Sin conexión. Revisa tu internet e inténtalo de nuevo.";
  return "No se pudo entrar: " + (e && e.message ? e.message : "error desconocido");
}
RDP_SYNC.signInGoogle = async function () {
  if (!RDP_SYNC._fb) { toast("La nube no está disponible sin conexión"); return; }
  setState("syncing");
  try {
    let A = RDP_SYNC._fb.auth;
    let provider = new A.GoogleAuthProvider();
    await A.signInWithPopup(RDP_SYNC._auth, provider);
  } catch (e) { setState(RDP_SYNC.user ? "synced" : "signedOut"); toast(authErrorText(e)); }
};
RDP_SYNC.signInEmail = async function (email, pass) {
  if (!RDP_SYNC._fb) { toast("La nube no está disponible sin conexión"); return false; }
  setState("syncing");
  try {
    let A = RDP_SYNC._fb.auth;
    await A.signInWithEmailAndPassword(RDP_SYNC._auth, email, pass);
    return true;
  } catch (e) { setState("signedOut"); toast(authErrorText(e)); return false; }
};
RDP_SYNC.signUpEmail = async function (email, pass) {
  if (!RDP_SYNC._fb) { toast("La nube no está disponible sin conexión"); return false; }
  setState("syncing");
  try {
    let A = RDP_SYNC._fb.auth;
    let cred=await A.createUserWithEmailAndPassword(RDP_SYNC._auth, email, pass); try{await A.sendEmailVerification(cred.user)}catch(e){} toast("Cuenta creada. Te enviamos un correo de verificación.");
    return true;
  } catch (e) { setState("signedOut"); toast(authErrorText(e)); return false; }
};
RDP_SYNC.signOut = async function () {
  if (!RDP_SYNC._fb) return;
  try { await RDP_SYNC._fb.auth.signOut(RDP_SYNC._auth); } catch (e) {}
};

RDP_SYNC.resetPassword = async function (email) {
  if (!RDP_SYNC._fb) { toast("La nube no está disponible sin conexión"); return; }
  try { await RDP_SYNC._fb.auth.sendPasswordResetEmail(RDP_SYNC._auth, email); } catch (e) {}
  toast("Si ese correo tiene cuenta, te enviamos un enlace para restablecer tu contraseña.");
};
RDP_SYNC.resendVerify = async function () {
  if (!RDP_SYNC.user) { toast("Primero entra con tu cuenta"); return; }
  if (RDP_SYNC.user.emailVerified) { toast("Tu correo ya está verificado ✓"); return; }
  try { await RDP_SYNC._fb.auth.sendEmailVerification(RDP_SYNC.user); toast("Correo de verificación reenviado"); }
  catch (e) { toast("No se pudo reenviar, inténtalo en unos minutos"); }
};
RDP_SYNC.deleteAccount = async function () {
  if (!RDP_SYNC.user || !RDP_SYNC._fb) { toast("Primero entra con tu cuenta"); return false; }
  let F = RDP_SYNC._fb.firestore, uid = RDP_SYNC.user.uid;
  for (let store of ["cars","wishes","meta","fcmTokens","settings"]) {
    try { let snap = await F.getDocs(F.collection(RDP_SYNC._db, "users/" + uid + "/" + store));
      for (let d of snap.docs) await F.deleteDoc(d.ref); } catch (e) {}
  }
  try { await F.deleteDoc(F.doc(RDP_SYNC._db, "users/" + uid)); } catch (e) {}
  try { await RDP_SYNC._fb.auth.deleteUser(RDP_SYNC.user); }
  catch (e) { toast("Por seguridad, cierra sesión, vuelve a entrar y borra la cuenta enseguida."); return false; }
  try { localStorage.clear(); } catch (e) {}
  try { indexedDB.deleteDatabase("rayo-diecast-v1"); } catch (e) {}
  toast("Cuenta y datos borrados");
  setTimeout(() => location.reload(), 800);
  return true;
};

RDP_SYNC.openDialog = function () {
  updateCloudUI();
  let d = $("cloudModal");
  if (d && !d.open) d.showModal();
  else if (!d) toast("La nube no está lista todavía — recarga la app");
};

function wireDialog() {
  let g = $("cloudGoogleBtn"); if (g) g.onclick = () => RDP_SYNC.signInGoogle();
  let e = $("cloudEmailBtn");
  if (e) e.onclick = async () => {
    let em = ($("cloudEmail").value || "").trim(), pw = $("cloudPass").value || "";
    if (!em || !pw) { toast("Escribe tu correo y tu contraseña"); return; }
    if (await RDP_SYNC.signInEmail(em, pw)) { let d = $("cloudModal"); if (d) d.close(); toast("Sesión iniciada — tu garaje ya se guarda en la nube"); }
  };
  let s = $("cloudSignupBtn");
  if (s) s.onclick = async () => {
    let em = ($("cloudEmail").value || "").trim(), pw = $("cloudPass").value || "";
    if (!em || !pw) { toast("Escribe un correo y una contraseña para crear tu cuenta"); return; }
    if (await RDP_SYNC.signUpEmail(em, pw)) { let d = $("cloudModal"); if (d) d.close(); toast("Cuenta creada — tu garaje ya se guarda en la nube"); }
  };
  let rb = $("cloudResetBtn"); if (rb) rb.onclick = () => { let em = ($("cloudEmail").value || "").trim(); if (!em) { toast("Escribe tu correo arriba"); return; } RDP_SYNC.resetPassword(em); };
  let vb = $("cloudVerifyBtn"); if (vb) vb.onclick = () => RDP_SYNC.resendVerify();
  let db2 = $("cloudDeleteBtn"); if (db2) db2.onclick = async () => { if (!confirm("¿Borrar tu cuenta y todos tus datos en la nube y en este teléfono?")) return; if (!confirm("Última confirmación: esto no se puede deshacer. ¿Seguro?")) return; await RDP_SYNC.deleteAccount(); };
  let o = $("cloudSignOutBtn");
  if (o) o.onclick = async () => { await RDP_SYNC.signOut(); toast("Sesión cerrada — tus carros siguen en este teléfono"); };
  let c = $("closeCloud"); if (c) c.onclick = () => { let d = $("cloudModal"); if (d) d.close(); };
  let hb = $("homeBannerClose"); if (hb) hb.onclick = () => { try { localStorage.setItem("rdp_home_banner_dismissed", "1"); } catch (e) {} let b = $("homeBanner"); if (b) b.classList.add("hidden"); };
  let bb = $("backupBannerClose"); if (bb) bb.onclick = () => {
    try { localStorage.setItem("rdp_backup_snooze_until", String(Date.now() + 7 * 24 * 3600 * 1000)); } catch (e) {}
    let b = $("backupBanner"); if (b) b.classList.add("hidden");
  };
}
function maybeShowBanners() {
  let signedIn = !!RDP_SYNC.user;
  try {
    let isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent || "");
    let standalone = window.navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
    let hb = $("homeBanner");
    if (hb && isIOS && !standalone && !signedIn && localStorage.getItem("rdp_home_banner_dismissed") !== "1") hb.classList.remove("hidden");
    let bb = $("backupBanner");
    if (bb && !signedIn) {
      let garageCount = +(localStorage.getItem("rdp_garage_count") || 0);
      let last = localStorage.getItem("rdp_last_backup");
      let snooze = +(localStorage.getItem("rdp_backup_snooze_until") || 0);
      let stale = !last || (Date.now() - new Date(last + "T00:00:00").getTime() > 30 * 24 * 3600 * 1000);
      if (stale && Date.now() > snooze && garageCount > 0) bb.classList.remove("hidden");
    }
  } catch (e) {}
}

/* ===== v3.56 PRECIOS EN VIVO DESDE FIRESTORE (los escribe el cron cada 2 días) =====
   La app lee la colección pública livePrices y el doc meta/priceReview. Si la
   lectura falla (sin sesión, o las reglas aún no permiten leerlos), la app sigue
   con los precios horneados en liveprices.js, sin romperse. Reglas que hacen falta
   en la consola (además de users/{uid}, que ya existe):
     match /livePrices/{id} { allow read: if request.auth != null; }
     match /meta/{id} { allow read: if request.auth != null; } */
async function loadCloudLivePrices() {
  if (!RDP_SYNC._db || !RDP_SYNC._fb) return;
  let F = RDP_SYNC._fb.firestore, changed = false;
  try {
    let snap = await F.getDocs(F.collection(RDP_SYNC._db, "livePrices"));
    let map = {};
    snap.forEach(d => {
      let v = d.data();
      if (v && v.median != null) map[d.id] = {
        median: +v.median, low: v.low != null ? +v.low : (v.min != null ? +v.min : +v.median),
        high: v.high != null ? +v.high : (v.max != null ? +v.max : +v.median), n: v.salesCount || 0,
        prices: (v.sales || []).map(s => +s.price).filter(p => p > 0),
        fetchedAt: v.fetchedAt || null, source: v.source || "Mercari",
        history: (v.history || []).map(h => ({ d: h.d, m: +h.m }))
      };
    });
    window.FIRESTORE_LIVE_PRICES = map; changed = true;
  } catch (e) { /* sin acceso: se usan los precios horneados */ }
  try {
    let mSnap = await F.getDoc(F.doc(RDP_SYNC._db, "meta", "priceReview"));
    if (mSnap.exists()) window.PRICE_REVIEW_META = mSnap.data();
  } catch (e) {}
  try { if (window.renderReviewStatus) window.renderReviewStatus(); } catch (e) {}
  if (changed && window.__rdpReady) { try { await window.refresh(); } catch (e) {} }
}

/* ===== v3.56 AVISOS CON LA APP CERRADA (FCM; los manda el cron de Vercel) =====
   La clave VAPID es pública por diseño (Firebase Console → Project Settings →
   Cloud Messaging → Web Push certificates). Mientras esté vacía, el botón solo
   activa los avisos locales con la app abierta. El token se guarda en
   users/{uid}/fcmTokens/{token}; el cron lo usa para mandar los avisos. */
const FCM_VAPID_KEY = "BGGBsJKxKFp8gpR2qAkzza3XjFsGMsYaNas1hQ5Bpvlnsq_WOCSAxt1MYWB80VsHObdAC9kiheGVj1R4FPu8xfk";
function say(m) { if (window.toast) window.toast(m); }
RDP_SYNC.enablePush = async function () {
  if (!FCM_VAPID_KEY) { say("Falta la clave VAPID de FCM: se activa cuando se configure en la consola"); return false; }
  if (!RDP_SYNC.user) { say("Inicia sesión en la nube para activar los avisos"); return false; }
  if (typeof Notification === "undefined") { say("Este navegador no admite avisos del teléfono"); return false; }
  try {
    let p = await Notification.requestPermission();
    try { localStorage.setItem("rdp_notif_choice", p); } catch (e) {}
    if (p !== "granted") { say("Sin avisos del teléfono; las alertas seguirán en la campana"); return false; }
    let msgMod = await import(FB_BASE + "firebase-messaging.js");
    let messaging = msgMod.getMessaging(RDP_SYNC._app);
    let reg = null; try { reg = await navigator.serviceWorker.getRegistration(); } catch (e) {}
    let token = await msgMod.getToken(messaging, { vapidKey: FCM_VAPID_KEY, serviceWorkerRegistration: reg || undefined });
    let F = RDP_SYNC._fb.firestore;
    await F.setDoc(F.doc(RDP_SYNC._db, uidPath("fcmTokens"), token), { createdAt: Date.now(), platform: navigator.platform || "" });
    say("Avisos con la app cerrada activados: llegan cada 2 días con la revisión");
    return true;
  } catch (e) { console.warn("FCM no se pudo activar:", e); say("No se pudieron activar los avisos con la app cerrada"); return false; }
};

async function initCloud() {
  wireDialog();
  updateCloudUI();
  setTimeout(()=>{if(RDP_SYNC.state==="loading"&&!RDP_SYNC.user)setState("signedOut")},8000);
  let appMod, authMod, fsMod;
  try {
    [appMod, authMod, fsMod] = await Promise.all([
      import(FB_BASE + "firebase-app.js"),
      import(FB_BASE + "firebase-auth.js"),
      import(FB_BASE + "firebase-firestore.js")
    ]);
  } catch (e) {
    console.warn("Firebase CDN no disponible:", e);
    setState("offline");
    return;
  }
  try {
    let app = appMod.initializeApp(FIREBASE_CONFIG);
    let auth = authMod.getAuth(app);
    try { await authMod.setPersistence(auth, authMod.browserLocalPersistence); } catch (e) {}
    let db;
    try {
      db = fsMod.initializeFirestore(app, { localCache: fsMod.persistentLocalCache({ tabManager: fsMod.persistentMultipleTabManager() }) });
    } catch (e) { db = fsMod.getFirestore(app); }
    RDP_SYNC._fb = { auth: authMod, firestore: fsMod };
    RDP_SYNC._auth = auth;
    RDP_SYNC._db = db;
    RDP_SYNC._app = app;
    watchSettingsWrites();
    loadCloudLivePrices();
    authMod.onAuthStateChanged(auth, async user => {
      if (user) {
        RDP_SYNC.user = user;
        setState("syncing");
        await migrateIfNeeded();
        if (RDP_SYNC.user) { startListeners(); loadCloudLivePrices(); setState("synced"); maybeShowBanners(); }
      } else {
        RDP_SYNC.user = null;
        stopListeners();
        setState("signedOut");
        maybeShowBanners();
      }
      updateCloudUI();
    });
  } catch (e) {
    console.warn("Firebase no se pudo iniciar:", e);
    setState("error");
  }
}
initCloud();
