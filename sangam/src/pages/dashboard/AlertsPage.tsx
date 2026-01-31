import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  Eye,
  Filter,
  MapPin,
  Clock,
} from "lucide-react";
import { useCommandStore } from "@/store/useCommandStore";

type Severity = "all" | "critical" | "warning" | "info";

interface Alert {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  location: string;
  asset: string;
  timestamp: string;
  actionTaken?: string;
  acknowledged: boolean;
  status?: "open" | "acknowledged" | "resolved";
  assetId?: string;
}

const severityOrder = {
  critical: 0,
  warning: 1,
  info: 2,
};

export const AlertsPage = () => {
  const [filter, setFilter] = useState<Severity>("all");

  // READ FROM STORE (no filter inside selector)
  const alerts = useCommandStore((s) => s.alerts);

  // filter outside selector (prevents infinite loop)
  const activeAlerts = alerts.filter(a => a.status === "open");

  const sortedAlerts = [...activeAlerts].sort(
    (a, b) => severityOrder[a.severity] - severityOrder[b.severity]
  );

  const filteredAlerts = sortedAlerts.filter(
    (alert) => filter === "all" || alert.severity === filter
  );

  const counts = {
    all: activeAlerts.length,
    critical: activeAlerts.filter((a) => a.severity === "critical").length,
    warning: activeAlerts.filter((a) => a.severity === "warning").length,
    info: activeAlerts.filter((a) => a.severity === "info").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Alert Command Queue</h1>
        <p className="text-muted-foreground">
          Critical system alerts prioritized by operational severity
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Filter className="w-4 h-4 text-muted-foreground" />
        {(["all", "critical", "warning", "info"] as Severity[]).map((s) => (
          <Button
            key={s}
            size="sm"
            variant={filter === s ? "default" : "outline"}
            onClick={() => setFilter(s)}
            className={
              filter === s && s === "critical"
                ? "bg-alert-critical"
                : filter === s && s === "warning"
                ? "bg-alert-warning text-background"
                : filter === s && s === "info"
                ? "bg-alert-info"
                : ""
            }
          >
            {s.toUpperCase()} ({counts[s]})
          </Button>
        ))}
      </div>

      {/* Empty State */}
      {activeAlerts.length === 0 && (
        <div className="card-tactical p-8 text-center text-muted-foreground">
          No active alerts. All monitored assets are stable.
        </div>
      )}

      {/* Alerts */}
      <div className="space-y-4">
        {filteredAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`card-tactical p-5 relative ${
              alert.acknowledged ? "opacity-70" : ""
            } ${
              alert.severity === "critical"
                ? "border-l-4 border-alert-critical"
                : alert.severity === "warning"
                ? "border-l-4 border-alert-warning"
                : "border-l-4 border-alert-info"
            }`}
          >
            {/* Header */}
            <div className="flex justify-between mb-2">
              <div>
                <span className="text-xs font-mono text-muted-foreground">
                  {alert.id}
                </span>
                <h3 className="text-lg font-semibold">{alert.title}</h3>
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {alert.timestamp}
              </div>
            </div>

            {/* Body */}
            <p className="text-muted-foreground mb-3">
              {alert.description}
            </p>

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {alert.location}
              </div>
              <span className="font-mono bg-muted px-2 py-1 rounded">
                {alert.asset}
              </span>
            </div>

            {alert.actionTaken && (
              <div className="mb-4 p-3 bg-secondary/30 rounded border">
                <span className="text-xs uppercase text-muted-foreground">
                  Action Taken
                </span>
                <p className="text-sm mt-1">{alert.actionTaken}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Link to={`/dashboard/assets/${alert.assetId}/forensic`}>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-accent text-accent"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  Open Forensic View
                  <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlertsPage;


