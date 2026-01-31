import { Shield, Lock, Layers, Eye, Database, Radio } from "lucide-react";

const pillars = [
  {
    icon: Shield,
    title: "Defence-Grade Security",
    description: "Built from the ground up with military security standards. Every component undergoes rigorous security audits and penetration testing.",
  },
  {
    icon: Lock,
    title: "Zero-Trust Architecture",
    description: "No implicit trust. Every access request is verified, authenticated, and authorized regardless of network location.",
  },
  {
    icon: Layers,
    title: "Distributed Resilience",
    description: "Designed to operate across distributed nodes with no single point of failure. Automatic failover ensures continuous operations.",
  },
  {
    icon: Eye,
    title: "Complete Visibility",
    description: "Real-time monitoring and forensic capabilities provide commanders with full situational awareness across all assets.",
  },
];

export const AboutPage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="hero-gradient py-24 relative overflow-hidden">
        <div className="absolute inset-0 tactical-grid opacity-20" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
              <Database className="w-4 h-4" />
              Platform Overview
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              What is <span className="text-accent">SANGAM</span>?
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              SANGAM (Secure Asset Network for Governance and Asset Management) is India's 
              indigenous secure command and control platform designed for defence operations 
              and critical national infrastructure.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="py-20 bg-secondary/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="accent-border-left pl-6">
              <h2 className="text-2xl md:text-3xl font-bold mb-4">Our Mission</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                To provide Indian defence forces and critical infrastructure operators with a 
                sovereign, secure, and resilient platform for asset tracking, tamper detection, 
                and command-level situational awareness — even in the most challenging 
                disconnected environments.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Core <span className="text-accent">Pillars</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              SANGAM is built on four foundational principles that ensure mission success.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {pillars.map((pillar, index) => (
              <div
                key={index}
                className="card-tactical p-8 hover:border-accent/50 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-lg bg-accent/10 flex items-center justify-center mb-6">
                  <pillar.icon className="w-7 h-7 text-accent" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{pillar.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sovereign Technology */}
      <section className="py-24 bg-secondary/30 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sangam-green/20 text-sangam-green text-sm font-medium mb-6">
              <Radio className="w-4 h-4" />
              Made in India
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Sovereign Technology Stack
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              SANGAM is developed entirely within India using indigenous cryptographic 
              standards and security protocols. No foreign dependencies. No backdoors. 
              Complete national control over critical defence infrastructure.
            </p>
            <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-sangam-saffron mb-1">100%</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Indigenous</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-foreground mb-1">DRDO</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Certified</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-sangam-green mb-1">MoD</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Approved</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
