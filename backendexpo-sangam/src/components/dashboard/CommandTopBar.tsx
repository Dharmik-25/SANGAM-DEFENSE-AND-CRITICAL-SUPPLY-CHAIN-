import { useState, useEffect } from "react";
import {
  Bell,
  ChevronDown,
  Menu,
  Settings,
  User,
  AlertTriangle,
  Package,
  CheckCircle2,
} from "lucide-react";
import SangamLogo from "@/components/SangamLogo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import { useCommandStore } from "@/store/useCommandStore";

interface CommandTopBarProps {
  onToggleSidebar: () => void;
}

export const CommandTopBar = ({ onToggleSidebar }: CommandTopBarProps) => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());

  // ✅ READ FROM STORE
  const notifications = useCommandStore((s) => s.notifications);
  const unreadCount = notifications.length;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) =>
    date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <header className="h-14 bg-command-bar border-b border-command-border flex items-center justify-between px-4 fixed top-0 left-0 right-0 z-50">
      {/* Left */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onToggleSidebar}>
          <Menu className="w-5 h-5" />
        </Button>
        <SangamLogo size="sm" />
      </div>

      {/* Center */}
      <div className="hidden md:flex items-center gap-8">
        <div className="text-center">
          <div className="text-xs text-muted-foreground uppercase">Commander</div>
          <div className="text-sm font-medium">Brig. R. Sharma</div>
        </div>
        <div className="w-px h-8 bg-border" />
        <div className="text-center">
          <div className="text-xs text-muted-foreground uppercase">Command</div>
          <div className="text-sm font-medium">Western Sector</div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-4">
        {/* Time */}
        <div className="hidden lg:flex flex-col items-end">
          <div className="text-sm font-mono">{formatTime(currentTime)}</div>
          <div className="text-xs text-muted-foreground">
            {formatDate(currentTime)}
          </div>
        </div>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-alert-critical rounded-full text-xs flex items-center justify-center text-white">
                  {unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-80">
            <div className="px-3 py-2 text-sm font-semibold">
              Notifications
            </div>
            <DropdownMenuSeparator />

            {notifications.map((n) => (
              <DropdownMenuItem
                key={n.id}
                className="flex gap-3 items-start"
                onClick={() => {
                  if (n.kind === "alert") {
                    useCommandStore.getState().markAlertAcknowledged(n.id);
                    navigate("/dashboard/alerts");
                  } else {
                    navigate(`/dashboard/assets/${n.assetId}`);
                  }
                }}                
              >
                {n.type === "alert" ? (
                  <AlertTriangle
                    className={`w-4 h-4 ${
                      n.severity === "critical"
                        ? "text-alert-critical"
                        : "text-alert-warning"
                    }`}
                  />
                ) : (
                  <Package className="w-4 h-4 text-accent" />
                )}

                <div className="flex-1">
                  <div className="text-sm font-medium">{n.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {n.subtitle}
                  </div>
                </div>

                <CheckCircle2 className="w-4 h-4 text-status-online" />
              </DropdownMenuItem>
            ))}

            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="justify-center text-xs text-muted-foreground"
              onClick={() => navigate("/dashboard/alerts")}
            >
              View all alerts
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                <User className="w-4 h-4 text-accent" />
              </div>
              <ChevronDown className="w-4 h-4 hidden sm:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigate("/dashboard/settings")}>
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/")}>
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default CommandTopBar;
