import { getAllAssets, getUnsyncedEvents, markEventsSynced } from "./database";

const BACKEND_URL = "http://192.168.185.56:3000";

export const testBackendConnection = async () => {
  try {
    const res = await fetch(`${BACKEND_URL}/health`, { timeout: 2000 });
    const data = await res.json();
    return data?.status === "ok";
  } catch {
    return false;
  }
};

export const syncToBackend = async () => {
  const online = await testBackendConnection();
  if (!online) {
    return { success: false, error: "Offline" };
  }

  const assets = getAllAssets();
  const events = getUnsyncedEvents();

  let assetsSynced = 0;
  let eventsSynced = 0;

  try {
    for (const asset of assets) {
      await fetch(`${BACKEND_URL}/api/assets/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: asset.id,
          type: asset.type,
          batch: asset.batch,
          origin: asset.origin,
        }),
      });
      assetsSynced++;
    }

    const syncedEventIds = [];

    for (const e of events) {
      await fetch(`${BACKEND_URL}/api/events/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(e),
      });
      syncedEventIds.push(e.id);
      eventsSynced++;
    }

    if (syncedEventIds.length > 0) {
      markEventsSynced(syncedEventIds);
    }

    return { success: true, assetsSynced, eventsSynced };
  } catch (err) {
    return { success: false, error: err.message };
  }
};


