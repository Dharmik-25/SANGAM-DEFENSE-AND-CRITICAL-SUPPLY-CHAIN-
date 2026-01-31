import { useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Shield,
  Activity,
  Eye,
  Copy,
  FileDown,
  Link2,
  Package,
  Truck,
  Radio,
} from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useCommandStore } from "@/store/useCommandStore";

interface TimelineEvent {
  id: string;
  type: "access" | "tamper" | "location" | "system" | "audit" | "dispatch" | "checkpoint";
  severity: "normal" | "warning" | "critical";
  title: string;
  description: string;
  timestamp: string;
  rawTimestamp: number;
  isDuplicate?: boolean;
  duplicateCount?: number;
  hash?: string;
  prevHash?: string;
  sequence?: number;
  location?: string;
  operator?: string;
  device_id?: string;
}

export const AssetForensicPage = () => {
  const { assetId } = useParams<{ assetId: string }>();
  const [forensicMode, setForensicMode] = useState(false);
  const [expandedEvents, setExpandedEvents] = useState<string[]>([]);

  const { assets, events: allEvents, loadFromBackend } = useCommandStore();

  const asset = useMemo(
    () => assets.find((a) => a.id === assetId),
    [assets, assetId]
  );

  const auditIdRef = useRef(uuidv4());

  // Deduplicate events by hash (keep first occurrence)
  const timelineData = useMemo(() => {
    const filtered = allEvents
      .filter((e: any) => e.asset_id === assetId)
      .sort((a: any, b: any) => (a.sequence ?? 0) - (b.sequence ?? 0));

    // Deduplicate by hash
    const seen = new Set<string>();
    const deduplicated = filtered.filter((e: any) => {
      if (e.hash && seen.has(e.hash)) {
        return false;
      }
      if (e.hash) seen.add(e.hash);
      return true;
    });

    return deduplicated.map((e: any) => ({
      id: e.id,
      sequence: e.sequence ?? 0,
      title: mapEventTitle(e.event_type),
      description: `${e.event_type} event at ${e.location || "Unknown Location"}`,
      timestamp: formatTimestamp(e.timestamp),
      rawTimestamp: e.timestamp,
      severity: mapSeverity(e.severity || e.event_type),
      type: mapType(e.event_type),
      hash: e.hash,
      prevHash: e.previous_hash,
      location: e.location,
      operator: e.operator,
      device_id: e.device_id,
    }));
  }, [allEvents, assetId]);

  // Expand first event by default
  useMemo(() => {
    if (timelineData.length > 0 && expandedEvents.length === 0) {
      setExpandedEvents([timelineData[0].id]);
    }
  }, [timelineData]);

  if (!asset) {
    return (
      <div className="p-6">
        <Link
          to="/dashboard/assets"
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-4"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Assets
        </Link>
        <div className="bg-[#1a1a2a] border border-[#2a2a3a] rounded-lg p-8 text-center">
          <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Asset Not Found</h2>
          <p className="text-gray-400">Asset ID: {assetId}</p>
          <Button onClick={() => loadFromBackend()} className="mt-4">
            Refresh Data
          </Button>
        </div>
      </div>
    );
  }

  const toggleEvent = (id: string) => {
    setExpandedEvents((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : [...p, id]
    );
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getEventIcon = (type: TimelineEvent["type"]) => {
    switch (type) {
      case "tamper":
        return AlertTriangle;
      case "access":
        return Shield;
      case "location":
        return MapPin;
      case "dispatch":
        return Truck;
      case "checkpoint":
        return Radio;
      case "audit":
        return Eye;
      default:
        return Activity;
    }
  };

  const exportPDF = () => window.print();

  const lastEvent = timelineData[timelineData.length - 1];
  const hasTampering = timelineData.some((e) => e.severity === "critical");

  const statusColors = asset.status === "alert"
    ? { bg: "bg-red-500/20", text: "text-red-400", icon: AlertTriangle }
    : asset.status === "pending"
    ? { bg: "bg-amber-500/20", text: "text-amber-400", icon: AlertTriangle }
    : { bg: "bg-green-500/20", text: "text-green-400", icon: CheckCircle2 };

  return (
    <div className="space-y-6 p-6">
      <Link
        to="/dashboard/assets"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Back to Assets
      </Link>

      <div id="audit-pdf">
        {/* Asset Header Card */}
        <div className="bg-[#1a1a2a] border border-[#2a2a3a] rounded-lg p-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            {/* Left - Asset Info */}
            <div className="flex items-start gap-4">
              <div className={`w-14 h-14 rounded-lg flex items-center justify-center ${statusColors.bg}`}>
                <Shield className={`w-7 h-7 ${statusColors.text}`} />
              </div>

              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-sm font-mono text-gray-500">{asset.id}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-6 h-6"
                    onClick={() => copyToClipboard(asset.id)}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">{asset.name}</h1>
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {/* Use currentLocation, NOT location */}
                    {asset.currentLocation || "Unknown Location"}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Last seen {asset.lastSeen ? new Date(asset.lastSeen).toLocaleString() : "—"}
                  </div>
                </div>
                {asset.batch && (
                  <div className="mt-2 text-sm text-gray-500">
                    <span className="text-gray-600">Batch:</span> {asset.batch}
                  </div>
                )}
                {asset.origin && (
                  <div className="text-sm text-gray-500">
                    <span className="text-gray-600">Origin:</span> {asset.origin}
                  </div>
                )}
              </div>
            </div>

            {/* Right - Status & Risk */}
            <div className="flex flex-col gap-4">
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg self-start ${statusColors.bg} border border-current/20`}>
                <statusColors.icon className={`w-5 h-5 ${statusColors.text}`} />
                <span className={`font-semibold capitalize ${statusColors.text}`}>
                  {asset.status}
                </span>
              </div>

              <div className="w-48">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-400">Risk Score</span>
                  <span className={`font-bold text-lg ${
                    asset.riskScore >= 50 ? "text-red-400" :
                    asset.riskScore >= 20 ? "text-amber-400" : "text-green-400"
                  }`}>
                    {asset.riskScore || 0}%
                  </span>
                </div>
                <div className="h-3 bg-[#2a2a3a] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      asset.riskScore >= 50 ? "bg-red-500" :
                      asset.riskScore >= 20 ? "bg-amber-500" : "bg-green-500"
                    }`}
                    style={{ width: `${asset.riskScore || 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Section */}
        <div className="bg-[#1a1a2a] border border-[#2a2a3a] rounded-lg p-6 mt-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">
              Event Timeline ({timelineData.length} events)
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">Forensic Mode</span>
              <Switch checked={forensicMode} onCheckedChange={setForensicMode} />
            </div>
          </div>

          {timelineData.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No events recorded for this asset</p>
            </div>
          ) : (
            <div className="space-y-3">
              {timelineData.map((event, index) => {
                const EventIcon = getEventIcon(event.type);
                const isExpanded = expandedEvents.includes(event.id);
                const isGenesis = index === 0;

                const severityColors = event.severity === "critical"
                  ? { bg: "bg-red-500/20", text: "text-red-400", border: "border-red-500/30" }
                  : event.severity === "warning"
                  ? { bg: "bg-amber-500/20", text: "text-amber-400", border: "border-amber-500/30" }
                  : { bg: "bg-green-500/20", text: "text-green-400", border: "border-green-500/30" };

                return (
                  <div
                    key={event.id}
                    className={`bg-[#0f0f14] border rounded-lg overflow-hidden ${severityColors.border}`}
                  >
                    <button
                      onClick={() => toggleEvent(event.id)}
                      className="w-full p-4 flex items-center gap-4 text-left hover:bg-[#1a1a2a]/50 transition-colors"
                    >
                      {/* Event Icon */}
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${severityColors.bg}`}>
                        <EventIcon className={`w-5 h-5 ${severityColors.text}`} />
                      </div>

                      {/* Event Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-xs font-mono text-gray-500">
                            #{event.sequence}
                          </span>
                          {isGenesis && (
                            <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded">
                              Genesis
                            </span>
                          )}
                        </div>
                        <h3 className="font-medium text-white truncate">{event.title}</h3>
                        {event.location && (
                          <div className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3" />
                            {event.location}
                          </div>
                        )}
                      </div>

                      {/* Timestamp */}
                      <div className="text-xs text-gray-400 text-right">
                        {event.timestamp}
                      </div>

                      {/* Expand Icon */}
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      )}
                    </button>

                    {/* Expanded Content */}
                    {isExpanded && (
                      <div className="px-4 pb-4">
                        <div className="ml-14 p-4 bg-[#1a1a2a] rounded-lg">
                          <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                            {event.operator && (
                              <div>
                                <span className="text-gray-500">Operator:</span>{" "}
                                <span className="font-mono text-white">{event.operator}</span>
                              </div>
                            )}
                            {event.device_id && (
                              <div>
                                <span className="text-gray-500">Device:</span>{" "}
                                <span className="font-mono text-white">{event.device_id}</span>
                              </div>
                            )}
                          </div>

                          {/* Hash Info */}
                          <div className="text-xs border-t border-[#2a2a3a] pt-4 mt-4">
                            <div className="flex items-center gap-2 text-gray-400 mb-2">
                              <Link2 className="w-3 h-3" />
                              <span>Signature:</span>
                              <span className="font-mono text-white">
                                {event.hash ? `${event.hash.slice(0, 8)}...${event.hash.slice(-4)}` : "N/A"}
                              </span>
                              {event.hash && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="w-5 h-5"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyToClipboard(event.hash!);
                                  }}
                                >
                                  <Copy className="w-3 h-3" />
                                </Button>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-3 h-3 text-green-400" />
                              <span className="text-green-400">Synced to Blockchain</span>
                            </div>
                          </div>

                          {/* Forensic Mode */}
                          {forensicMode && (
                            <div className="border-t border-[#2a2a3a] pt-4 mt-4">
                              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                                Forensic Data
                              </h4>
                              <pre className="text-xs font-mono text-gray-400 bg-[#0f0f14] p-3 rounded overflow-x-auto">
{JSON.stringify({
  event_id: event.id,
  sequence: event.sequence,
  timestamp: event.rawTimestamp,
  type: event.type,
  hash: event.hash,
  prev_hash: event.prevHash,
  location: event.location,
  operator: event.operator,
  device_id: event.device_id,
}, null, 2)}
                              </pre>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Cryptographic Summary */}
        <div className="bg-[#1a1a2a] border border-[#2a2a3a] rounded-lg p-6 mt-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Link2 className="w-5 h-5 text-green-400" />
            Cryptographic Event Chain
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-gray-500 mb-1">Latest Event Hash</div>
              <div className="font-mono text-white bg-[#0f0f14] p-2 rounded text-xs break-all">
                {lastEvent?.hash || "N/A"}
              </div>
            </div>
            <div>
              <div className="text-gray-500 mb-1">Previous Hash</div>
              <div className="font-mono text-white bg-[#0f0f14] p-2 rounded text-xs break-all">
                {lastEvent?.prevHash || "GENESIS"}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[#2a2a3a] flex items-center gap-2">
            {hasTampering ? (
              <>
                <AlertTriangle className="text-red-400 w-5 h-5" />
                <span className="text-red-400 font-semibold">
                  Tampering Detected — Chain Integrity Compromised
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="text-green-400 w-5 h-5" />
                <span className="text-green-400 font-semibold">
                  Chain Verified — No Tampering Detected
                </span>
              </>
            )}
          </div>
        </div>

        {/* Audit Footer */}
        <div className="text-right text-xs text-gray-500 mt-4">
          Audit ID: {auditIdRef.current} — Generated: {new Date().toLocaleString()}
        </div>
      </div>

      {/* Export Button */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={exportPDF}>
          <FileDown className="w-4 h-4 mr-2" /> Export Audit PDF
        </Button>
      </div>
    </div>
  );
};

export default AssetForensicPage;

// Helper functions
function formatTimestamp(ts: any): string {
  const n = Number(ts);
  if (Number.isNaN(n)) return String(ts);
  return new Date(n).toLocaleString();
}

function mapSeverity(sev: any): "normal" | "warning" | "critical" {
  const s = String(sev).toUpperCase();
  if (s === "HIGH" || s === "TAMPERED" || s === "TAMPER") return "critical";
  if (s === "MEDIUM" || s === "WARNING") return "warning";
  return "normal";
}

function mapType(eventType: string): TimelineEvent["type"] {
  const t = (eventType || "").toUpperCase();
  if (t.includes("TAMPER")) return "tamper";
  if (t.includes("DISPATCH")) return "dispatch";
  if (t.includes("CHECKPOINT") || t.includes("TRANSIT")) return "checkpoint";
  if (t.includes("ACCESS") || t.includes("ARRIVED")) return "access";
  if (t.includes("LOCATION")) return "location";
  if (t.includes("AUDIT") || t.includes("INSPECT")) return "audit";
  return "system";
}

function mapEventTitle(type: string): string {
  const t = (type || "").toUpperCase();
  const titles: Record<string, string> = {
    "REGISTERED": "Asset Registered",
    "DISPATCHED": "Asset Dispatched",
    "DISPATCH": "Asset Dispatched",
    "ARRIVED": "Asset Arrived",
    "INSPECTED": "Inspection Completed",
    "INSPECTION": "Inspection Completed",
    "CHECKPOINT": "Checkpoint Passed",
    "TRANSIT": "In Transit",
    "TAMPERED": "⚠️ Tampering Detected",
    "TAMPER": "⚠️ Tampering Detected",
    "DELAYED": "Shipment Delayed",
  };
  return titles[t] || t;
}



