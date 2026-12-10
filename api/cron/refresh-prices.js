/* Rayo Diecast Pro — cron de precios cada 2 días (V3.56).
   Vercel Hobby: cron diario 13:00 UTC (vercel.json) + puerta interna de 2 días.
   Fuente: API.SH Mercari API (GET https://api.api.sh/mercari/v1/search, status=sold).
   1,000 créditos gratis al mes, 1 por búsqueda, 1 búsqueda por auto por revisión.
   NO raspa Mercari directo. La guía NO cambia aquí: solo se actualiza el precio
   en vivo en Firestore; la guía cambia con las revisiones versionadas de la app.
   La respuesta de API.SH NO trae fecha de venta (solo created_at): se guarda
   fetchedAt (fecha de la revisión) y la app muestra "Actualizado hace X".
   Avisos con la app cerrada por FCM (sin Cloud Functions): el cron manda el aviso.
   Claves SOLO en variables de entorno de Vercel: APISH_KEY, FIREBASE_SERVICE_ACCOUNT_JSON,
   FIREBASE_PROJECT_ID, CRON_SECRET. Nunca en el repo ni en el código. */
const fs = require("fs");
const path = require("path");

const INDEX = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "catalog-index.json"), "utf8"));
const BY_ID = new Map(INDEX.map((c) => [c.id, c]));
const FREE_CREDITS_PER_MONTH = 1000;
const REVIEW_GAP_MS = 2 * 24 * 3600 * 1000;
const SOFT_TIME_BUDGET_MS = 240000;

function serviceAccount() {
  let raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "";
  if (!raw) throw new Error("Falta FIREBASE_SERVICE_ACCOUNT_JSON");
  try { return JSON.parse(raw); } catch (e) { return JSON.parse(Buffer.from(raw, "base64").toString("utf8")); }
}
function admin() {
  const a = require("firebase-admin");
  if (!a.apps.length) a.initializeApp({ credential: a.credential.cert(serviceAccount()), projectId: process.env.FIREBASE_PROJECT_ID || serviceAccount().project_id });
  return a;
}
function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
function toyCode(c) { return (c.code || "").trim(); }
function isLot(text) { return /\b(lot|bundle|wholesale|lot of|pack of|set of|\(x\d+\)|x ?5|x ?10|10 ?pack|5 ?pack)\b/i.test(text || ""); }
function cleanSales(car, items) {
  const code = toyCode(car).toLowerCase();
  const nameWords = norm(car.name).split(" ").filter((w) => w.length > 2);
  const out = [];
  for (const it of items || []) {
    if (!it || it.status !== "sold" || !(+it.price > 0)) continue;
    const text = ((it.name || "") + " " + (it.description || "")).toLowerCase();
    const ntext = norm(it.name || "") + " " + norm(it.description || "");
    if (isLot(text)) continue;
    const hasCode = code && ntext.includes(code);
    const hasName = nameWords.every((w) => ntext.includes(w));
    if (!hasCode && !hasName) continue;
    if (car.chase && !/spectraflame|chase/.test(text)) continue;
    out.push({ price: +it.price, url: it.url || "", title: it.name || "", createdAt: it.created_at || null, id: String(it.id || "") });
  }
  return out;
}
function median(nums) { const a = [...nums].sort((x, y) => x - y); const m = Math.floor(a.length / 2); return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
function median2(n) { return Math.round(n * 100) / 100; }

async function apishSearch(car) {
  const q = ["Hot Wheels", car.name, toyCode(car)].filter(Boolean).join(" ");
  const url = "https://api.api.sh/mercari/v1/search?" + new URLSearchParams({
    country: "US", status: "sold", sort: "newest", limit: "30",
    exclude: "lot,bundle,wholesale", q,
  }).toString();
  const res = await fetch(url, { headers: { "x-api-key": process.env.APISH_KEY } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) throw new Error("API.SH " + res.status + ": " + (data.error || "sin detalle"));
  return { items: data.items || [], credits: data.credits_used || 1, fetchedAt: data.fetched_at || new Date().toISOString() };
}

async function readUserPrefs(db, uid) {
  let out = { drop: 5, muted: [], types: { price: true, launch: true, store: true, hunt: true } };
  try {
    const snap = await db.doc("users/" + uid + "/meta/settings").get();
    if (snap.exists) {
      const d = snap.data() || {};
      if (d.rdp_alert_settings) { try { const s = JSON.parse(d.rdp_alert_settings); if (+s.drop > 0) out.drop = +s.drop; if (s.types) out.types = Object.assign(out.types, s.types); } catch (e) {} }
      if (d.rdp_muted_alerts) { try { out.muted = JSON.parse(d.rdp_muted_alerts) || []; } catch (e) {} }
    }
  } catch (e) {}
  return out;
}
async function loadSentKeys(db, uid) {
  try { const s = await db.doc("users/" + uid + "/meta/alertsSent").get(); return new Set((s.exists && s.data().keys) || []); }
  catch (e) { return new Set(); }
}
async function saveSentKeys(db, uid, keys) {
  try { await db.doc("users/" + uid + "/meta/alertsSent").set({ keys: [...keys].slice(-200), updatedAt: new Date().toISOString() }); } catch (e) {}
}

module.exports = async (req, res) => {
  const started = Date.now();
  try {
    if (req.method !== "GET") return res.status(405).json({ error: "Solo GET (cron)" });
    const secret = process.env.CRON_SECRET;
    if (!secret) return res.status(500).json({ error: "Falta CRON_SECRET en variables de entorno" });
    if (req.headers.authorization !== "Bearer " + secret) return res.status(401).json({ error: "No autorizado" });
    if (!process.env.APISH_KEY) return res.status(500).json({ error: "Falta APISH_KEY en variables de entorno" });

    const a = admin();
    const db = a.firestore();
    const messaging = a.messaging();
    const today = new Date().toISOString().slice(0, 10);
    const month = today.slice(0, 7);

    // Puerta de 2 días
    const metaRef = db.doc("meta/priceReview");
    const metaSnap = await metaRef.get();
    const meta = metaSnap.exists ? metaSnap.data() : {};
    const lastRun = meta.lastRunAt ? new Date(meta.lastRunAt).getTime() : 0;
    const nextRun = lastRun ? lastRun + REVIEW_GAP_MS : 0;
    if (lastRun && Date.now() < nextRun) {
      return res.status(200).json({ skipped: true, reason: "No han pasado 2 días", lastRunAt: meta.lastRunAt, nextRunAt: new Date(nextRun).toISOString() });
    }
    let creditsUsed = (meta.creditsMonth === month) ? (+meta.creditsUsed || 0) : 0;
    const creditsLeft = () => FREE_CREDITS_PER_MONTH - creditsUsed;

    const users = await a.auth().listUsers(1000);
    let reviewed = 0, updated = 0, alertsQueued = 0, quotaNote = ""; const audit = [];
    const perUserAlerts = [];

    for (const user of users.users || []) {
      if (Date.now() - started > SOFT_TIME_BUDGET_MS) { quotaNote = "Revisión parcial: se acabó el tiempo (240 s)."; break; }
      const uid = user.uid;
      const [carsSnap, wishesSnap] = await Promise.all([
        db.collection("users/" + uid + "/cars").get(),
        db.collection("users/" + uid + "/wishes").get(),
      ]);
      // Lista automática: deseos con meta primero, luego garaje (sin duplicar).
      const seenIds = new Set(); const list = [];
      wishesSnap.forEach((d) => { const w = d.data() || {}; let id = w.catalogId; if (!id) return; const c = BY_ID.get(id); if (!c) return; if (c.singleId) id = c.singleId; if (seenIds.has(id)) return; seenIds.add(id); list.push({ id, wish: w, target: w.target != null ? +w.target : null }); });
      carsSnap.forEach((d) => { const c0 = d.data() || {}; let id = c0.catalogId; if (!id) return; const c = BY_ID.get(id); if (!c) return; if (c.singleId) id = c.singleId; if (seenIds.has(id)) return; seenIds.add(id); list.push({ id, wish: null, target: null }); });
      if (!list.length) continue;

      const prefs = await readUserPrefs(db, uid);
      const sentKeys = await loadSentKeys(db, uid);
      const prevDocs = {};
      for (const item of list) {
        const s = await db.doc("livePrices/" + item.id).get().catch(() => null);
        if (s && s.exists) prevDocs[item.id] = s.data();
      }
      const userAlerts = [];
      const pushAlert = (key, title, body, carId, type) => {
        if (sentKeys.has(key)) return;
        sentKeys.add(key); userAlerts.push({ title, body, carId, type });
      };

      for (const item of list) {
        if (creditsLeft() <= 0) { quotaNote = "Cupo gratis de API.SH agotado (1,000/mes). Primero se revisaron los deseos con meta y luego el garaje."; break; }
        if (Date.now() - started > SOFT_TIME_BUDGET_MS) { quotaNote = "Revisión parcial: se acabó el tiempo (240 s)."; break; }
        const car = BY_ID.get(item.id); if (!car) continue;
        reviewed++;
        let result;
        try { result = await apishSearch(car); } catch (e) { console.warn("API.SH falló para " + item.id + ":", e.message); continue; }
        creditsUsed += result.credits || 1;
        const sales = cleanSales(car, result.items); audit.push({ id: item.id, found: (result.items || []).length, clean: sales.length });
        const prev = prevDocs[item.id] || null;
        if (sales.length < 2) continue; // Regla de la app: la guía (y el en vivo) solo cambian con 2+ ventas limpias
        const prices = sales.map((s) => s.price);
        const med = median2(median(prices));
        const docData = {
          median: med, min: Math.min(...prices), max: Math.max(...prices),
          salesCount: sales.length,
          sales: sales.slice(0, 10).map((s) => ({ price: s.price, url: s.url, title: s.title, createdAt: s.createdAt })),
          fetchedAt: result.fetchedAt, source: "Mercari",
          history: [...((prev && prev.history) || []).filter((h) => h.d !== today), { d: today, m: med }].slice(-120),
        };
        await db.doc("livePrices/" + item.id).set(docData);
        await db.doc("livePrices/" + item.id + "/priceHistory/" + today).set({ median: med, salesCount: sales.length, fetchedAt: result.fetchedAt });
        updated++;

        if (!prefs.types.price) continue;
        const muted = prefs.muted.includes(item.id);
        if (muted) continue;
        // En tu precio (deseo con meta)
        if (item.target != null && item.target > 0 && med <= item.target) {
          pushAlert("price:" + item.id + ":" + med, "🔔 " + car.name + " en tu precio",
            "En vivo $" + med.toFixed(2) + " · tu meta $" + (+item.target).toFixed(2) + " · " + sales.length + " ventas · Mercari", item.id, "price");
        }
        // Bajada >= % configurado
        if (prev && prev.median > 0 && med < prev.median) {
          const drop = (prev.median - med) / prev.median * 100;
          if (drop >= prefs.drop) {
            pushAlert("drop:" + item.id + ":" + med, "📉 " + car.name + " bajó " + Math.round(drop) + "%",
              "De $" + (+prev.median).toFixed(2) + " a $" + med.toFixed(2) + " · mediana de " + sales.length + " ventas · Mercari", item.id, "price");
          }
        }
        // Nueva venta por debajo de la meta
        if (item.target != null && item.target > 0) {
          const prevUrls = new Set(((prev && prev.sales) || []).map((s) => s.url).filter(Boolean));
          const fresh = sales.find((s) => s.price <= item.target && s.url && !prevUrls.has(s.url));
          if (fresh) {
            pushAlert("newsale:" + item.id + ":" + fresh.price, "🆕 Nueva venta: " + car.name + " a $" + (+fresh.price).toFixed(2),
              "Una venta reciente de $" + (+fresh.price).toFixed(2) + " está por debajo de tu meta $" + (+item.target).toFixed(2) + " · mediana en vivo $" + med.toFixed(2) + " (" + sales.length + " ventas) · Mercari", item.id, "price");
          }
        }
      }
      await saveSentKeys(db, uid, sentKeys);

      // Mandar los avisos por FCM a los tokens de este usuario
      if (userAlerts.length) {
        const tokSnap = await db.collection("users/" + uid + "/fcmTokens").get().catch(() => null);
        const tokens = [];
        if (tokSnap) tokSnap.forEach((d) => tokens.push(d.id));
        if (tokens.length) {
          // Un aviso por cambio (pocos por revisión); cada uno va a todos los tokens del usuario.
          for (const al of userAlerts) {
            const r = await messaging.sendEachForMulticast({
              tokens,
              notification: { title: al.title, body: al.body },
              data: { carId: al.carId, type: al.type },
            }).catch((e) => { console.warn("FCM falló:", e.message); return null; });
            if (r) {
              alertsQueued += r.successCount > 0 ? 1 : 0;
              const bad = [];
              (r.responses || []).forEach((x, i) => { if (!x.success && /registration-token-not-registered|invalid-argument/i.test(String((x.error && x.error.code) || ""))) bad.push(tokens[i]); });
              for (const t of bad) { try { await db.doc("users/" + uid + "/fcmTokens/" + t).delete(); } catch (e) {} }
            }
          }
        }
        perUserAlerts.push({ uid, alerts: userAlerts.length });
      }
      if (quotaNote) break;
    }

    const nextRunAt = new Date(Date.now() + REVIEW_GAP_MS).toISOString();
    await metaRef.set({
      lastRunAt: new Date().toISOString(), nextRunAt, reviewed, updated, audit,
      creditsUsed, creditsMonth: month,
      quotaNote: quotaNote || ("Cupo gratis de API.SH: " + creditsLeft() + " de 1,000 créditos este mes."),
    }, { merge: true });

    return res.status(200).json({ ok: true, reviewed, updated, alertsQueued, creditsUsed, creditsLeft: creditsLeft(), nextRunAt, quotaNote, perUserAlerts });
  } catch (e) {
    console.error("refresh-prices falló:", e);
    return res.status(500).json({ error: String((e && e.message) || e) });
  }
};
