import * as SQLite from "expo-sqlite";

// Open database
const db = SQLite.openDatabaseSync("sangam.db");

// Initialize database tables
export const initDB = () => {
  try {
    // Create assets table
    db.execSync(`
      CREATE TABLE IF NOT EXISTS assets (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        batch TEXT NOT NULL,
        origin TEXT,
        created_at INTEGER NOT NULL
      );
    `);

    // Create events table (append-only for tamper-proofing)
    db.execSync(`
      CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        asset_id TEXT NOT NULL,
        event_type TEXT NOT NULL,
        signature TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        device_id TEXT,
        previous_hash TEXT,
        location TEXT,
        operator TEXT,
        synced INTEGER DEFAULT 0,
        FOREIGN KEY(asset_id) REFERENCES assets(id)
      );
    `);

    console.log("✅ Database initialized successfully");
    return true;
  } catch (error) {
    console.error("❌ Database initialization error:", error);
    return false;
  }
};

// Save asset to database
export const saveAsset = (id, type, batch, origin = "Depot A") => {
  try {
    const statement = db.prepareSync(
      "INSERT INTO assets (id, type, batch, origin, created_at) VALUES (?, ?, ?, ?, ?)",
    );

    const result = statement.executeSync(id, type, batch, origin, Date.now());
    console.log("✅ Asset saved:", id);
    return result.lastInsertRowId;
  } catch (error) {
    console.error("❌ Error saving asset:", error);
    throw error;
  }
};

// Get all assets
export const getAllAssets = () => {
  try {
    const result = db.getAllSync(
      "SELECT * FROM assets ORDER BY created_at DESC",
    );
    return result;
  } catch (error) {
    console.error("❌ Error fetching assets:", error);
    return [];
  }
};

// Get asset by ID
export const getAssetById = (assetId) => {
  try {
    const result = db.getFirstSync("SELECT * FROM assets WHERE id = ?", [
      assetId,
    ]);
    return result;
  } catch (error) {
    console.error("❌ Error fetching asset:", error);
    return null;
  }
};

// Save event to database
export const saveEvent = (
  assetId,
  eventType,
  signature,
  previousHash = "0000",
  location = "",
  operator = "",
) => {
  try {
    const statement = db.prepareSync(`
      INSERT INTO events 
      (asset_id, event_type, signature, timestamp, device_id, previous_hash, location, operator, synced)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
    `);

    const deviceId =
      "DEVICE-" + Math.random().toString(36).slice(2).toUpperCase();

    const result = statement.executeSync(
      assetId,
      eventType,
      signature,
      Date.now(),
      deviceId,
      previousHash,
      location,
      operator,
    );

    console.log("✅ Event saved:", eventType);
    return result.lastInsertRowId;
  } catch (error) {
    console.error("❌ Error saving event:", error);
    throw error;
  }
};

// Get events for an asset
export const getAssetEvents = (assetId) => {
  try {
    const result = db.getAllSync(
      "SELECT * FROM events WHERE asset_id = ? ORDER BY timestamp ASC",
      [assetId],
    );
    return result;
  } catch (error) {
    console.error("❌ Error fetching events:", error);
    return [];
  }
};

// Get all unsynced events
export const getUnsyncedEvents = () => {
  try {
    const result = db.getAllSync("SELECT * FROM events WHERE synced = 0");
    return result;
  } catch (error) {
    console.error("❌ Error fetching unsynced events:", error);
    return [];
  }
};

// Mark events as synced
export const markEventsSynced = (eventIds) => {
  try {
    const placeholders = eventIds.map(() => "?").join(",");
    db.runSync(
      `UPDATE events SET synced = 1 WHERE id IN (${placeholders})`,
      eventIds,
    );
    console.log("✅ Events marked as synced");
  } catch (error) {
    console.error("❌ Error marking events as synced:", error);
  }
};

// Get database stats
export const getDBStats = () => {
  try {
    const assetCount = db.getFirstSync("SELECT COUNT(*) as count FROM assets");
    const eventCount = db.getFirstSync("SELECT COUNT(*) as count FROM events");
    const unsyncedCount = db.getFirstSync(
      "SELECT COUNT(*) as count FROM events WHERE synced = 0",
    );

    return {
      totalAssets: assetCount.count,
      totalEvents: eventCount.count,
      pendingSync: unsyncedCount.count,
    };
  } catch (error) {
    console.error("❌ Error getting DB stats:", error);
    return { totalAssets: 0, totalEvents: 0, pendingSync: 0 };
  }
};
