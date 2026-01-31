import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Shield,
  AlertTriangle,
  Map,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface CommandSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { icon: LayoutDashboard, label: "Overview", path: "/dashboard" },
  { icon: Shield, label: "Assets", path: "/dashboard/assets" },
  { icon: AlertTriangle, label: "Alerts", path: "/dashboard/alerts" },
  { icon: Map, label: "Operations Map", path: "/dashboard/operations" },
  { icon: Settings, label: "Settings", path: "/dashboard/settings" },
];

export const CommandSidebar = ({ isCollapsed, onToggle }: CommandSidebarProps) => {
  const location = useLocation();

  return (
    <aside
      className={cn(
        "fixed left-0 top-14 bottom-0 bg-sidebar border-r border-sidebar-border transition-all duration-300 z-40 flex flex-col",
        isCollapsed ? "w-16" : "w-60"
      )}
    >
      {/* Nav Label */}
      {!isCollapsed && (
        <div className="px-4 py-4 border-b border-sidebar-border">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Command Navigation
          </span>
        </div>
      )}

      {/* Navigation Items */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path === "/dashboard" && location.pathname === "/dashboard") ||
            (item.path !== "/dashboard" && location.pathname.startsWith(item.path));
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground border-l-2 border-sidebar-primary"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                isCollapsed && "justify-center px-2"
              )}
              title={isCollapsed ? item.label : undefined}
            >
              <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-sidebar-primary")} />
              {!isCollapsed && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <div className="p-2 border-t border-sidebar-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className={cn(
            "w-full flex items-center gap-2 justify-center text-muted-foreground hover:text-foreground",
            !isCollapsed && "justify-start px-3"
          )}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs">Collapse</span>
            </>
          )}
        </Button>
      </div>
    </aside>
  );
};

export default CommandSidebar;
