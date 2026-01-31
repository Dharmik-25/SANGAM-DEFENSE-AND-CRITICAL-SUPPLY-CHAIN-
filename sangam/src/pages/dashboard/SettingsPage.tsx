import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  User,
  Bell,
  Globe,
  Shield,
  Activity,
  Server,
  Info,
  CheckCircle2,
  Lock,
} from "lucide-react";
import SangamLogo from "@/components/SangamLogo";

const systemHealthItems = [
  { label: "Primary Database", status: "Operational" },
  { label: "Event Ingestion Engine", status: "Operational" },
  { label: "Offline Sync Reconciler", status: "Operational" },
  { label: "Alert Correlation Engine", status: "Operational" },
  { label: "Blockchain Anchor Service", status: "Operational" },
];

export const SettingsPage = () => {
  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Command Settings</h1>
        <p className="text-muted-foreground">
          System configuration, security posture, and operational preferences
        </p>
      </div>

      {/* Commander Profile */}
      <section className="card-tactical p-6">
        <div className="flex items-center gap-3 mb-6">
          <User className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold">Commander Profile</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label>Full Name</Label>
            <Input value="Brig. Rajesh Sharma" disabled />
          </div>
          <div>
            <Label>Service ID</Label>
            <Input value="IND-2847-CMD" disabled />
          </div>
          <div>
            <Label>Assigned Command</Label>
            <Input value="Western Sector Command" disabled />
          </div>
          <div>
            <Label>Access Clearance</Label>
            <Input value="Commander (Level-4)" disabled />
          </div>
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          Profile details are provisioned by Central Command Identity Services.
        </p>
      </section>

      {/* Display & Language */}
      <section className="card-tactical p-6">
        <div className="flex items-center gap-3 mb-6">
          <Globe className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold">Display & Localization</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Dark Tactical Theme</Label>
              <p className="text-xs text-muted-foreground">
                Standard command-center visual mode
              </p>
            </div>
            <Switch checked disabled />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <Label>High Contrast Mode</Label>
              <p className="text-xs text-muted-foreground">
                Enforced during critical alert states
              </p>
            </div>
            <Switch disabled />
          </div>

          <Separator />

          <div>
            <Label>System Language</Label>
            <Input value="English (India)" disabled />
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="card-tactical p-6">
        <div className="flex items-center gap-3 mb-6">
          <Bell className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold">Notification Policy</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Critical Alerts</Label>
              <p className="text-xs text-muted-foreground">
                Mandatory, cannot be disabled
              </p>
            </div>
            <Switch checked disabled />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <Label>Warning Alerts</Label>
              <p className="text-xs text-muted-foreground">
                Subject to command policy
              </p>
            </div>
            <Switch checked disabled />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <Label>Audio Alerts</Label>
              <p className="text-xs text-muted-foreground">
                Controlled by facility SOP
              </p>
            </div>
            <Switch disabled />
          </div>
        </div>
      </section>

      {/* System Health */}
      <section className="card-tactical p-6">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold">System Health & Integrity</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {systemHealthItems.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-3 bg-secondary/30 rounded-md"
            >
              <div className="flex items-center gap-3">
                <Server className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{item.label}</span>
              </div>
              <div className="flex items-center gap-2 text-status-online">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-xs font-medium uppercase">
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-secondary/30 rounded-md text-sm">
          <div className="flex justify-between">
            <span>Last Sync</span>
            <span className="font-mono">2026-01-23 16:21 IST</span>
          </div>
          <div className="flex justify-between mt-1">
            <span>System Uptime</span>
            <span className="font-mono text-status-online">
              99.99% (Mission-Grade)
            </span>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="card-tactical p-6">
        <div className="flex items-center gap-3 mb-6">
          <Info className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold">About SANGAM</h2>
        </div>

        <div className="flex items-start gap-6">
          <SangamLogo size="lg" showText={false} />
          <div>
            <h3 className="font-bold text-lg mb-1">
              SANGAM
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Secure Asset Network for Governance and Asset Management
            </p>

            <div className="space-y-2 text-sm">
              <div className="flex gap-4">
                <span className="text-muted-foreground">Version</span>
                <span className="font-mono">Prototype-v1</span>
              </div>
              <div className="flex gap-4">
                <span className="text-muted-foreground">Deployment</span>
                <span>Demo / Zero-Cost Stack</span>
              </div>
              <div className="flex gap-4">
                <span className="text-muted-foreground">Authority</span>
                <span>Ministry of Defence, India</span>
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-6" />

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Lock className="w-4 h-4" />
          <span>
            This system is monitored, logged, and subject to national security
            compliance protocols.
          </span>
        </div>
      </section>
    </div>
  );
};

export default SettingsPage;
