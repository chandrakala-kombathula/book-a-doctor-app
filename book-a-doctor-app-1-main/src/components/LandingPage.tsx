import React, { useState, useEffect, useRef } from "react";
import { 
  Heart, Brain, User, Calendar, Activity, Star, Clock, 
  Search, Shield, Video, Sparkles, ChevronRight, Stethoscope, Eye, Smile, AlertCircle
} from "lucide-react";
import { motion } from "motion/react";
import { Doctor } from "../types";

interface LandingPageProps {
  doctors: Doctor[];
  onNavigate: (page: string, params?: any) => void;
  currentUser: any;
  onLogout: () => void;
}

export default function LandingPage({ doctors, onNavigate, currentUser, onLogout }: LandingPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // AuraAI states
  const [symptomsInput, setSymptomsInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState("");
  const [aiResult, setAiResult] = useState<{
    disclaimer: string;
    suspectedSpecialties: string[];
    explanation: string;
    precautions: string[];
  } | null>(null);

  const handleAnalyzeSymptoms = async () => {
    setIsAnalyzing(true);
    setAnalyzeError("");
    setAiResult(null);

    try {
      const res = await fetch("/api/ai/symptom-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms: symptomsInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setAiResult(data);
    } catch (err: any) {
      setAnalyzeError(err.message || "Something went wrong during clinical analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // WebGL or 2D Fluid Gradient Background simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (canvas) {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      }
    };
    window.addEventListener("resize", handleResize);

    // Liquid gradient particles simulation
    const particles = Array.from({ length: 4 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 1.5,
      vy: (Math.random() - 0.5) * 1.5,
      radius: Math.min(width, height) * (0.3 + Math.random() * 0.2),
      color: i === 0 
        ? "rgba(37, 99, 235, 0.04)" // Primary Blue
        : i === 1 
          ? "rgba(79, 70, 229, 0.03)" // Secondary Indigo
          : i === 2 
            ? "rgba(13, 148, 136, 0.03)" // Tertiary Teal
            : "rgba(14, 165, 233, 0.02)"
    }));

    const render = () => {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, width, height);

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off walls
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Draw soft radiant gradient
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, "rgba(248, 250, 252, 0)");

        ctx.beginPath();
        ctx.fillStyle = grad;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const approvedDoctors = doctors.filter(d => d.isApproved);

  const specialties = [
    { name: "Cardiology", icon: Heart, desc: "Heart & cardiovascular care", color: "text-primary" },
    { name: "Neurology", icon: Brain, desc: "Brain & nervous system", color: "text-secondary" },
    { name: "Pediatrics", icon: Smile, desc: "Child health & wellness", color: "text-tertiary" },
    { name: "Dermatology", icon: Stethoscope, desc: "Skin & cosmetic wellness", color: "text-primary" },
    { name: "Ophthalmology", icon: Eye, desc: "Advanced vision diagnostics", color: "text-secondary" },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate("doctor-listing", { search: searchQuery, specialty: selectedSpecialty });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-surface text-on-surface">
      {/* Background canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 -z-10 w-full h-full pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-50 w-full px-6 md:px-12 h-20 bg-surface/40 backdrop-blur-xl border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate("landing")}>
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-lg shadow-primary/20">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-display text-2xl font-bold text-primary tracking-tight">AuraHealth</span>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          <button onClick={() => onNavigate("landing")} className="text-primary border-b-2 border-primary pb-1 font-medium text-sm transition-all">Home</button>
          <button onClick={() => onNavigate("doctor-listing")} className="text-on-surface-variant hover:text-primary font-medium text-sm transition-all">Find Doctors</button>
          <button onClick={() => onNavigate("landing")} className="text-on-surface-variant hover:text-primary font-medium text-sm transition-all">Services</button>
          {currentUser && (
            <button 
              onClick={() => {
                if (currentUser.role === "patient") onNavigate("patient-dashboard");
                else if (currentUser.role === "doctor") onNavigate("doctor-dashboard");
                else if (currentUser.role === "admin") onNavigate("admin-dashboard");
              }} 
              className="text-on-surface-variant hover:text-primary font-medium text-sm transition-all"
            >
              My Dashboard
            </button>
          )}
        </nav>

        <div className="flex items-center gap-4">
          {currentUser ? (
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline-block text-sm text-on-surface-variant">Hello, <span className="text-on-surface font-semibold">{currentUser.name}</span></span>
              <button 
                onClick={() => {
                  if (currentUser.role === "patient") onNavigate("patient-dashboard");
                  else if (currentUser.role === "doctor") onNavigate("doctor-dashboard");
                  else if (currentUser.role === "admin") onNavigate("admin-dashboard");
                }}
                className="px-5 py-2 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 rounded-full font-semibold text-xs transition-all cursor-pointer"
              >
                Dashboard
              </button>
              <button onClick={onLogout} className="text-xs text-on-surface-variant hover:text-error transition-colors cursor-pointer">Sign Out</button>
            </div>
          ) : (
            <button 
              onClick={() => onNavigate("auth")} 
              className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-full font-bold text-xs hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 cursor-pointer"
            >
              Sign In / Register
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 md:px-12 py-16 md:py-24 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Clinical Serenity Platform
          </div>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.1] tracking-tight text-on-surface">
            Your Health, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-tertiary to-secondary">Redefined.</span>
          </h1>

          <p className="text-on-surface-variant text-base sm:text-lg max-w-xl leading-relaxed">
            Experience clinical medical excellence through a lens of technological serenity. Connect with leading certified specialists in seconds via our glass-integrated appointment suite.
          </p>

          <form onSubmit={handleSearch} className="glass-panel p-4 rounded-3xl border border-white/10 max-w-2xl shadow-2xl flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-full relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-primary w-5 h-5" />
              <input 
                type="text" 
                placeholder="Search specialty, bio, or doctor name..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface-container-low/40 border-none rounded-2xl py-3.5 pl-12 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:ring-1 focus:ring-primary focus:bg-surface-container-low/70 transition-all outline-none"
              />
            </div>
            
            <div className="w-full sm:w-auto flex gap-4">
              <select 
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full sm:w-44 bg-surface-container-low/40 border-none rounded-2xl py-3.5 px-4 text-sm text-on-surface focus:ring-1 focus:ring-primary transition-all outline-none"
              >
                <option value="">All Specialties</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Neurology">Neurology</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Dermatology">Dermatology</option>
              </select>

              <button 
                type="submit"
                className="bg-primary hover:brightness-110 active:scale-95 text-on-primary font-bold px-8 py-3.5 rounded-2xl shadow-lg shadow-primary/25 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
              >
                Search
              </button>
            </div>
          </form>

          <div className="flex flex-wrap gap-2 pt-2">
            {["Cardiology", "Neurology", "Pediatrics", "Dermatology"].map(s => (
              <button 
                key={s} 
                onClick={() => onNavigate("doctor-listing", { specialty: s })}
                className="px-4 py-1.5 rounded-full bg-surface-container-low/30 hover:bg-surface-container-low/80 text-xs text-primary border border-primary/20 transition-all cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Visual Collage */}
        <div className="lg:col-span-5 relative flex justify-center items-center h-[450px]">
          <div className="relative w-72 sm:w-80 aspect-[4/5] rounded-[40px] overflow-hidden border border-white/20 shadow-2xl animate-float">
            <img 
              className="w-full h-full object-cover select-none" 
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=600&h=750"
              alt="Medical specialist female professional"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent"></div>
          </div>

          {/* Floating blur badges */}
          <div className="absolute top-12 -left-6 glass-panel p-4 rounded-2xl border border-primary/20 shadow-xl shadow-primary/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
              <Heart className="w-5 h-5 fill-primary" />
            </div>
            <div>
              <p className="text-xs font-bold text-on-surface">Cardio Aura</p>
              <p className="text-[10px] text-on-surface-variant">Optimal Vitals</p>
            </div>
          </div>

          <div className="absolute bottom-16 -right-6 glass-panel p-4 rounded-2xl border border-tertiary/20 shadow-xl shadow-tertiary/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary/20 flex items-center justify-center text-tertiary">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-on-surface">Telehealth Live</p>
              <p className="text-[10px] text-on-surface-variant">Active Connection</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-on-surface">Seamless Clinical Serenity</h2>
          <p className="text-on-surface-variant text-base max-w-2xl mx-auto">Advanced medical coordination and secure electronic tools designed for patient wellness.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="group relative glass-panel p-8 rounded-[32px] border border-white/5 hover:border-primary/40 transition-all duration-500 hover:-translate-y-1.5 overflow-hidden">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-primary/10 rounded-full blur-3xl transition-all group-hover:bg-primary/20"></div>
            <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Video className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-display text-xl font-bold text-on-surface mb-3">Instant Consultation</h3>
            <p className="text-on-surface-variant text-sm leading-relaxed">Connect securely with elite physicians within minutes via high-definition cloud video channels.</p>
          </div>

          <div className="group relative glass-panel p-8 rounded-[32px] border border-white/5 hover:border-tertiary/40 transition-all duration-500 hover:-translate-y-1.5 overflow-hidden">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-tertiary/10 rounded-full blur-3xl transition-all group-hover:bg-tertiary/20"></div>
            <div className="w-14 h-14 rounded-2xl bg-tertiary/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Sparkles className="w-7 h-7 text-tertiary" />
            </div>
            <h3 className="font-display text-xl font-bold text-on-surface mb-3">Digital Prescriptions</h3>
            <p className="text-on-surface-variant text-sm leading-relaxed">Encrypted e-prescriptions sent directly to your local pharmacy with live status tracking.</p>
          </div>

          <div className="group relative glass-panel p-8 rounded-[32px] border border-white/5 hover:border-secondary/40 transition-all duration-500 hover:-translate-y-1.5 overflow-hidden">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-secondary/10 rounded-full blur-3xl transition-all group-hover:bg-secondary/20"></div>
            <div className="w-14 h-14 rounded-2xl bg-secondary/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Shield className="w-7 h-7 text-secondary" />
            </div>
            <h3 className="font-display text-xl font-bold text-on-surface mb-3">Secure Records</h3>
            <p className="text-on-surface-variant text-sm leading-relaxed">Your medical documents and lab findings protected by state-of-the-art secure cryptography hashes.</p>
          </div>
        </div>
      </section>

      {/* Specialties Selector Grid */}
      <section className="py-16 bg-surface-container-low/20 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="mb-12">
            <h2 className="font-display text-2xl md:text-3xl font-bold">Search by Specialty</h2>
            <p className="text-on-surface-variant text-sm mt-2">Find a specialist aligned perfectly to your particular treatment pathway.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {specialties.map((s, idx) => {
              const IconComp = s.icon;
              return (
                <div 
                  key={idx} 
                  onClick={() => onNavigate("doctor-listing", { specialty: s.name })}
                  className="glass-card p-6 rounded-2xl flex flex-col items-center text-center cursor-pointer hover:border-primary/50 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-4 text-primary group-hover:bg-primary group-hover:text-on-primary transition-all duration-300">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-sm text-on-surface">{s.name}</h3>
                  <p className="text-[11px] text-on-surface-variant mt-1.5">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Doctor Showcase */}
      <section className="py-24 max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold">Top-Rated Specialists</h2>
            <p className="text-on-surface-variant text-sm mt-2">Our certified clinicians are vetted for medical excellence and care tranquility.</p>
          </div>
          <button 
            onClick={() => onNavigate("doctor-listing")}
            className="text-primary hover:text-primary/80 font-bold text-sm flex items-center gap-1 group cursor-pointer"
          >
            View All Doctors <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {approvedDoctors.slice(0, 4).map((doc, idx) => (
            <div 
              key={doc.id} 
              className="glass-card p-5 rounded-[32px] group relative flex flex-col cursor-pointer"
              onClick={() => onNavigate("doctor-profile", { doctorId: doc.id })}
            >
              <div className="relative mb-5 rounded-2xl overflow-hidden aspect-square border border-white/10">
                <img 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                  src={doc.avatar || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200&h=200"} 
                  alt={doc.name} 
                />
                <div className="absolute top-3 right-3 bg-surface/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] text-tertiary flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-tertiary text-tertiary" />
                  {doc.rating.toFixed(1)}
                </div>
              </div>

              <div className="space-y-1 flex-1">
                <h4 className="font-display font-bold text-base text-on-surface group-hover:text-primary transition-colors">{doc.name}</h4>
                <p className="text-xs text-primary font-medium tracking-wide uppercase">{doc.specialty}</p>
                <p className="text-[11px] text-on-surface-variant line-clamp-2 pt-2 leading-relaxed">{doc.bio}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between text-xs text-on-surface-variant">
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {doc.experience} Years Exp.</span>
                <span className="font-bold text-primary">${doc.rate} / hr</span>
              </div>

              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate("booking-flow", { doctorId: doc.id });
                }}
                className="w-full mt-5 py-3 rounded-2xl bg-primary text-on-primary font-bold text-xs hover:brightness-110 active:scale-95 transition-all shadow-md shadow-primary/15 cursor-pointer"
              >
                Book Appointment
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* AuraAI Clinical Symptom Analyzer Section with Gradients */}
      <section className="py-20 bg-gradient-to-b from-surface to-surface-dim relative overflow-hidden border-t border-slate-100">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_120%,rgba(37,99,235,0.06),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(13,148,136,0.04),transparent_50%)]" />

        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <div className="text-center mb-12 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-secondary" />
              Powered by AuraAI
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-on-surface">
              Instant Symptom Analyzer
            </h2>
            <p className="text-on-surface-variant text-sm max-w-xl mx-auto leading-relaxed">
              Describe your symptoms below. AuraAI will instantly analyze them using advanced clinical logic and match you with the right specialist.
            </p>
          </div>

          <div className="glass-panel p-6 md:p-8 rounded-[36px] border border-white/10 shadow-2xl bg-white/70 backdrop-blur-xl relative">
            <div className="absolute top-0 right-0 transform translate-x-1/3 -translate-y-1/3 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

            {/* Input Form */}
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider block">Describe what you are feeling</label>
                <textarea
                  className="w-full min-h-[100px] bg-white/40 border border-slate-200 focus:border-primary/50 focus:bg-white rounded-2xl p-4 text-sm text-on-surface outline-none transition-all placeholder:text-slate-400"
                  placeholder="Example: I have been experiencing a persistent dull headache behind my eyes for 3 days, accompanied by slight neck stiffness and sensitivity to bright light..."
                  value={symptomsInput}
                  onChange={(e) => setSymptomsInput(e.target.value)}
                />
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <span className="text-[11px] text-on-surface-variant/70 flex items-center gap-1.5 self-start sm:self-auto">
                  <Shield className="w-3.5 h-3.5 text-primary" />
                  Your entry is processed securely and anonymously.
                </span>

                <button
                  onClick={handleAnalyzeSymptoms}
                  disabled={isAnalyzing || !symptomsInput.trim()}
                  className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-primary via-secondary to-primary-container text-on-primary font-bold text-xs rounded-xl shadow-lg shadow-primary/20 hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Analyzing Vitals...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Analyze Symptoms
                    </>
                  )}
                </button>
              </div>

              {/* Error state */}
              {analyzeError && (
                <div className="p-4 bg-error-container text-on-error-container rounded-2xl border border-error/10 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{analyzeError}</span>
                </div>
              )}

              {/* Analysis Results Display */}
              {aiResult && (
                <div className="pt-6 border-t border-slate-100 space-y-6 animate-fade-in">
                  <div className="p-4 bg-primary/5 border border-primary/10 rounded-2xl text-[11px] text-primary italic flex items-start gap-2.5 leading-relaxed">
                    <Shield className="w-4 h-4 shrink-0 mt-0.5" />
                    <span><strong>Medical Disclaimer:</strong> {aiResult.disclaimer}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">AuraAI Assessment</h4>
                      <p className="text-sm text-on-surface leading-relaxed font-medium">
                        {aiResult.explanation}
                      </p>

                      <div className="space-y-2">
                        <span className="text-xs font-bold text-on-surface-variant block">Recommended Specialties:</span>
                        <div className="flex flex-wrap gap-2">
                          {aiResult.suspectedSpecialties.map((spec, i) => (
                            <button
                              key={i}
                              onClick={() => {
                                onNavigate("doctor-listing", { specialty: spec });
                              }}
                              className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 text-xs text-primary font-semibold hover:border-primary transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Stethoscope className="w-3.5 h-3.5" />
                              {spec}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 bg-slate-50/50 p-5 rounded-3xl border border-slate-100">
                      <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-tertiary" />
                        Immediate Care Precautions
                      </h4>
                      <ul className="space-y-2.5">
                        {aiResult.precautions.map((prec, i) => (
                          <li key={i} className="text-xs text-on-surface flex items-start gap-2 leading-relaxed">
                            <span className="w-1.5 h-1.5 rounded-full bg-tertiary mt-1.5 shrink-0" />
                            <span>{prec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-surface-container-lowest/80 border-t border-white/5 py-12 px-6 md:px-12 mt-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary">
              <Activity className="w-4 h-4" />
            </div>
            <span className="font-display text-xl font-bold text-primary">AuraHealth</span>
          </div>

          <p className="text-xs text-on-surface-variant text-center md:text-left">
            © 2026 AuraHealth Medical Serenity Suite. Built for modern high-performance patient-doctor ecosystems.
          </p>

          <div className="flex gap-6 text-xs text-on-surface-variant">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-primary transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
