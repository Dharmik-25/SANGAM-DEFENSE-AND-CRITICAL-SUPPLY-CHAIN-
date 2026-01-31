import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, Lock, Radio, Database, ChevronRight, Wifi, WifiOff } from "lucide-react";
import SangamLogo from "@/components/SangamLogo";

const features = [
  {
    icon: Shield,
    title: "Tamper Detection",
    description: "Real-time detection of unauthorized access or modifications to critical assets.",
  },
  {
    icon: WifiOff,
    title: "Disconnected Operations",
    description: "Full functionality in air-gapped and offline environments with secure sync.",
  },
  {
    icon: Lock,
    title: "Cryptographic Integrity",
    description: "Military-grade encryption ensuring chain of custody and data authenticity.",
  },
  {
    icon: Database,
    title: "Forensic Audit Trail",
    description: "Complete event logging for post-incident analysis and accountability.",
  },
];

const stats = [
  { value: "99.99%", label: "Uptime" },
  { value: "< 50ms", label: "Detection Latency" },
  { value: "AES-256", label: "Encryption" },
  { value: "24/7", label: "Monitoring" },
];

export const HomePage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-gradient min-h-[90vh] flex items-center relative overflow-hidden">
        <div className="absolute inset-0 tactical-grid opacity-30" />
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="max-w-4xl mx-auto text-center animate-fade-in">
            <div className="flex justify-center mb-8">
              <SangamLogo size="lg" showText={false} />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              <span className="text-sangam-saffron">Secure</span> Command & Control
              <br />
              <span className="text-foreground">for National Defence</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              SANGAM is a secure asset tracking and tamper-detection system designed for 
              defence and mission-critical operations in disconnected environments.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/about">
                <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2 font-semibold">
                  Learn More
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="border-accent/50 hover:bg-accent/10 gap-2">
                  <Lock className="w-4 h-4" />
                  Command Access
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-secondary/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-accent mb-2">{stat.value}</div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Mission-Critical <span className="text-accent">Capabilities</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Built for the most demanding operational environments where failure is not an option.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card-tactical p-6 hover:border-accent/50 transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-secondary/30 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
              <Radio className="w-4 h-4" />
              Authorized Personnel Only
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Access Command Center?
            </h2>
            <p className="text-muted-foreground mb-8">
              SANGAM command access is restricted to authorized defence personnel. 
              Contact your commanding officer for credentials.
            </p>
            <Link to="/login">
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2">
                <Lock className="w-4 h-4" />
                Secure Login
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
