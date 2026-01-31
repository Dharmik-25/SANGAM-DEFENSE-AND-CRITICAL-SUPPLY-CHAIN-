import { useState, useEffect } from "react";
import { AlertTriangle, MapPin, Radio, RefreshCw, Activity } from "lucide-react";
import { useCommandStore } from "@/store/useCommandStore";
import { AssetMap } from "@/components/dashboard/AssetMap";
import { AssetDetailModal } from "@/components/dashboard/AssetDetailModal";
import { Asset } from "@/types/domain";

type SectorStatus = "online" | "degraded" | "offline";

interface SectorSummary {
  name: string;
  status: SectorStatus;
  assetCount: number;
  alertCount: number;
  activeAssets: number;
  pendingAssets: number;
}

export default function OperationsMapPage() {
  const { assets, events, alerts, loadFromBackend, isLoading, lastSync, getEventsForAsset } = useCommandStore();
  
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [sectors, setSectors] = useState<SectorSummary[]>([]);

  // Load data on mount
  useEffect(() => {
    loadFromBackend();
  }, [loadFromBackend]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      loadFromBackend();
    }, 30000);
    return () => clearInterval(interval);
  }, [loadFromBackend]);

  // Calculate sector summaries
  useEffect(() => {
    const alertAssets = assets.filter(a => a.status === "alert").length;
    const pendingAssets = assets.filter(a => a.status === "pending").length;
    const activeAssets = assets.filter(a => a.status === "active").length;
    const openAlerts = alerts.filter(a => a.status === "open").length;

    const sectorStatus: SectorStatus = 
      openAlerts > 0 ? "degraded" : 
      alertAssets > 0 ? "degraded" : "online";

    setSectors([
      {
        name: "Western Sector",
        status: sectorStatus,
        assetCount: assets.length,
        alertCount: openAlerts,
        activeAssets,
        pendingAssets,
      }
    ]);
  }, [assets, alerts]);

  const handleAssetClick = (asset: Asset) => {
    setSelectedAsset(asset);
  };

  const getSelectedAssetEvents = () => {
    if (!selectedAsset) return [];
    return getEventsForAsset(selectedAsset.id);
  };

  const getConflictCount = () => {
    if (!selectedAsset) return 0;
    const assetEvents = getEventsForAsset(selectedAsset.id);
    return assetEvents.filter(e => 
      e.event_type === "TAMPERED" || e.event_type === "TAMPER"
    ).length;
  };

  const formatLastSync = () => {
    if (!lastSync) return "Never";
    const diff = Date.now() - lastSync;
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    return new Date(lastSync).toLocaleTimeString();
  };

  const activeCount = assets.filter(a => a.status === "active").length;
  const alertCount = assets.filter(a => a.status === "alert").length;
  const pendingCount = assets.filter(a => a.status === "pending").length;
  const openAlertsCount = alerts.filter(a => a.status === "open").length;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Operations Map</h1>
          <p className="text-gray-400">
            Live geographic overview of field assets, alerts, and sector health
          </p>
        </div>
        <button
          onClick={() => loadFromBackend()}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-[#1a1a2a] hover:bg-[#2a2a3a] rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Map Container */}
      <div className="relative h-[500px] rounded-lg border border-[#2a2a3a] overflow-hidden bg-[#0f0f14]">
        <AssetMap assets={assets} onAssetClick={handleAssetClick} />

        {/* Live Tracking Badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 bg-[#1a1a2a]/90 border border-[#2a2a3a] rounded-lg backdrop-blur-sm">
          <Radio className="w-4 h-4 text-green-400 animate-pulse" />
          <span className="text-sm text-white">Live Tracking Enabled</span>
        </div>

        {/* Stats Badges */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 px-3 py-2 bg-[#1a1a2a]/90 border border-[#2a2a3a] rounded-lg backdrop-blur-sm">
            <MapPin className="w-4 h-4 text-green-400" />
            <span className="text-sm text-white">{assets.length} Assets Tracked</span>
          </div>

          {openAlertsCount > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-red-500/20 border border-red-500/30 rounded-lg backdrop-blur-sm">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span className="text-sm text-red-400">{openAlertsCount} Active Alerts</span>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 flex items-center gap-4 px-3 py-2 bg-[#1a1a2a]/90 border border-[#2a2a3a] rounded-lg backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-400 shadow-lg shadow-green-400/50" />
            <span className="text-xs text-gray-400">Active ({activeCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-400 shadow-lg shadow-amber-400/50" />
            <span className="text-xs text-gray-400">Pending ({pendingCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400 shadow-lg shadow-red-400/50" />
            <span className="text-xs text-gray-400">Alert ({alertCount})</span>
          </div>
        </div>

        {/* Last Sync */}
        <div className="absolute bottom-4 right-4 px-3 py-2 bg-[#1a1a2a]/90 border border-[#2a2a3a] rounded-lg backdrop-blur-sm">
          <span className="text-xs text-gray-400">Last sync: {formatLastSync()}</span>
        </div>
      </div>

      {/* Sector Health Overview */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Sector Health Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sectors.map((sector) => (
            <div
              key={sector.name}
              className="p-5 bg-[#1a1a2a] border border-[#2a2a3a] rounded-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">{sector.name}</h3>
                <span
                  className={`px-2 py-1 text-xs rounded ${
                    sector.status === "online"
                      ? "bg-green-500/20 text-green-400"
                      : sector.status === "degraded"
                      ? "bg-amber-500/20 text-amber-400"
                      : "bg-red-500/20 text-red-400"
                  }`}
                >
                  {sector.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-2xl font-bold text-white font-mono">
                    {sector.assetCount}
                  </div>
                  <div className="text-xs text-gray-400">Total Assets</div>
                </div>
                <div>
                  <div className={`text-2xl font-bold font-mono ${
                    sector.alertCount > 0 ? 'text-red-400' : 'text-green-400'
                  }`}>
                    {sector.alertCount}
                  </div>
                  <div className="text-xs text-gray-400">Active Alerts</div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[#2a2a3a] grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <Activity className="w-3 h-3 text-green-400" />
                  <span className="text-gray-400">{sector.activeAssets} Active</span>
                </div>
                <div className="flex items-center gap-2">
                  <Activity className="w-3 h-3 text-amber-400" />
                  <span className="text-gray-400">{sector.pendingAssets} Pending</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Asset Detail Modal */}
      {selectedAsset && (
        <AssetDetailModal
          asset={selectedAsset}
          events={getSelectedAssetEvents()}
          conflicts={getConflictCount()}
          onClose={() => setSelectedAsset(null)}
        />
      )}
    </div>
  );
}


