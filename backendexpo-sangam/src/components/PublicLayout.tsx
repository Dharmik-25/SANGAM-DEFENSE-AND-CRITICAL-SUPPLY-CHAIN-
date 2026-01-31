import { Outlet } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import { Link } from "react-router-dom";

export const PublicLayout = () => {
  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <main className="pt-16">
        <Outlet />
      </main>
      <footer className="border-t border-border/50 bg-secondary/30">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <h3 className="text-lg font-bold mb-2">
                <span className="text-sangam-saffron">SAN</span>
                <span className="text-foreground">GAM</span>
              </h3>
              <p className="text-sm text-muted-foreground max-w-md">
                A secure asset tracking and tamper-detection system designed for defence 
                and mission-critical operations in disconnected environments.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-4 text-foreground">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/about" className="hover:text-accent transition-colors">What is SANGAM</Link></li>
                <li><Link to="/how-it-works" className="hover:text-accent transition-colors">How It Works</Link></li>
                <li><Link to="/use-cases" className="hover:text-accent transition-colors">Use Cases</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-4 text-foreground">Access</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/login" className="hover:text-accent transition-colors">Command Login</Link></li>
                <li><span className="text-muted-foreground/50">Documentation</span></li>
                <li><span className="text-muted-foreground/50">Support</span></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-border/50 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-muted-foreground">
              © 2026 SANGAM. 
            </p>
            <p className="text-xs text-muted-foreground">
              Classified System • Authorized Access Only
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
