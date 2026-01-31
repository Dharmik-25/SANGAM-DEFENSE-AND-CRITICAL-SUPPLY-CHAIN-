const express = require("express");
const router = express.Router();
const db = require("../database/db");
const crypto = require("crypto");

// Canonical event types
const EVENT_TYPES = {
  REGISTERED: "REGISTERED",
  DISPATCHED: "DISPATCHED",
  ARRIVED: "ARRIVED",
  INSPECTED: "INSPECTED",
  TAMPERED: "TAMPERED",
  DELAYED: "DELAYED",
};

// Severity map
const severityMap = {
  REGISTERED: "INFO",
  DISPATCHED: "INFO",
  ARRIVED: "INFO",
  INSPECTED: "MEDIUM",
  DELAYED: "MEDIUM",
  TAMPERED: "HIGH",
};

// Ledger-grade hash
function hashEvent(event, prevHash = "GENESIS") {
  const payload = `${event.asset_id}|${event.sequence}|${event.event_type}|${event.location}|${event.operator}|${event.device_id}|${event.timestamp}|${prevHash}`;
  return crypto.createHash("sha256").update(payload).digest("hex");
}

/**
 * GET all events
 * Ordered by asset + sequence ONLY
 */
router.get("/", (req, res) => {
  try {
    const events = db.getEvents().sort((a, b) => {
      if (a.asset_id === b.asset_id) return a.sequence - b.sequence;
      return a.asset_id.localeCompare(b.asset_id);
    });

    res.json(
      events.map((e) => ({
        ...e,
        severity: severityMap[e.event_type] || "INFO",
      }))
    );
  } catch (err) {
    res.status(500).json([]);
  }
});

/**
 * GET events for asset (forensic)
 */
router.get("/asset/:id", (req, res) => {
  try {
    const events = db
      .getEventsByAsset(req.params.id)
      .sort((a, b) => a.sequence - b.sequence);

    let lastHash = "GENESIS";

    const chained = events.map((e) => {
      const expected = hashEvent(e, lastHash);
      const chain_valid = e.hash === expected;
      lastHash = e.hash;

      return { ...e, chain_valid };
    });

    res.json({ clean: chained, raw: events });
  } catch {
    res.json({ clean: [], raw: [] });
  }
});

/**
 * POST new event
 */
router.post("/add", (req, res) => {
  try {
    const { asset_id, event_type, location, operator, device_id } = req.body;
    if (!asset_id || !event_type) {
      return res.status(400).json({ success: false });
    }

    // Asset FSM
    let status = "clean";
    let risk_score = 0;

    if (event_type === EVENT_TYPES.TAMPERED) {
      status = "compromised";
      risk_score = 90;
    } else if (event_type === EVENT_TYPES.INSPECTED) {
      status = "warning";
      risk_score = 20;
    }

    // Ledger continuity
    const assetEvents = db
      .getEventsByAsset(asset_id)
      .sort((a, b) => b.sequence - a.sequence);

    const lastEvent = assetEvents[0] || null;

    const sequence = lastEvent ? lastEvent.sequence + 1 : 1;
    const previousHash = lastEvent ? lastEvent.hash : "GENESIS";
    const timestamp = Date.now();

    const hash = hashEvent(
      {
        asset_id,
        sequence,
        event_type,
        location,
        operator,
        device_id,
        timestamp,
      },
      previousHash
    );

    // Update asset
    const assets = db.getAssets();
    const idx = assets.findIndex((a) => a.id === asset_id);
    if (idx >= 0) {
      assets[idx].status = status;
      assets[idx].risk_score = risk_score;
      assets[idx].last_event_type = event_type;
      assets[idx].last_seen = timestamp;
      db.saveAssets(assets);
    }

    // Save event
    db.insertEvent(
      asset_id,
      event_type,
      hash,
      timestamp,
      device_id || "N/A",
      previousHash,
      location || "Unknown",
      operator || "SYSTEM",
      "",
      sequence
    );

    // ALERT LIFECYCLE
    let alert = null;
    const alerts = db.getAlerts();

    // CREATE alert
    if (event_type === EVENT_TYPES.TAMPERED) {
      alert = {
        id: crypto.randomUUID(),
        asset: asset_id,
        assetId: asset_id,
        severity: "critical",
        title: "Asset Tampered",
        description: "Tampering detected on monitored asset",
        location: location || "Unknown",
        timestamp,
        state: "open",
      };
      alerts.push(alert);
      db.saveAlerts(alerts);
    }

    // AUTO-RESOLVE
    if (event_type === EVENT_TYPES.INSPECTED) {
      let changed = false;
      alerts.forEach((a) => {
        if (a.assetId === asset_id && a.state === "open") {
          a.state = "resolved";
          a.resolved_at = timestamp;
          changed = true;
        }
      });
      if (changed) db.saveAlerts(alerts);
    }

    res.json({ success: true, alert });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

/**
 * Alerts
 */
router.get("/alerts", (req, res) => {
  res.json(db.getAlerts().sort((a, b) => b.timestamp - a.timestamp));
});

router.post("/alerts/:id/ack", (req, res) => {
  const alerts = db.getAlerts();
  const idx = alerts.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false });

  alerts[idx].state = "acknowledged";
  alerts[idx].acknowledged_at = Date.now();
  db.saveAlerts(alerts);

  res.json({ success: true });
});
 
 /**
 * DELETE duplicate events (admin utility)
 * Keeps only one event per unique hash
 */
router.post("/deduplicate", (req, res) => {
  try {
    const events = db.getEvents();
    const seen = new Map();
    const deduped = [];

    for (const event of events) {
      // Create a unique key based on asset_id, event_type, timestamp, and hash
      const key = `${event.asset_id}|${event.hash}`;
      
      if (!seen.has(key)) {
        seen.set(key, true);
        deduped.push(event);
      }
    }

    const removed = events.length - deduped.length;
    
    // Save deduplicated events
    db.saveEvents ? db.saveEvents(deduped) : 
      require('fs').writeFileSync(
        require('path').join(__dirname, '../../data/events.json'),
        JSON.stringify(deduped, null, 2)
      );

    res.json({ 
      success: true, 
      removed, 
      remaining: deduped.length 
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;

