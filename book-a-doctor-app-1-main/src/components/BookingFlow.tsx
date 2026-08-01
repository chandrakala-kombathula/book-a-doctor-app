import React, { useState, useEffect } from "react";
import { 
  ArrowLeft, Calendar, Clock, Heart, DollarSign, Activity, 
  CheckCircle, AlertCircle, FileText, Lock, Sparkles, Star
} from "lucide-react";
import { Doctor } from "../types";

interface BookingFlowProps {
  doctorId: string;
  onNavigate: (page: string, params?: any) => void;
  currentUser: any;
  onBookAppointment: (doctorId: string, date: string, time: string, notes: string) => Promise<any>;
}

export default function BookingFlow({ doctorId, onNavigate, currentUser, onBookAppointment }: BookingFlowProps) {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  
  // Booking parameters
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchDoctor = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/doctors");
        const doctorsData = await res.json();
        const doc = doctorsData.find((d: any) => d.id === doctorId);
        if (!doc) throw new Error("Doctor not found in system registers.");
        setDoctor(doc);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (doctorId) fetchDoctor();
  }, [doctorId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onNavigate("auth");
      return;
    }

    if (!selectedDate || !selectedTime) {
      setError("Please select both a date and consultation slot");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await onBookAppointment(doctorId, selectedDate, selectedTime, notes);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-on-surface-variant font-bold">Initiating booking coordinates...</span>
      </div>
    );
  }

  if (error && !doctor) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-10 h-10 text-error mb-4" />
        <p className="text-sm font-semibold text-error">{error}</p>
        <button onClick={() => onNavigate("doctor-listing")} className="mt-4 text-xs text-primary underline">Back to Listing</button>
      </div>
    );
  }

  const timeSlots = ["09:30 AM", "11:00 AM", "01:30 PM", "03:00 PM", "04:30 PM"];

  return (
    <div className="min-h-screen bg-surface text-on-surface pb-16">
      
      {/* Header */}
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
          <ArrowLeft className="w-4.5 h-4.5" /> Back to listings
        </button>
      </header>

      {/* Main flow page */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        {success ? (
          /* Success Screen */
          <div className="glass-panel p-8 md:p-12 rounded-[40px] border border-white/10 text-center space-y-6 max-w-lg mx-auto animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-tertiary/20 flex items-center justify-center text-tertiary mx-auto">
              <CheckCircle className="w-10 h-10" />
            </div>

            <h2 className="font-display text-2xl font-extrabold text-on-surface">Appointment Requested!</h2>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Your appointment request has been successfully registered. Dr. {doctor?.name?.split(". ")[1] || "Vance"} was notified and will confirm shortly. Keep an eye on your patient notifications tab.
            </p>

            <div className="p-4 bg-surface-container-low/50 rounded-2xl border border-white/5 text-xs space-y-2 text-left">
              <p><strong>Consultant:</strong> {doctor?.name}</p>
              <p><strong>Specialty:</strong> {doctor?.specialty}</p>
              <p><strong>Proposed Schedule:</strong> {selectedDate} @ {selectedTime}</p>
              <p><strong>Pending Payment:</strong> ${doctor?.rate}</p>
            </div>

            <button 
              onClick={() => onNavigate("patient-dashboard")}
              className="w-full py-4 bg-primary text-on-primary font-bold text-xs rounded-2xl shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            >
              Go to Patient Dashboard
            </button>
          </div>
        ) : (
          /* Booking Form */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Form Fields Column */}
            <form onSubmit={handleSubmit} className="lg:col-span-8 glass-panel p-6 md:p-8 rounded-[36px] border border-white/10 space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold">Schedule Consultation</h2>
                <p className="text-xs text-on-surface-variant">Lock in a clinic session with our certified medical specialist.</p>
              </div>

              {error && (
                <div className="p-4 bg-error/10 border border-error/20 rounded-2xl flex items-center gap-3 text-xs text-error">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Date Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-primary" /> Proposed Date
                </label>
                <input 
                  type="date" 
                  required
                  value={selectedDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-3 px-4 text-sm text-on-surface outline-none transition-all"
                />
              </div>

              {/* Time Slots Grid */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary" /> Select Consultation Time
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {timeSlots.map(time => (
                    <button
                      type="button"
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`py-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${selectedTime === time ? "bg-primary border-primary text-on-primary shadow-md shadow-primary/10" : "bg-surface-container-low/40 border-white/5 text-on-surface-variant hover:text-on-surface hover:border-primary/50"}`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Symptoms Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-primary" /> Symptoms & Diagnostic Notes
                </label>
                <textarea 
                  placeholder="Detail any recurring symptoms, medical concerns, or requests..."
                  rows={4}
                  required
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 rounded-2xl py-3 px-4 text-sm text-on-surface outline-none transition-all"
                />
              </div>

              {/* Submission button */}
              <button 
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold text-sm rounded-2xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/25 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? "Booking Securely..." : currentUser ? "Lock & Pay Consultation Session" : "Log In to Request Booking"}
              </button>
            </form>

            {/* Doctor Info Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Doctor Card */}
              {doctor && (
                <div className="glass-panel p-6 rounded-[32px] border border-white/10 space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/10 shrink-0">
                      <img className="w-full h-full object-cover" src={doctor.avatar} alt={doctor.name} />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm text-on-surface">{doctor.name}</h3>
                      <p className="text-[10px] text-primary font-bold uppercase tracking-wider">{doctor.specialty}</p>
                      <div className="flex items-center gap-0.5 text-[10px] text-tertiary font-bold mt-0.5">
                        <Star className="w-3.5 h-3.5 fill-tertiary text-tertiary" /> {doctor.rating.toFixed(1)}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-surface-container-low/40 rounded-2xl border border-white/5 space-y-3">
                    <div className="flex justify-between text-xs text-on-surface-variant font-semibold">
                      <span>Rate (1 Hour)</span>
                      <span className="text-on-surface">${doctor.rate}</span>
                    </div>
                    <div className="flex justify-between text-xs text-on-surface-variant font-semibold">
                      <span>Service Fee</span>
                      <span className="text-on-surface">$0.00</span>
                    </div>
                    <div className="border-t border-white/5 pt-3 flex justify-between text-xs font-bold text-primary">
                      <span>Total Invoice</span>
                      <span>${doctor.rate}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-on-surface-variant/80">
                    <Lock className="w-3.5 h-3.5 text-tertiary" />
                    <span>Secure medical escrow. Funds will be settled post consultation review.</span>
                  </div>
                </div>
              )}

            </div>

          </div>
        )}
      </main>
    </div>
  );
}
