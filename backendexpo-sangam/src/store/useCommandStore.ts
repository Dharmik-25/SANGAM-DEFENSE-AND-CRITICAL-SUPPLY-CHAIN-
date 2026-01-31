import { create } from "zustand";
import { Asset, Alert, Notification, AssetEvent, AssetStatus } from "@/types/domain";
import { API_BASE } from "@/config/api";
import { geocodeLocation } from "@/lib/geocode";

interface CommandState {
  assets: Asset[];
  alerts: Alert[];
  events: AssetEvent[];
  notifications: Notification[];
  isLoading: boolean;
  lastSync: number | null;

  loadFromBackend: () => Promise<void>;
  markAlertAcknowledged: (id: string) => Promise<void>;
  getAssetById: (id: string) => Asset | undefined;
  getEventsForAsset: (assetId: string) => AssetEvent[];
}

function mapBackendStatus(status: string, riskScore: number): AssetStatus {
  if (status === "compromised" || riskScore >= 50) return "alert";
  if (status === "warning" || riskScore >= 20) return "pending";
  return "active";
}

// Deduplicate events by creating a unique key
function deduplicateEvents(events: any[]): any[] {
  const seen = new Map<string, any>();
  
  for (const event of events) {
    // Create unique key from asset_id + sequence + event_type + timestamp
    // If hash exists and is unique, use that as primary key
    const key = event.hash || `${event.asset_id}|${event.sequence}|${event.event_type}|${event.timestamp}`;
    
    if (!seen.has(key)) {
      seen.set(key, event);
    }
  }
  
  return Array.from(seen.values());
}

// Get the best location from events for an asset
function getAssetLocationFromEvents(assetId: string, events: any[]): string | null {
  const assetEvents = events
    .filter((e) => e.asset_id === assetId && e.location)
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)); // Most recent first

  // Find the most recent event with a meaningful location
  for (const event of assetEvents) {
    const loc = event.location?.toLowerCase() || "";
    // Skip generic/unknown locations
    if (
      loc &&
      !loc.includes("unknown") &&
      !loc.includes("n/a") &&
      loc.length > 2
    ) {
      return event.location;
    }
  }

  // If no good location found, return the first event's location (usually registration location)
  const firstEvent = events
    .filter((e) => e.asset_id === assetId)
    .sort((a, b) => (a.sequence || 0) - (b.sequence || 0))[0];

  return firstEvent?.location || null;
}

export const useCommandStore = create<CommandState>((set, get) => ({
  assets: [],
  alerts: [],
  events: [],
  notifications: [],
  isLoading: false,
  lastSync: null,

  loadFromBackend: async () => {
    set({ isLoading: true });

    try {
      const [assetsRes, eventsRes, alertsRes] = await Promise.all([
        fetch(`${API_BASE}/api/assets`),
        fetch(`${API_BASE}/api/events`),
        fetch(`${API_BASE}/api/events/alerts`),
      ]);

      const rawAssets: any[] = await assetsRes.json();
      const rawEvents: any[] = await eventsRes.json();
      const backendAlerts: any[] = await alertsRes.json();

      // Deduplicate events first
      const dedupedEvents = deduplicateEvents(rawEvents);

      // Normalize events
      const normalizedEvents: AssetEvent[] = dedupedEvents.map((e: any) => ({
        id: e.id,
        asset_id: e.asset_id,
        event_type: e.event_type,
        severity: e.severity || "INFO",
        timestamp: e.timestamp,
        hash: e.hash,
        previous_hash: e.previous_hash,
        location: e.location,
        operator: e.operator,
        device_id: e.device_id,
        sequence: e.sequence,
        synced: e.synced,
        chain_valid: e.chain_valid,
      }));

      // Normalize assets with locations from events
      const normalizedAssets: Asset[] = rawAssets.map((a: any, index: number) => {
        const id = String(a.asset_id ?? a.id);
        const riskScore = a.risk_score ?? 0;
        const backendStatus = a.status || "clean";

        // Get location: priority is current_location > origin > latest event location
        const eventLocation = getAssetLocationFromEvents(id, dedupedEvents);
        const locationString = a.current_location || a.origin || eventLocation;
        
        const geocoded = geocodeLocation(locationString, index);

        return {
          id,
          name: a.type || "Unnamed Asset",
          type: a.type || "UNKNOWN",
          batch: a.batch,
          origin: a.origin || eventLocation, // Use event location as origin if missing
          status: mapBackendStatus(backendStatus, riskScore),
          riskScore,
          lastEventType: a.last_event_type,
          lastSeen: a.last_seen || a.created_at,
          currentLocation: locationString || "Unknown Location",
          location: geocoded,
        };
      });

      // Normalize alerts
      const alerts: Alert[] = backendAlerts.map((a: any) => ({
        id: a.id,
        severity: a.severity || "warning",
        title: a.title || "Alert",
        description: a.description || "",
        location: a.location,
        assetId: a.assetId || a.asset,
        timestamp: a.timestamp,
        status: a.status || a.state || "open",
        acknowledged: (a.status || a.state) !== "open",
        acknowledged_at: a.acknowledged_at,
        resolved_at: a.resolved_at,
      }));

      // Build notifications from open alerts
      const notifications: Notification[] = alerts
        .filter((a) => a.status === "open")
        .slice(0, 10)
        .map((a) => ({
          id: a.id,
          kind: "alert" as const,
          severity: a.severity,
          title: a.title,
          assetId: a.assetId,
          message: a.description,
          route: "/dashboard/alerts",
          unread: true,
          timestamp: a.timestamp,
        }));

      set({
        assets: normalizedAssets,
        events: normalizedEvents,
        alerts,
        notifications,
        isLoading: false,
        lastSync: Date.now(),
      });
      
      console.log(`Loaded: ${normalizedAssets.length} assets, ${normalizedEvents.length} events (deduped from ${rawEvents.length})`);
    } catch (err) {
      console.error("Failed to load backend data:", err);
      set({ isLoading: false });
    }
  },

  markAlertAcknowledged: async (id: string) => {
    try {
      await fetch(`${API_BASE}/api/events/alerts/${id}/ack`, { method: "POST" });

      set((state) => {
        const updatedAlerts = state.alerts.map((a) =>
          a.id === id
            ? { ...a, status: "acknowledged" as const, acknowledged: true, acknowledged_at: Date.now() }
            : a
        );

        const notifications: Notification[] = updatedAlerts
          .filter((a) => a.status === "open")
          .slice(0, 10)
          .map((a) => ({
            id: a.id,
            kind: "alert" as const,
            severity: a.severity,
            title: a.title,
            assetId: a.assetId,
            message: a.description,
            route: "/dashboard/alerts",
            unread: true,
            timestamp: a.timestamp,
          }));

        return { alerts: updatedAlerts, notifications };
      });
    } catch (err) {
      console.error("Failed to acknowledge alert:", err);
    }
  },

  getAssetById: (id: string) => {
    return get().assets.find((a) => a.id === id);
  },

  getEventsForAsset: (assetId: string) => {
    return get()
      .events.filter((e) => e.asset_id === assetId)
      .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));
  },
}));
















