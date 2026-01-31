const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

/* ======================================================
File paths
====================================================== */
const dbPath = path.join(__dirname, "../../data");
const assetsFile = path.join(dbPath, "assets.json");
const eventsFile = path.join(dbPath, "events.json");
const alertsFile = path.join(dbPath, "alerts.json");

/* ======================================================
Bootstrap
====================================================== */
if (!fs.existsSync(dbPath)) fs.mkdirSync(dbPath, { recursive: true });
if (!fs.existsSync(assetsFile)) fs.writeFileSync(assetsFile, "[]");
if (!fs.existsSync(eventsFile)) fs.writeFileSync(eventsFile, "[]");
if (!fs.existsSync(alertsFile)) fs.writeFileSync(alertsFile, "[]");

/* ======================================================
Helpers
====================================================== */
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const write = (file, data) =>
  fs.writeFileSync(file, JSON.stringify(data, null, 2));

/* ======================================================
Database API (SINGLE SOURCE OF TRUTH)
====================================================== */
const db = {
/* ---------------- ASSETS ---------------- */

  getAssets: () => read(assetsFile),

  saveAssets: (assets) => write(assetsFile, assets),

/* ---------------- EVENTS ---------------- */

  getEvents: () => read(eventsFile),

  getEventsByAsset: (assetId) =>
    read(eventsFile).filter((e) => e.asset_id === assetId),

  insertEvent: (
    asset_id,
    event_type,
    hash,
    timestamp,
    device_id,
    previous_hash,
    location,
    operator,
    notes,
    sequence
  ) => {
    const events = read(eventsFile);

    const newEvent = {
      id: crypto.randomUUID(),
      asset_id,
      event_type,
      hash,
      timestamp,
      device_id,
      previous_hash,
      location,
      operator,
      notes: notes || "",
      sequence,
      synced: 1, // ✅ backend events are ALWAYS synced
    };

    events.push(newEvent);
    write(eventsFile, events);
    return newEvent.id;
  },

/* ---------------- ALERTS ---------------- */

  getAlerts: () => read(alertsFile),

  saveAlerts: (alerts) => write(alertsFile, alerts),
};

module.exports = db;







