import { Anchor, Building2, Plane, Shield, Truck, Radio, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const useCases = [
  {
    icon: Shield,
    title: "Military Armament Tracking",
    description: "Real-time tracking and tamper detection for weapons, ammunition, and sensitive military equipment across bases and field operations.",
    features: ["Chain of custody verification", "Unauthorized access alerts", "Movement tracking"],
    color: "sangam-saffron",
  },
  {
    icon: Plane,
    title: "Aerospace Asset Management",
    description: "Monitor aircraft components, avionics systems, and maintenance equipment with cryptographic integrity verification.",
    features: ["Component authenticity", "Maintenance logging", "Flight readiness status"],
    color: "foreground",
  },
  {
    icon: Anchor,
    title: "Naval Operations",
    description: "Secure asset tracking for vessels, submarines, and maritime infrastructure in disconnected maritime environments.",
    features: ["Underwater operations support", "Port security integration", "Fleet coordination"],
    color: "sangam-green",
  },
  {
    icon: Building2,
    title: "Critical Infrastructure",
    description: "Protection for power grids, nuclear facilities, and other critical national infrastructure against tampering and sabotage.",
    features: ["SCADA integration", "Physical security", "Incident response"],
    color: "accent",
  },
  {
    icon: Truck,
    title: "Logistics & Supply Chain",
    description: "End-to-end visibility and security for defence supply chains, from manufacturing to field deployment.",
    features: ["Route verification", "Tampering detection", "Delivery confirmation"],
    color: "status-online",
  },
  {
    icon: Radio,
    title: "Communication Equipment",
    description: "Secure management of encrypted communication devices, ensuring they haven't been compromised or cloned.",
    features: ["Device authentication", "Key management", "Secure decommissioning"],
    color: "alert-info",
  },
];

export const UseCasesPage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="hero-gradient py-24 relative overflow-hidden">
        <div className="absolute inset-0 tactical-grid opacity-20" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
              <Shield className="w-4 h-4" />
              Deployment Scenarios
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Use <span className="text-accent">Cases</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              SANGAM protects India's most critical assets across land, sea, air, 
              and critical national infrastructure.
            </p>
          </div>
        </div>
      </section>

      {/* Use Cases Grid */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {useCases.map((useCase, index) => (
              <div
                key={index}
                className="card-tactical p-6 hover:border-accent/50 transition-all duration-300 group flex flex-col"
              >
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
                  <useCase.icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold mb-3">{useCase.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 flex-1">{useCase.description}</p>
                <div className="space-y-2">
                  {useCase.features.map((feature, fIndex) => (
                    <div key={fIndex} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <div className="w-1 h-1 rounded-full bg-accent" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Deployment Stats */}
      <section className="py-20 bg-secondary/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-sangam-saffron mb-2">50K+</div>
              <div className="text-sm text-muted-foreground">Assets Monitored</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-foreground mb-2">200+</div>
              <div className="text-sm text-muted-foreground">Installations</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-sangam-green mb-2">15</div>
              <div className="text-sm text-muted-foreground">Commands</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-accent mb-2">3</div>
              <div className="text-sm text-muted-foreground">Armed Forces</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready for Your <span className="text-accent">Mission</span>?
            </h2>
            <p className="text-muted-foreground mb-8">
              SANGAM is designed to adapt to your specific operational requirements. 
              Contact defence procurement for deployment consultation.
            </p>
            <Link to="/login">
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2">
                Access Command Portal
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default UseCasesPage;
