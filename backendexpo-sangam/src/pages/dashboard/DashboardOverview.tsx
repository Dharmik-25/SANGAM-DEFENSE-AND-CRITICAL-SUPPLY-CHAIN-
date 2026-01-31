import { Link } from "react-router-dom";
import { useCommandStore } from "@/store/useCommandStore";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Activity,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export const DashboardOverview = () => {
  // ✅ Pull from store
  const assets = useCommandStore((s) => s.assets);
  const alerts = useCommandStore((s) => s.alerts);

  // ✅ Derived metrics
  const criticalAlerts = alerts.filter((a) => a.severity === "HIGH");

  const metrics = [
    {
      label: "Total Assets",
      value: assets.length.toLocaleString(),
      change: "+",
      trend: "up",
      icon: Shield,
    },
    {
      label: "Active Alerts",
      value: alerts.length.toString(),
      change: `${criticalAlerts.length} critical`,
      trend: "down",
      icon: AlertTriangle,
      highlight: true,
    },
    {
      label: "Last Sync",
      value: new Date().toLocaleTimeString(),
      change: "On schedule",
      trend: "neutral",
      icon: Clock,
    },
  ];

  // ✅ Activity chart (hourly buckets)
  const buckets: Record<string, { events: number; alerts: number }> = {};
  assets.forEach((a: any) => {
    // Optional: could add activity events here if assets have timestamps
  });
  alerts.forEach((a: any) => {
    const hour = new Date(a.timestamp).getHours();
    buckets[hour] = buckets[hour] || { events: 0, alerts: 0 };
    buckets[hour].alerts++;
  });

  const activityData = Object.keys(buckets).map((h) => ({
    time: `${h}:00`,
    events: buckets[h].events,
    alerts: buckets[h].alerts,
  }));

  // ✅ Recent alerts
  const recentAlerts = alerts.slice(0, 3).map((a: any) => ({
    id: a.id || a.event_id,
    severity:
      a.severity === "HIGH"
        ? "critical"
        : a.severity === "MEDIUM"
        ? "warning"
        : "info",
    title: a.event_type,
    asset: a.asset_id,
    time: new Date(a.timestamp).toLocaleTimeString(),
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Command Briefing</h1>
          <p className="text-muted-foreground">
            Live operational summary across all monitored assets along with the recent alerts and the operational activity.
          </p>
        </div>
        <Link to="/dashboard/alerts">
          <Button className="bg-alert-critical/20 text-alert-critical border border-alert-critical/30 hover:bg-alert-critical/30 gap-2">
            <AlertTriangle className="w-4 h-4" />
            Review Active Threats
            <span className="ml-1 px-2 py-0.5 bg-alert-critical rounded text-xs text-white">
              {metrics[1]?.value || 0}
            </span>
          </Button>
        </Link>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <div
            key={index}
            className={`card-tactical p-5 metric-card ${
              metric.highlight ? "border-alert-critical/50" : ""
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  metric.highlight ? "bg-alert-critical/20" : "bg-accent/10"
                }`}
              >
                <metric.icon
                  className={`w-5 h-5 ${
                    metric.highlight ? "text-alert-critical" : "text-accent"
                  }`}
                />
              </div>
              {metric.trend !== "neutral" ? (
                <div className="flex items-center gap-1 text-xs text-status-online">
                  {metric.trend === "up" ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3" />
                  )}
                  {metric.change}
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">
                  {metric.change}
                </span>
              )}
            </div>
            <div className="text-2xl font-bold mb-1">{metric.value}</div>
            <div className="text-sm text-muted-foreground">{metric.label}</div>
          </div>
        ))}
      </div>

      {/* Chart + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-tactical p-6">
          <h2 className="text-lg font-semibold mb-2">Operational Activity</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="events"
                  stroke="#f97316"
                  fillOpacity={0.3}
                />
                <Area
                  type="monotone"
                  dataKey="alerts"
                  stroke="#ef4444"
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-tactical p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Alerts</h2>
            <Link
              to="/dashboard/alerts"
              className="text-xs text-accent hover:underline flex items-center gap-1"
            >
              View All <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-md ${
                  alert.severity === "critical"
                    ? "severity-critical"
                    : alert.severity === "warning"
                    ? "severity-warning"
                    : "severity-info"
                }`}
              >
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span className="font-mono">{alert.id}</span>
                  <span>{alert.time}</span>
                </div>
                <div className="text-sm font-medium">{alert.title}</div>
                <div className="text-xs text-muted-foreground">{alert.asset}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;


