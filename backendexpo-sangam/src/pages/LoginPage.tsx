import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Shield, User, AlertTriangle } from "lucide-react";
import SangamLogo from "@/components/SangamLogo";
import { useAuthStore } from "@/store/useAuthStore";

/* ✅ STATIC CREDENTIALS */
const VALID_CREDS = {
  commander: { username: "CMD001", password: "COMMAND123" },
  admin: { username: "ADMIN001", password: "ADMIN123" },
};

export const LoginPage = () => {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [role, setRole] = useState<"commander" | "admin">("commander");
  const [isLoading, setIsLoading] = useState(false);

  /* ✅ FIXED LOGIN LOGIC (ONLY THIS PART CHANGED) */
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const valid = VALID_CREDS[role];

    setTimeout(() => {
      setIsLoading(false);

      if (
        credentials.username === valid.username &&
        credentials.password === valid.password
      ) {
        useAuthStore.getState().login(role);
        navigate("/dashboard");
      } else {
        alert("Invalid credentials");
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 tactical-grid opacity-20" />
        <div className="relative z-10 flex flex-col justify-center items-center w-full p-12">
          <SangamLogo size="lg" className="mb-8" />
          <h2 className="text-2xl font-bold text-center mb-4">
            Secure Command & Control
          </h2>
          <p className="text-muted-foreground text-center max-w-md">
            Access the SANGAM command center for real-time asset monitoring,
            threat detection, and operational intelligence.
          </p>

          <div className="mt-12 flex items-center gap-2 text-sm text-muted-foreground">
            <Lock className="w-4 h-4" />
            256-bit AES Encrypted Connection
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <SangamLogo size="md" />
          </div>

          <div className="card-tactical p-8">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold mb-2">Command Login</h1>
              <p className="text-sm text-muted-foreground">
                Authorized personnel only. All access is logged.
              </p>
            </div>

            {/* Security Warning */}
            <div className="bg-status-warning/10 border border-status-warning/30 rounded-md p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-status-warning flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-status-warning">Security Notice</p>
                  <p className="text-muted-foreground">
                    Unauthorized access attempts are monitored and prosecuted under the Official Secrets Act.
                  </p>
                </div>
              </div>
            </div>

            {/* Role Selection */}
            <div className="mb-6">
              <Label className="text-sm font-medium mb-3 block">Access Level</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("commander")}
                  className={`p-4 rounded-md border transition-all ${
                    role === "commander"
                      ? "border-accent bg-accent/10 text-foreground"
                      : "border-border bg-secondary/50 text-muted-foreground hover:border-accent/50"
                  }`}
                >
                  <Shield className="w-5 h-5 mx-auto mb-2" />
                  <span className="text-sm font-medium">Commander</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("admin")}
                  className={`p-4 rounded-md border transition-all ${
                    role === "admin"
                      ? "border-accent bg-accent/10 text-foreground"
                      : "border-border bg-secondary/50 text-muted-foreground hover:border-accent/50"
                  }`}
                >
                  <User className="w-5 h-5 mx-auto mb-2" />
                  <span className="text-sm font-medium">Admin</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="username" className="text-sm font-medium">
                  Service ID
                </Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your service ID"
                  value={credentials.username}
                  onChange={(e) =>
                    setCredentials({ ...credentials, username: e.target.value })
                  }
                  className="mt-1.5 bg-input border-border"
                />
              </div>

              <div>
                <Label htmlFor="password" className="text-sm font-medium">
                  Access Code
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your access code"
                  value={credentials.password}
                  onChange={(e) =>
                    setCredentials({ ...credentials, password: e.target.value })
                  }
                  className="mt-1.5 bg-input border-border"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin" />
                    Authenticating...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    Secure Login
                  </div>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs text-muted-foreground">
                Contact your commanding officer for access credentials
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            © 2026 SANGAM •
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

