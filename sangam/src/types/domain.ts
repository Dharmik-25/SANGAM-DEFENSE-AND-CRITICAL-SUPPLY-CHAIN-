/* ===================== ASSETS ===================== */

export type AssetStatus = "active" | "pending" | "alert";

export interface AssetLocation {
  lat: number;
  lng: number;
}

export interface Asset {
  id: string;
  name: string;
  type: string;
  batch?: string;
  origin?: string;
  status: AssetStatus;
  riskScore: number;
  lastEventType?: string;
  lastSeen?: number;
  currentLocation?: string;
  location?: AssetLocation;
}

/* ===================== EVENTS ===================== */

export type EventType = 
  | "REGISTERED"
  | "DISPATCHED"
  | "DISPATCH"
  | "ARRIVED"
  | "INSPECTED"
  | "TAMPERED"
  | "TAMPER"
  | "DELAYED"
  | "TRANSIT"
  | "CHECKPOINT";

export type EventSeverity = "INFO" | "MEDIUM" | "HIGH";

export interface AssetEvent {
  id: string;
  asset_id: string;
  event_type: EventType;
  severity: EventSeverity;
  timestamp: number;
  hash: string;
  previous_hash?: string;
  location?: string;
  operator?: string;
  device_id?: string;
  sequence?: number;
  synced?: number;
  chain_valid?: boolean;
}

/* ===================== ALERTS ===================== */

export type AlertStatus = "open" | "acknowledged" | "resolved";
export type AlertSeverity = "critical" | "warning" | "info";

export interface Alert {
  id: string;
  assetId: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  location?: string;
  timestamp: number;
  status: AlertStatus;
  acknowledged: boolean;
  acknowledged_at?: number;
  resolved_at?: number;
}

/* ===================== NOTIFICATIONS ===================== */

export interface Notification {
  id: string;
  kind: "alert" | "event" | "system";
  severity?: AlertSeverity;
  title: string;
  assetId?: string;
  message: string;
  route: string;
  unread: boolean;
  timestamp: number;
}



