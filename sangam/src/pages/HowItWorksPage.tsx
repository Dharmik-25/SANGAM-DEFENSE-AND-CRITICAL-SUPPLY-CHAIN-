import { ArrowRight, CheckCircle2, Cpu, HardDrive, Lock, Radio, Server, Shield, Wifi, WifiOff } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Asset Registration",
    description: "Assets are registered with cryptographic identities. Each asset receives a unique secure token that binds its physical and digital identity.",
    icon: HardDrive,
  },
  {
    number: "02",
    title: "Tamper-Proof Sealing",
    description: "Hardware security modules create an immutable baseline. Any physical or digital modification triggers immediate detection.",
    icon: Lock,
  },
  {
    number: "03",
    title: "Continuous Monitoring",
    description: "Assets continuously report their status through secure channels. Anomalies are detected in real-time using behavioral analysis.",
    icon: Radio,
  },
  {
    number: "04",
    title: "Command Alerting",
    description: "Critical events are immediately escalated to command centers. Commanders receive actionable intelligence for rapid response.",
    icon: Shield,
  },
];

const capabilities = [
  "Offline-first architecture with secure sync",
  "Cryptographic chain of custody verification",
  "Real-time tamper and intrusion detection",
  "Forensic event logging and replay",
  "Multi-level access control (Commander, Admin)",
  "Air-gapped deployment support",
  "Distributed mesh networking",
  "End-to-end encrypted communications",
];

export const HowItWorksPage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="hero-gradient py-24 relative overflow-hidden">
        <div className="absolute inset-0 tactical-grid opacity-20" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
              <Cpu className="w-4 h-4" />
              Technical Architecture
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              How <span className="text-accent">SANGAM</span> Works
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              A multi-layered security architecture ensuring asset integrity 
              from field deployment to command center visibility.
            </p>
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="space-y-8">
              {steps.map((step, index) => (
                <div
                  key={index}
                  className="flex gap-6 md:gap-10 items-start"
                >
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center">
                      <step.icon className="w-8 h-8 text-accent" />
                    </div>
                    {index < steps.length - 1 && (
                      <div className="w-px h-16 bg-gradient-to-b from-accent/50 to-transparent mx-auto mt-4" />
                    )}
                  </div>
                  <div className="flex-1 pb-8">
                    <div className="flex items-center gap-4 mb-3">
                      <span className="text-sm font-mono text-accent">{step.number}</span>
                      <h3 className="text-xl md:text-2xl font-bold">{step.title}</h3>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Offline-First Architecture */}
      <section className="py-24 bg-secondary/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
                  <WifiOff className="w-4 h-4" />
                  Disconnected Operations
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-6">
                  Built for <span className="text-accent">Air-Gapped</span> Environments
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-8">
                  SANGAM operates seamlessly in environments with no network connectivity. 
                  Field units maintain full functionality and sync securely when 
                  connection is restored.
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Wifi className="w-4 h-4 text-status-online" />
                    <span>Online Mode</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  <div className="flex items-center gap-2 text-sm">
                    <WifiOff className="w-4 h-4 text-status-warning" />
                    <span>Offline Mode</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  <div className="flex items-center gap-2 text-sm">
                    <Wifi className="w-4 h-4 text-status-online" />
                    <span>Secure Sync</span>
                  </div>
                </div>
              </div>
              <div className="card-tactical p-8">
                <h3 className="text-lg font-semibold mb-6">Core Capabilities</h3>
                <div className="space-y-3">
                  {capabilities.map((capability, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-sangam-green flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-muted-foreground">{capability}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Diagram Placeholder */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Layered Security <span className="text-accent">Architecture</span>
            </h2>
            <p className="text-muted-foreground mb-12">
              Defense-in-depth approach with multiple security layers protecting critical assets.
            </p>
            
            {/* Simple visual representation */}
            <div className="space-y-4">
              {["Command Layer", "Network Layer", "Application Layer", "Hardware Layer"].map((layer, index) => (
                <div 
                  key={index}
                  className="card-tactical p-4 flex items-center justify-between"
                  style={{ opacity: 1 - (index * 0.15) }}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded bg-accent/20 flex items-center justify-center text-sm font-mono text-accent">
                      {4 - index}
                    </div>
                    <span className="font-medium">{layer}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-status-online" />
                    <span className="text-sm text-muted-foreground">Secured</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HowItWorksPage;
