import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCommandStore } from "@/store/useCommandStore";
import {
  Search,
  Filter,
  ChevronRight,
  Clock,
  Radio,
  Truck,
  Package,
  Server,
  MapPin,
  AlertTriangle,
  Shield,
} from "lucide-react";
import { Asset } from "@/types/domain";

const typeIcons: Record<string, any> = {
  equipment: Radio,
  vehicle: Truck,
  container: Package,
  system: Server,
  default: Package,
};

function getStatusColors(status: string) {
  switch (status) {
    case "alert":
    case "compromised":
      return {
        bg: "bg-red-500/20",
        text: "text-red-400",
        border: "border-red-500/30",
      };
    case "pending":
    case "warning":
      return {
        bg: "bg-amber-500/20",
        text: "text-amber-400",
        border: "border-amber-500/30",
      };
    default:
      return {
        bg: "bg-green-500/20",
        text: "text-green-400",
        border: "border-green-500/30",
      };
  }
}

function formatLastSeen(timestamp: number | string | undefined): string {
  if (!timestamp) return "Never";
  const ts = typeof timestamp === "string" ? parseInt(timestamp) : timestamp;
  if (isNaN(ts)) return "Unknown";
  
  const diff = Date.now() - ts;
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return new Date(ts).toLocaleDateString();
}

export const AssetsPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "pending" | "alert">("all");

  const { assets, loadFromBackend, isLoading } = useCommandStore();

  // Load data on mount
  useEffect(() => {
    loadFromBackend();
  }, [loadFromBackend]);

  // Filter logic
  const filteredAssets = assets.filter((asset) => {
    const matchSearch =
      asset.id.toLowerCase().includes(search.toLowerCase()) ||
      asset.name.toLowerCase().includes(search.toLowerCase()) ||
      (asset.currentLocation || "").toLowerCase().includes(search.toLowerCase());
    
    const matchStatus = statusFilter === "all" || asset.status === statusFilter;
    
    return matchSearch && matchStatus;
  });

  // Counts
  const counts = {
    all: assets.length,
    active: assets.filter((a) => a.status === "active").length,
    pending: assets.filter((a) => a.status === "pending").length,
    alert: assets.filter((a) => a.status === "alert").length,
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Asset Registry</h1>
          <p className="text-gray-400">
            Operational assets under active command monitoring
          </p>
        </div>
        <Button
          onClick={() => loadFromBackend()}
          disabled={isLoading}
          variant="outline"
          size="sm"
        >
          {isLoading ? "Loading..." : "Refresh"}
        </Button>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by ID, name, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-[#1a1a2a] border-[#2a2a3a]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          {(["all", "active", "pending", "alert"] as const).map((s) => {
            const colors = s === "all" 
              ? { bg: "", text: "", border: "" }
              : getStatusColors(s);
            
            return (
              <Button
                key={s}
                size="sm"
                variant={statusFilter === s ? "default" : "outline"}
                onClick={() => setStatusFilter(s)}
                className={statusFilter === s ? colors.bg + " " + colors.text : ""}
              >
                {s.toUpperCase()} ({counts[s]})
              </Button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {assets.length === 0 && !isLoading && (
        <div className="bg-[#1a1a2a] border border-[#2a2a3a] rounded-lg p-8 text-center text-gray-400">
          <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No assets registered yet.</p>
          <p className="text-sm mt-2">Waiting for field deployment.</p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && assets.length === 0 && (
        <div className="bg-[#1a1a2a] border border-[#2a2a3a] rounded-lg p-8 text-center text-gray-400">
          <div className="animate-spin w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p>Loading assets...</p>
        </div>
      )}

      {/* Asset List */}
      <div className="space-y-3">
        {filteredAssets.map((asset) => {
          const Icon = typeIcons[asset.type] || typeIcons.default;
          const statusColors = getStatusColors(asset.status);
          const riskScore = asset.riskScore || 0;

          return (
            <Link
              key={asset.id}
              to={`/dashboard/assets/${asset.id}`}
              className="block bg-[#1a1a2a] border border-[#2a2a3a] rounded-lg p-5 hover:border-green-500/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${statusColors.bg}`}>
                    {asset.status === "alert" ? (
                      <AlertTriangle className={`w-6 h-6 ${statusColors.text}`} />
                    ) : (
                      <Icon className={`w-6 h-6 ${statusColors.text}`} />
                    )}
                  </div>

                  {/* Info */}
                  <div>
                    <div className="text-xs font-mono text-gray-500 mb-1">
                      {asset.id}
                    </div>
                    <div className="font-semibold text-white">
                      {asset.name}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                      <MapPin className="w-3 h-3" />
                      {/* Use currentLocation (string), NOT location (object) */}
                      <span>{asset.currentLocation || "Unknown Location"}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  {/* Status Badge */}
                  <div className={`px-3 py-1.5 rounded-md text-xs font-semibold uppercase ${statusColors.bg} ${statusColors.text} border ${statusColors.border}`}>
                    {asset.status}
                  </div>

                  {/* Last Event */}
                  {asset.lastEventType && (
                    <div className="text-xs text-gray-400">
                      <span className="text-gray-500">Last:</span>{" "}
                      <span className="font-mono">{asset.lastEventType}</span>
                    </div>
                  )}

                  {/* Risk Score */}
                  <div className="w-24">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-500">Risk</span>
                      <span className={`font-bold ${
                        riskScore >= 50 ? "text-red-400" : 
                        riskScore >= 20 ? "text-amber-400" : "text-green-400"
                      }`}>
                        {riskScore}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#2a2a3a] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          riskScore >= 50 ? "bg-red-500" :
                          riskScore >= 20 ? "bg-amber-500" : "bg-green-500"
                        }`}
                        style={{ width: `${riskScore}%` }}
                      />
                    </div>
                  </div>

                  {/* Last Seen */}
                  <div className="text-xs text-gray-400 flex items-center gap-1 min-w-[80px]">
                    <Clock className="w-3 h-3" />
                    {formatLastSeen(asset.lastSeen)}
                  </div>

                  <ChevronRight className="w-5 h-5 text-gray-500" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* No results */}
      {filteredAssets.length === 0 && assets.length > 0 && (
        <div className="bg-[#1a1a2a] border border-[#2a2a3a] rounded-lg p-6 text-center text-gray-400">
          <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>No assets match your search criteria</p>
        </div>
      )}
    </div>
  );
};

export default AssetsPage;
