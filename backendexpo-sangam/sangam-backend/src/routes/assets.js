const express = require("express");
const router = express.Router();
const db = require("../database/db");

// GET all assets
router.get("/", (req, res) => {
  try {
    const rawAssets = db.getAssets().sort((a, b) => b.created_at - a.created_at);
    res.json(rawAssets);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single asset with full history
router.get("/:id", (req, res) => {
  try {
    const asset = db.getAssetById(req.params.id);
    if (!asset) return res.status(404).json({ error: "Asset not found" });

    const events = db.getEventsByAsset(req.params.id).sort(
      (a, b) => a.timestamp - b.timestamp
    );

    res.json({
      ...asset,
      events,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// REGISTER ASSET
router.post("/register", (req, res) => {
  try {
    const { id, type, batch, origin } = req.body;
    if (!id || !type)
      return res.status(400).json({ success: false, error: "Missing fields" });

    const assets = db.getAssets();
    const exists = assets.find((a) => a.id.toLowerCase() === id.toLowerCase());
    if (exists) return res.status(400).json({ success: false, error: "Asset already exists" });

    const asset = {
      id,
      type,
      batch: batch || null,
      origin: origin || null,
      created_at: Date.now(),
      status: "clean",
      risk_score: 0,
      current_location: null,
      last_event_type: null,
    };

    assets.push(asset);
    db.saveAssets(assets);

    res.json({ success: true, asset });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;




