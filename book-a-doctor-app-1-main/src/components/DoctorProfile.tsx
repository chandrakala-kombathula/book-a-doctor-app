import React, { useState, useEffect } from "react";
import { 
  Star, Clock, MapPin, DollarSign, ArrowLeft, Heart, 
  CheckCircle, MessageSquare, ShieldCheck, Activity, Award, GraduationCap, Calendar
} from "lucide-react";
import { Doctor, Review } from "../types";

interface DoctorProfileProps {
  doctorId: string;
  onNavigate: (page: string, params?: any) => void;
  currentUser: any;
}

export default function DoctorProfile({ doctorId, onNavigate, currentUser }: DoctorProfileProps) {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDoctorProfile = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/doctors");
        const doctorsData = await res.json();
        const doc = doctorsData.find((d: any) => d.id === doctorId);
        if (!doc) throw new Error("Specialist not found in registry");
        setDoctor(doc);

        const revRes = await fetch(`/api/doctors/${doctorId}/reviews`);
        const reviewsData = await revRes.json();
        setReviews(reviewsData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (doctorId) fetchDoctorProfile();
  }, [doctorId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-on-surface-variant font-bold">Synchronizing medical credentials...</span>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 text-center">
        <ArrowLeft className="w-10 h-10 text-error mb-4" />
        <p className="text-sm font-semibold text-error">{error || "Specialist Profile could not be parsed."}</p>
        <button onClick={() => onNavigate("doctor-listing")} className="mt-4 text-xs text-primary underline">Back to Listing</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface pb-16">
      
      {/* Header bar */}
      <header className="sticky top-0 z-50 w-full px-6 md:px-12 h-20 bg-surface/40 backdrop-blur-xl border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate("landing")}>
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-display text-2xl font-bold text-primary tracking-tight">AuraHealth</span>
        </div>

        <button 
          onClick={() => onNavigate("doctor-listing")}
          className="flex items-center gap-2 text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4.5 h-4.5" /> Back to specialists
        </button>
      </header>

      {/* Profile workspace */}
      <main className="max-w-5xl mx-auto px-6 md:px-12 py-12 space-y-12">
        
        {/* Doctor Header Profile Block */}
        <div className="glass-panel p-6 md:p-10 rounded-[40px] border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          <div className="md:col-span-4 flex justify-center">
            <div className="w-48 h-48 rounded-[32px] overflow-hidden border-2 border-primary/20 relative shadow-2xl">
              <img className="w-full h-full object-cover" src={doctor.avatar} alt={doctor.name} />
              <div className="absolute top-3 right-3 bg-surface/80 backdrop-blur-md px-3 py-1 rounded-full text-xs text-tertiary flex items-center gap-1">
                <Star className="w-4 h-4 fill-tertiary text-tertiary" />
                {doctor.rating.toFixed(1)}
              </div>
            </div>
          </div>

          <div className="md:col-span-8 space-y-5">
            <div className="space-y-1.5 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <h1 className="font-display text-3xl font-extrabold text-on-surface">{doctor.name}</h1>
                <ShieldCheck className="w-6 h-6 text-primary shrink-0" />
              </div>
              <p className="text-sm text-primary font-bold uppercase tracking-wider">{doctor.specialty} Specialist</p>
            </div>

            {/* Core credentials bar */}
            <div className="grid grid-cols-3 gap-4 border-y border-white/5 py-4 text-center md:text-left">
              <div>
                <span className="text-[10px] text-on-surface-variant uppercase block">Experience</span>
                <span className="font-display font-bold text-on-surface text-base flex items-center justify-center md:justify-start gap-1"><Clock className="w-4.5 h-4.5 text-primary" /> {doctor.experience} Years</span>
              </div>
              <div>
                <span className="text-[10px] text-on-surface-variant uppercase block">Hourly Fee</span>
                <span className="font-display font-bold text-on-surface text-base flex items-center justify-center md:justify-start gap-1"><DollarSign className="w-4.5 h-4.5 text-primary" /> ${doctor.rate}</span>
              </div>
              <div>
                <span className="text-[10px] text-on-surface-variant uppercase block">Clinic Locale</span>
                <span className="font-display font-bold text-on-surface text-base flex items-center justify-center md:justify-start gap-1"><MapPin className="w-4.5 h-4.5 text-primary" /> {doctor.location.split(",")[0]}</span>
              </div>
            </div>

            {/* CTA action booking */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <button 
                onClick={() => onNavigate("booking-flow", { doctorId: doctor.id })}
                className="flex-1 py-4 bg-primary text-on-primary font-bold text-sm rounded-2xl hover:brightness-110 active:scale-95 shadow-lg shadow-primary/25 transition-all cursor-pointer"
              >
                Secure Booking Session
              </button>
            </div>
          </div>

        </div>

        {/* Detailed Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Biography, Education & Schedule */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Professional Biography */}
            <div className="glass-card p-6 md:p-8 rounded-3xl space-y-4">
              <h3 className="font-display text-lg font-bold flex items-center gap-2">
                <Award className="w-5 h-5 text-primary" /> Professional Profile
              </h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">{doctor.bio}</p>
            </div>

            {/* Clinician Availability hours */}
            <div className="glass-card p-6 md:p-8 rounded-3xl space-y-4">
              <h3 className="font-display text-lg font-bold flex items-center gap-2">
                <Calendar className="w-5 h-5 text-secondary" /> Weekly Consultation Hours
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(day => {
                  const isAvailable = doctor.availability.includes(day);
                  return (
                    <div 
                      key={day} 
                      className={`p-3 rounded-2xl border text-center transition-all ${isAvailable ? "bg-primary/10 border-primary/30 text-primary" : "bg-white/5 border-transparent text-on-surface-variant/40"}`}
                    >
                      <span className="text-xs font-bold">{day}</span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Right Column: Reviews and Rating aggregation */}
          <div className="lg:col-span-5 glass-card p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="font-display text-lg font-bold flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-tertiary" /> Vetted Patient Reviews
            </h3>

            <div className="space-y-4 max-h-[360px] custom-scrollbar overflow-y-auto pr-1">
              {reviews.length > 0 ? (
                reviews.map(rev => (
                  <div key={rev.id} className="p-4 bg-surface-container-low/40 rounded-2xl border border-white/5 space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-on-surface">{rev.patientName}</h4>
                      <div className="flex items-center gap-0.5 text-xs text-tertiary font-bold">
                        <Star className="w-3.5 h-3.5 fill-tertiary text-tertiary" /> {rev.rating}
                      </div>
                    </div>
                    <p className="text-[11px] text-on-surface-variant leading-relaxed">"{rev.comment}"</p>
                  </div>
                ))
              ) : (
                <p className="text-center py-12 text-xs text-on-surface-variant">No client reviews logged yet for this clinician.</p>
              )}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}
