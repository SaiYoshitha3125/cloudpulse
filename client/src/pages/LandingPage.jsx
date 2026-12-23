import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Server,
  Shield,
  Sliders,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';

const consoleModes = {
  nominal: {
    label: 'Nominal',
    load: 28,
    alerts: 0,
    packetText: 'All 4 microservices passing health checks · p99 latency 42ms',
    serviceStates: {
      auth: 'operational',
      billing: 'operational',
      ingest: 'operational',
      worker: 'operational',
    },
  },
  degraded: {
    label: 'Traffic Spike',
    load: 64,
    alerts: 2,
    packetText: 'Billing & Webhooks queue depth rising · Auto-assigned to Marcus Chen',
    serviceStates: {
      auth: 'operational',
      billing: 'degraded',
      ingest: 'operational',
      worker: 'degraded',
    },
  },
  critical: {
    label: 'Incident Active',
    load: 92,
    alerts: 4,
    packetText: 'CRITICAL: Worker Redis pool exhausted · Incident INC-5BB502 in Investigating',
    serviceStates: {
      auth: 'operational',
      billing: 'degraded',
      ingest: 'operational',
      worker: 'down',
    },
  },
};

const keywords = ['MERN Stack', 'JWT + RBAC', 'Recharts', 'REST API', 'Audit Trail', 'Bauhaus'];

const paletteSwatches = [
  { hex: '#1A1918', label: 'Ink' },
  { hex: '#4A4742', label: 'Charcoal' },
  { hex: '#78736B', label: 'Slate' },
  { hex: '#B5AEA2', label: 'Taupe' },
  { hex: '#D6D0C4', label: 'Sand' },
  { hex: '#F4F1EA', label: 'Paper', border: true },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [modeKey, setModeKey] = useState('degraded');
  const [paused, setPaused] = useState(false);

  const mode = consoleModes[modeKey];

  const cycleMode = () => {
    setModeKey((prev) =>
      prev === 'nominal' ? 'degraded' : prev === 'degraded' ? 'critical' : 'nominal'
    );
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#1A1918] flex flex-col">
      {/* Top Minimal Architectural Bar */}
      <header className="border-b border-[#D6D0C4] bg-[#F4F1EA]/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1A1918]" />
            <span className="text-sm font-bold tracking-tight">cloudpulse</span>
            <span className="hidden sm:inline text-[11px] uppercase tracking-[0.2em] text-[#6E6A63] ml-2">
              v1.0
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs uppercase tracking-[0.15em] text-[#6E6A63]">
            <a href="#console" className="hover:text-[#1A1918] transition-colors">
              Simulator
            </a>
            <a href="#system" className="hover:text-[#1A1918] transition-colors">
              System
            </a>
            <a href="#architecture" className="hover:text-[#1A1918] transition-colors">
              Architecture
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="sm">
                  Open Dashboard
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-xs font-medium text-[#1A1918] hover:bg-[#EAE5DC] px-3.5 py-1.5 rounded-full transition-colors"
                >
                  Sign in
                </Link>
                <Link to="/register">
                  <Button size="sm">
                    Get Started
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-12 space-y-10">
        {/* Editorial Concept Header (inspired by reference top section) */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-7 space-y-3">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1A1918]">
              cloudpulse
            </h1>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6E6A63]">
              CONCEPT DESIGN · DEVOPS INCIDENT OPS
            </p>
            <p className="text-sm sm:text-base text-[#4A4742] pt-1 max-w-lg">
              Monitor every microservice. Triage before impact. Resolve with a complete audit trail.
            </p>
            <div className="w-10 h-px bg-[#1A1918] pt-1" />
          </div>

          <div className="md:col-span-5 md:pl-8 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6E6A63]">
              CONCEPT
            </p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#4A4742]">
              <li>• Dynamic MongoDB analytics &amp; Recharts trend tracking.</li>
              <li>• Structured lifecycle: Open → Investigating → Resolved.</li>
              <li>• Role-based access control for Admins &amp; Engineers.</li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                <Button size="sm">
                  {isAuthenticated ? 'Go to Dashboard' : 'Launch Workspace'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
              {!isAuthenticated && (
                <Link to="/login">
                  <Button variant="secondary" size="sm">
                    Demo Sign In
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Centerpiece Interactive Device Frame (inspired by phone bezel skyline) */}
        <section id="console" className="space-y-3">
          <div className="bg-[#1A1918] rounded-[2.25rem] p-3 sm:p-4 shadow-xl border-4 border-[#2C2A27]">
            <div className="bg-[#F4F1EA] rounded-[1.6rem] overflow-hidden border border-[#D6D0C4] relative">
              {/* Top HUD inside device */}
              <div className="px-5 sm:px-7 pt-5 pb-3 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6E6A63]">
                    SYSTEM LOAD
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-36 sm:w-44 h-3 rounded-full border border-[#1A1918] bg-[#FAF8F4] overflow-hidden p-0.5">
                      <div
                        className="h-full rounded-full bg-[#1A1918] transition-all duration-500"
                        style={{ width: `${mode.load}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold font-mono text-[#1A1918]">
                      {mode.load}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={cycleMode}
                    className="px-3.5 py-1.5 rounded-full bg-[#1A1918] text-[#F4F1EA] text-[11px] font-medium hover:bg-[#33312E] transition cursor-pointer"
                  >
                    Simulate: {mode.label}
                  </button>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAE5DC] border border-[#D6D0C4] text-xs font-semibold">
                    <AlertOctagon className="w-3.5 h-3.5 text-[#1A1918]" />
                    <span>× {mode.alerts}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    title={paused ? 'Resume telemetry' : 'Pause telemetry'}
                    className="p-1.5 rounded-full border border-[#D6D0C4] bg-[#FAF8F4] text-[#1A1918] hover:bg-[#EAE5DC] cursor-pointer"
                  >
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Architectural Bauhaus Service Skyline SVG */}
              <div className="relative h-56 sm:h-64 w-full px-4 sm:px-8 flex flex-col justify-end">
                {/* Live Telemetry Banner */}
                <div className="mb-4 flex items-center gap-2 text-xs text-[#4A4742] bg-[#FAF8F4]/90 border border-[#D6D0C4] rounded-full px-3.5 py-1.5 w-fit">
                  <Radio className={`w-3.5 h-3.5 ${paused ? '' : 'animate-pulse'}`} />
                  <span className="font-mono text-[11px]">{mode.packetText}</span>
                </div>

                {/* Skyline Buildings = Microservices */}
                <div className="grid grid-cols-4 gap-3 sm:gap-5 items-end h-36">
                  {[
                    { key: 'auth', name: 'AUTH API', height: 'h-28', tone: 'bg-[#1A1918] text-[#F4F1EA]' },
                    { key: 'billing', name: 'BILLING', height: 'h-32', tone: 'bg-[#4A4742] text-[#F4F1EA]' },
                    { key: 'ingest', name: 'INGESTOR', height: 'h-24', tone: 'bg-[#8A847C] text-[#F4F1EA]' },
                    { key: 'worker', name: 'WORKER', height: 'h-36', tone: 'bg-[#C9C2B6] text-[#1A1918]' },
                  ].map((svc) => {
                    const st = mode.serviceStates[svc.key];
                    const dotClass =
                      st === 'operational'
                        ? 'bg-[#22C55E]'
                        : st === 'degraded'
                        ? 'bg-[#F59E0B]'
                        : 'bg-[#EF4444]';
                    return (
                      <div
                        key={svc.key}
                        onClick={cycleMode}
                        className={`${svc.height} ${svc.tone} rounded-t-lg p-3 flex flex-col justify-between cursor-pointer hover:opacity-95 transition-all border-t-2 border-x border-[#1A1918]/20`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold tracking-[0.15em]">
                            {svc.name}
                          </span>
                          <span className={`w-2 h-2 rounded-full ${dotClass}`} />
                        </div>
                        {/* Bauhaus window grid */}
                        <div className="grid grid-cols-3 gap-1 opacity-25">
                          {Array.from({ length: 6 }).map((_, i) => (
                            <span key={i} className="h-2 bg-current rounded-xs" />
                          ))}
                        </div>
                        <span className="text-[10px] uppercase tracking-wider opacity-80">
                          {st}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[#6E6A63] text-center">
            Interactive concept preview — click &ldquo;Simulate&rdquo; or any service block to
            test load and incident states.
          </p>
        </section>

        {/* Row 1: 3-Column Architectural Spec Grid (SYSTEM | SERVICE STATE | SEVERITY) */}
        <section
          id="system"
          className="border-t border-[#D6D0C4] pt-8 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 md:divide-x md:divide-[#D6D0C4]"
        >
          {/* SYSTEM */}
          <div className="md:pr-8 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6A63]">
              SYSTEM
            </p>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { icon: Activity, label: 'Detect' },
                { icon: Sliders, label: 'Triage' },
                { icon: CheckCircle2, label: 'Resolve' },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.label} className="space-y-2">
                    <div className="mx-auto w-11 h-11 rounded-xl bg-[#FAF8F4] border border-[#D6D0C4] flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#1A1918]" />
                    </div>
                    <p className="text-xs font-medium text-[#4A4742]">{step.label}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SERVICE STATE */}
          <div className="md:px-8 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6A63]">
              SERVICE STATE
            </p>
            <div className="flex items-center justify-between gap-2 text-center pt-1">
              {[
                { label: 'Operational', dot: 'bg-[#22C55E]', size: 'w-7 h-7' },
                { label: 'Degraded', dot: 'bg-[#F59E0B]', size: 'w-8 h-8' },
                { label: 'Down', dot: 'bg-[#EF4444]', size: 'w-9 h-9' },
              ].map((st, idx) => (
                <div key={st.label} className="flex items-center gap-2">
                  <div className="space-y-2">
                    <div
                      className={`mx-auto ${st.size} rounded-full bg-[#FAF8F4] border border-[#1A1918] flex items-center justify-center`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${st.dot}`} />
                    </div>
                    <p className="text-xs font-medium text-[#4A4742]">{st.label}</p>
                  </div>
                  {idx < 2 && <span className="text-[#8A847C] text-sm mb-5">→</span>}
                </div>
              ))}
            </div>
          </div>

          {/* SEVERITY */}
          <div className="md:pl-8 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6A63]">
              SEVERITY TIERS
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {[
                { label: 'Critical', cls: 'bg-[#1A1918] text-[#F4F1EA]' },
                { label: 'High', cls: 'bg-[#4A4742] text-[#F4F1EA]' },
                { label: 'Medium', cls: 'bg-[#DED8CC] text-[#1A1918]' },
                { label: 'Low', cls: 'bg-[#FAF8F4] text-[#6E6A63] border border-[#D6D0C4]' },
              ].map((sev) => (
                <div
                  key={sev.label}
                  className={`px-3 py-2 rounded-lg text-xs font-medium text-center ${sev.cls}`}
                >
                  {sev.label}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Row 2: 2-Column Architectural Spec Grid (SLA GAUGE | KEYWORDS & COLOR PALETTE) */}
        <section className="border-t border-[#D6D0C4] pt-8 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-0 md:divide-x md:divide-[#D6D0C4]">
          <div className="md:col-span-5 md:pr-8 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6A63]">
              LOAD &amp; ESCALATION GAUGE
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { pct: '20%', w: '20%' },
                { pct: '50%', w: '50%' },
                { pct: '100%', w: '100%' },
              ].map((g, idx) => (
                <div key={g.pct} className="flex items-center gap-2 flex-1">
                  <div className="w-full space-y-1.5">
                    <div className="h-3 rounded-full border border-[#1A1918] bg-[#FAF8F4] p-0.5">
                      <div
                        className="h-full rounded-full bg-[#1A1918]"
                        style={{ width: g.w }}
                      />
                    </div>
                    <p className="text-[11px] font-mono text-[#6E6A63]">{g.pct}</p>
                  </div>
                  {idx < 2 && <span className="text-[#8A847C] text-xs mb-4">→</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-7 md:pl-8 space-y-5">
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6A63]">
                KEYWORDS
              </p>
              <div className="flex flex-wrap gap-2">
                {keywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-3 py-1 rounded-full bg-[#FAF8F4] border border-[#D6D0C4] text-xs text-[#4A4742]"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6A63]">
                COLOR PALETTE
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {paletteSwatches.map((sw) => (
                  <div key={sw.hex} className="flex items-center gap-1.5">
                    <span
                      className={`w-6 h-6 rounded-full ${
                        sw.border ? 'border border-[#1A1918]' : ''
                      }`}
                      style={{ backgroundColor: sw.hex }}
                      title={sw.hex}
                    />
                    <span className="text-[11px] font-mono text-[#6E6A63]">{sw.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Architecture & Platform Modules Section */}
        <section id="architecture" className="border-t border-[#D6D0C4] pt-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6A63]">
                PLATFORM MODULES
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1A1918] mt-1">
                Full-Stack Architecture &amp; Capabilities
              </h2>
            </div>
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="text-xs font-semibold text-[#1A1918] hover:underline inline-flex items-center gap-1"
            >
              Explore live workspace <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Activity,
                title: 'Analytics Dashboard',
                detail:
                  'Live MongoDB aggregations for open, critical, and resolved incidents with 7d/14d/30d Recharts trends.',
              },
              {
                icon: AlertOctagon,
                title: 'Incident Lifecycle',
                detail:
                  'Full CRUD, multi-filter search, pagination, automatic resolvedAt tracking, and persistent activity logs.',
              },
              {
                icon: Server,
                title: 'Service Registry',
                detail:
                  'Track production, staging, and development services with referential integrity before deletion.',
              },
              {
                icon: Shield,
                title: 'RBAC & Notifications',
                detail:
                  'Admin and Engineer roles enforced via Express JWT middleware, plus real-time assignment notifications.',
              },
            ].map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.title}
                  className="bg-[#FAF8F4] border border-[#D6D0C4] rounded-2xl p-5 space-y-2.5"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#EAE5DC] flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#1A1918]" />
                  </div>
                  <h3 className="text-sm font-bold text-[#1A1918]">{mod.title}</h3>
                  <p className="text-xs text-[#6E6A63] leading-relaxed">{mod.detail}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#D6D0C4] py-6 px-4 sm:px-8 bg-[#EAE5DC]/50">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E6A63]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#1A1918]" />
            <span className="font-semibold text-[#1A1918]">cloudpulse</span>
            <span>· DevOps Incident Management &amp; Service Monitoring</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-[#1A1918]">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-[#1A1918]">
              Register
            </Link>
            <Link to="/dashboard" className="hover:text-[#1A1918]">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
