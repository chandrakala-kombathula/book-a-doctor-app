import React, { useState } from "react";
import { 
  Search, Star, Clock, MapPin, DollarSign, ArrowLeft, Activity, 
  Stethoscope, ShieldCheck, ChevronRight, SlidersHorizontal, Heart, Smile, Brain, Eye
} from "lucide-react";
import { Doctor } from "../types";

interface DoctorListingProps {
  doctors: Doctor[];
  initialSpecialty?: string;
  initialSearch?: string;
  onNavigate: (page: string, params?: any) => void;
  currentUser: any;
  onLogout: () => void;
}

export default function DoctorListing({
  doctors,
  initialSpecialty = "",
  initialSearch = "",
  onNavigate,
  currentUser,
  onLogout
}: DoctorListingProps) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedSpecialty, setSelectedSpecialty] = useState(initialSpecialty);
  const [locationFilter, setLocationFilter] = useState("");
  const [maxRate, setMaxRate] = useState(250);
  const [sortBy, setSortBy] = useState<"rating" | "experience" | "rate">("rating");

  // Filtering
  let filtered = doctors.filter(d => d.isApproved);

  if (searchTerm) {
  const term = searchTerm.toLowerCase();
  filtered = filtered.filter(d =>
    (d.name || "").toLowerCase().includes(term) ||
    (d.specialty || "").toLowerCase().includes(term) ||
    (d.bio || "").toLowerCase().includes(term)
  );
}

  if (selectedSpecialty) {
    filtered = filtered.filter(d => d.specialty.toLowerCase() === selectedSpecialty.toLowerCase());
  }

  if (locationFilter) {
    filtered = filtered.filter(d => d.location.toLowerCase().includes(locationFilter.toLowerCase()));
  }

  filtered = filtered.filter(d => d.rate <= maxRate);

  // Sorting
  if (sortBy === "rating") {
    filtered = filtered.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === "experience") {
    filtered = filtered.sort((a, b) => b.experience - a.experience);
  } else if (sortBy === "rate") {
    filtered = filtered.sort((a, b) => a.rate - b.rate);
  }

  const specialtiesList = [
    { name: "All", icon: Stethoscope },
    { name: "Cardiology", icon: Heart },
    { name: "Neurology", icon: Brain },
    { name: "Pediatrics", icon: Smile },
    { name: "Dermatology", icon: Stethoscope },
    { name: "Ophthalmology", icon: Eye },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      
      {/* Glass header */}
      <header className="sticky top-0 z-50 w-full px-6 md:px-12 h-20 bg-surface/40 backdrop-blur-xl border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate("landing")}>
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-display text-2xl font-bold text-primary tracking-tight">AuraHealth</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm">
          <button onClick={() => onNavigate("landing")} className="text-on-surface-variant hover:text-primary font-medium transition-all cursor-pointer">Home</button>
          <button onClick={() => onNavigate("doctor-listing")} className="text-primary border-b-2 border-primary pb-1 font-medium transition-all cursor-pointer">Find Doctors</button>
          {currentUser && (
            <button 
              onClick={() => {
                if (currentUser.role === "patient") onNavigate("patient-dashboard");
                else if (currentUser.role === "doctor") onNavigate("doctor-dashboard");
                else if (currentUser.role === "admin") onNavigate("admin-dashboard");
              }} 
              className="text-on-surface-variant hover:text-primary font-medium transition-all cursor-pointer"
            >
              My Dashboard
            </button>
          )}
        </nav>

        <div className="flex items-center gap-4">
          {currentUser ? (
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline-block text-xs text-on-surface-variant">Active: <span className="text-on-surface font-semibold">{currentUser.name}</span></span>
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
            </div>
          ) : (
            <button 
              onClick={() => onNavigate("auth")} 
              className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-full font-bold text-xs hover:opacity-90 active:scale-95 transition-all cursor-pointer"
            >
              Sign In / Register
            </button>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 md:px-12 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Filter controls */}
        <div className="lg:col-span-3 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-6">
            <div className="flex items-center gap-2 pb-4 border-b border-white/5">
              <SlidersHorizontal className="w-5 h-5 text-primary" />
              <h2 className="font-display font-bold text-base">Clinician Filters</h2>
            </div>

            {/* Keyword Search */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Search Keyword</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
                <input 
                  type="text" 
                  placeholder="Doctor name, bio..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 rounded-xl py-2 pl-9 pr-3 text-xs text-on-surface outline-none transition-all"
                />
              </div>
            </div>

            {/* Location input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Practice Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
                <input 
                  type="text" 
                  placeholder="City, State..."
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 rounded-xl py-2 pl-9 pr-3 text-xs text-on-surface outline-none transition-all"
                />
              </div>
            </div>

            {/* Price Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                <span>Consultation Rate</span>
                <span className="text-primary font-bold">${maxRate} max</span>
              </div>
              <input 
                type="range" 
                min="50" 
                max="300" 
                step="10"
                value={maxRate}
                onChange={(e) => setMaxRate(Number(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            {/* Sorting Choice */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Sort List By</label>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 rounded-xl py-2 px-3 text-xs text-on-surface outline-none"
              >
                <option value="rating">Highest Voted Rating</option>
                <option value="experience">Clinical Experience</option>
                <option value="rate">Consultation Fee (Low-High)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Side: Doctor lists */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* Specialties fast tab selection */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {specialtiesList.map((spec, idx) => {
              const IconComp = spec.icon;
              const isActive = (spec.name === "All" && !selectedSpecialty) || (spec.name.toLowerCase() === selectedSpecialty.toLowerCase());
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedSpecialty(spec.name === "All" ? "" : spec.name)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${isActive ? "bg-primary text-on-primary shadow-md shadow-primary/10" : "bg-surface-container-low border border-white/5 text-on-surface-variant hover:text-on-surface"}`}
                >
                  <IconComp className="w-4 h-4" />
                  {spec.name}
                </button>
              );
            })}
          </div>

          {/* Results List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.length > 0 ? (
              filtered.map(doc => (
                <div 
                  key={doc.id} 
                  className="glass-card p-6 rounded-3xl group flex flex-col justify-between hover:scale-[1.01] cursor-pointer"
                  onClick={() => onNavigate("doctor-profile", { doctorId: doc.id })}
                >
                  <div>
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden border border-white/10 shrink-0 relative">
                        <img className="w-full h-full object-cover" src={doc.avatar} alt={doc.name} />
                      </div>

                      <div className="overflow-hidden">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-display font-bold text-base text-on-surface group-hover:text-primary transition-colors truncate">{doc.name}</h4>
                          <ShieldCheck className="w-4.5 h-4.5 text-primary shrink-0" />
                        </div>
                        <p className="text-xs text-primary font-bold uppercase tracking-wider">{doc.specialty}</p>
                        
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="flex items-center gap-0.5 text-xs text-tertiary font-bold">
                            <Star className="w-3.5 h-3.5 fill-tertiary text-tertiary" /> {doc.rating.toFixed(1)}
                          </span>
                          <span className="text-[10px] text-on-surface-variant/80">•</span>
                          <span className="text-xs text-on-surface-variant flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {doc.experience} Years Exp.</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-on-surface-variant/90 leading-relaxed line-clamp-3">{doc.bio}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-on-surface-variant uppercase block">Consult fee</span>
                      <span className="font-display font-bold text-primary text-base">${doc.rate} <span className="text-[10px] text-on-surface-variant font-medium">/ hr</span></span>
                    </div>

                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate("booking-flow", { doctorId: doc.id });
                      }}
                      className="px-5 py-2.5 bg-primary/20 hover:bg-primary text-primary hover:text-on-primary rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-1"
                    >
                      Book Appointment <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center py-20 glass-card rounded-[32px] border border-dashed border-white/10">
                <p className="text-sm text-on-surface-variant">No approved clinicians match your exact search metrics.</p>
              </div>
            )}
          </div>

        </div>

      </main>
    </div>
  );
}
