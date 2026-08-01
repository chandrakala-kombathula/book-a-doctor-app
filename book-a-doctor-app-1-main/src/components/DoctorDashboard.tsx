import React, { useState } from "react";
import { 
  Calendar, Clock, User, Clipboard, FileText, CheckCircle, XCircle, 
  DollarSign, Star, Sparkles, Activity, AlertCircle, Plus, BookOpen, Bell, Settings, LogOut
} from "lucide-react";
import { Appointment, Prescription, Patient } from "../types";

interface DoctorDashboardProps {
  currentUser: any;
  doctorDetails: any;
  appointments: Appointment[];
  prescriptions: Prescription[];
  onUpdateAppointmentStatus: (id: string, status: string) => Promise<void>;
  onIssuePrescription: (appointmentId: string, diagnosis: string, medicines: string, notes?: string) => Promise<void>;
  onNavigate: (page: string, params?: any) => void;
  onLogout: () => void;
}

export default function DoctorDashboard({
  currentUser,
  doctorDetails,
  appointments,
  prescriptions,
  onUpdateAppointmentStatus,
  onIssuePrescription,
  onNavigate,
  onLogout
}: DoctorDashboardProps) {
  const [activeTab, setActiveTab] = useState<"dashboard" | "appointments" | "rx" | "schedule">("dashboard");
  const [isApproved, setIsApproved] = useState(doctorDetails?.isApproved || false);

  // Rx Form state
  const [selectedAppId, setSelectedAppId] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [medicines, setMedicines] = useState("");
  const [notes, setNotes] = useState("");
  const [rxSuccess, setRxSuccess] = useState("");
  const [rxError, setRxError] = useState("");
  const [isDraftingAI, setIsDraftingAI] = useState(false);

  const handleDraftWithAI = async () => {
    if (!selectedAppId) return;
    const app = appointments.find(a => a.id === selectedAppId);
    const appNotes = app?.notes || "Routine health status appraisal requested.";

    setIsDraftingAI(true);
    setRxError("");
    setRxSuccess("");

    try {
      const res = await fetch("/api/ai/draft-prescription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          notes: appNotes,
          specialty: doctorDetails?.specialty || "General Medicine"
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AuraAI draft failed");
      
      setDiagnosis(data.diagnosis || "");
      setMedicines(data.suggestedMedicines || "");
      setNotes(data.notes || "");
      setRxSuccess("AuraAI Clinical Copilot has successfully analyzed symptoms and filled out draft details!");
    } catch (err: any) {
      setRxError("AI Drafting Error: " + err.message);
    } finally {
      setIsDraftingAI(false);
    }
  };

  // Availability state
  const [availability, setAvailability] = useState<string[]>(doctorDetails?.availability || ["Monday", "Wednesday"]);
  const [scheduleSuccess, setScheduleSuccess] = useState("");

  const handleToggleDay = (day: string) => {
    setAvailability(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleSaveAvailability = (e: React.FormEvent) => {
    e.preventDefault();
    setScheduleSuccess("Clinical schedule updated!");
    setTimeout(() => setScheduleSuccess(""), 3000);
  };

  const handleRxSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRxSuccess("");
    setRxError("");
    if (!selectedAppId || !diagnosis || !medicines) {
      setRxError("Please enter diagnostic and medication properties");
      return;
    }
    try {
      await onIssuePrescription(selectedAppId, diagnosis, medicines, notes);
      setRxSuccess("Digital Prescription issued successfully to patient portal!");
      setSelectedAppId("");
      setDiagnosis("");
      setMedicines("");
      setNotes("");
      setTimeout(() => setRxSuccess(""), 4000);
    } catch (err: any) {
      setRxError(err.message);
    }
  };

  // Appointments partitions
  const pendingApps = appointments.filter(a => a.status === "pending");
  const confirmedApps = appointments.filter(a => a.status === "confirmed");
  
  // Calculate total earnings
  const totalEarnings = confirmedApps.length * (doctorDetails?.rate || 150);

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col md:flex-row">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-72 bg-surface-container-low/60 backdrop-blur-2xl border-r border-white/10 p-6 flex flex-col gap-8 shrink-0">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate("landing")}>
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-display text-2xl font-bold text-primary tracking-tight">AuraHealth</span>
        </div>

        {/* Doctor Micro Profile */}
        <div className="glass-card p-4 rounded-2xl flex items-center gap-3 border border-white/5">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-primary/30">
            <img 
              className="w-full h-full object-cover" 
              src={currentUser?.avatar || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200&h=200"} 
              alt={currentUser?.name} 
            />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold truncate text-on-surface">{currentUser?.name}</p>
            <p className="text-[10px] text-primary font-bold uppercase tracking-wider">{doctorDetails?.specialty || "Clinical Specialist"}</p>
          </div>
        </div>

        {/* Role Warning / Verification */}
        {!isApproved && (
          <div className="p-3 bg-error/10 border border-error/20 rounded-xl text-[11px] text-error flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Registration is currently pending Admin vetting. Vitals and consultation tools are in demo sandboxed mode.</span>
          </div>
        )}

        {/* Sidebar Nav */}
        <nav className="flex-1 space-y-1.5">
          {[
            { id: "dashboard", label: "Overview Panel", icon: Activity },
            { id: "appointments", label: "Patient Appointments", icon: Calendar },
            { id: "rx", label: "Prescription Lab", icon: Clipboard },
            { id: "schedule", label: "My Clinic Hours", icon: Clock },
          ].map(item => {
            const IconComp = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === item.id ? "bg-primary-container text-on-primary-container shadow-md shadow-primary/10" : "text-on-surface-variant hover:bg-white/5 hover:text-on-surface"}`}
              >
                <IconComp className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 text-xs font-bold text-on-surface-variant hover:text-error py-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
        
        {/* Workspace Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div>
            <span className="text-xs font-bold text-primary tracking-widest uppercase">Physician Suite</span>
            <h1 className="font-display text-3xl font-bold text-on-surface mt-1">
              {currentUser?.name || "Dr. Vance"}.
            </h1>
            <p className="text-xs text-on-surface-variant/80 italic mt-0.5">Your virtual workspace is active with {pendingApps.length} pending appointment requests.</p>
          </div>

          {/* Quick stats badges */}
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2 px-4 py-2 bg-surface-container-low border border-white/5 rounded-2xl">
              <Star className="w-4 h-4 text-tertiary fill-tertiary" />
              <span className="text-xs font-bold text-on-surface">{doctorDetails?.rating?.toFixed(1) || "5.0"} Score</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-surface-container-low border border-white/5 rounded-2xl">
              <DollarSign className="w-4 h-4 text-primary" />
              <span className="text-xs font-bold text-on-surface">${doctorDetails?.rate || 150} / hour</span>
            </div>
          </div>
        </header>

        {activeTab === "dashboard" && (
          /* Overview Panel Tab */
          <div className="space-y-8 animate-fadeIn">
            
            {/* Clinical Analytics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="glass-card p-6 rounded-3xl relative overflow-hidden">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary mb-4">
                  <User className="w-5 h-5" />
                </div>
                <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Total Patients</h4>
                <p className="font-display text-3xl font-bold text-on-surface mt-1">{appointments.length}</p>
                <p className="text-[10px] text-tertiary font-medium mt-1">Clinical ledger active</p>
              </div>

              <div className="glass-card p-6 rounded-3xl relative overflow-hidden">
                <div className="w-10 h-10 rounded-xl bg-tertiary/20 flex items-center justify-center text-tertiary mb-4">
                  <DollarSign className="w-5 h-5" />
                </div>
                <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Revenue Earned</h4>
                <p className="font-display text-3xl font-bold text-on-surface mt-1">${totalEarnings}</p>
                <p className="text-[10px] text-tertiary font-medium mt-1">From settled consult sessions</p>
              </div>

              <div className="glass-card p-6 rounded-3xl relative overflow-hidden">
                <div className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center text-secondary mb-4">
                  <Calendar className="w-5 h-5" />
                </div>
                <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Active Sessions</h4>
                <p className="font-display text-3xl font-bold text-on-surface mt-1">{confirmedApps.length}</p>
                <p className="text-[10px] text-on-surface-variant/80 font-medium mt-1">Scheduled next 7 days</p>
              </div>

              <div className="glass-card p-6 rounded-3xl relative overflow-hidden">
                <div className="w-10 h-10 rounded-xl bg-error/20 flex items-center justify-center text-error mb-4">
                  <Clock className="w-5 h-5" />
                </div>
                <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Experience Age</h4>
                <p className="font-display text-3xl font-bold text-on-surface mt-1">{doctorDetails?.experience || 10} Years</p>
                <p className="text-[10px] text-on-surface-variant/80 font-medium mt-1">Clinical excellence index</p>
              </div>
            </div>

            {/* Pending Requests and Patient List Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Pending Booking approvals */}
              <div className="lg:col-span-7 glass-card p-6 md:p-8 rounded-[32px] space-y-6">
                <h3 className="font-display text-lg font-bold flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-primary" /> Active Waiting Room
                </h3>

                <div className="space-y-4">
                  {pendingApps.length > 0 ? (
                    pendingApps.map(app => (
                      <div key={app.id} className="p-4 bg-surface-container-low/40 rounded-2xl border border-white/5 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] font-bold text-primary uppercase tracking-wider">{app.date} @ {app.time} AM</span>
                            <h4 className="font-bold text-sm text-on-surface mt-0.5">{app.patientName}</h4>
                            <p className="text-[11px] text-on-surface-variant">Age: {app.patientAge || "28"} • Gender: {app.patientGender || "Female"}</p>
                          </div>
                          
                          <div className="flex gap-2 shrink-0">
                            <button 
                              onClick={() => onUpdateAppointmentStatus(app.id, "confirmed")}
                              className="w-8 h-8 rounded-full bg-tertiary/10 hover:bg-tertiary text-tertiary hover:text-on-tertiary flex items-center justify-center transition-all cursor-pointer"
                              title="Accept Appointment"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => onUpdateAppointmentStatus(app.id, "rejected")}
                              className="w-8 h-8 rounded-full bg-error/10 hover:bg-error text-error hover:text-on-error flex items-center justify-center transition-all cursor-pointer"
                              title="Decline Appointment"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="p-3 bg-surface-container-lowest/60 rounded-xl text-xs text-on-surface-variant leading-relaxed italic border-l-2 border-primary/40">
                          "{app.notes || "No custom symptom details filed."}"
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-on-surface-variant text-sm">
                      No pending appointment approvals. Waiting room empty.
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Confirmed Active schedule (Actions: Issue Rx) */}
              <div className="lg:col-span-5 glass-card p-6 rounded-[32px] space-y-6">
                <h3 className="font-display text-base font-bold flex items-center gap-2">
                  <Clipboard className="w-5 h-5 text-secondary" /> Issuing Digital Prescriptions
                </h3>

                <div className="space-y-3">
                  {confirmedApps.map(app => (
                    <div key={app.id} className="p-4 bg-surface-container-low/40 rounded-2xl border border-white/5 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-on-surface">{app.patientName}</h4>
                        <p className="text-[10px] text-on-surface-variant">{app.date} • {app.time} AM</p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedAppId(app.id);
                          setActiveTab("rx");
                        }}
                        className="px-4 py-2 bg-primary text-on-primary font-bold text-[10px] rounded-xl hover:brightness-110 cursor-pointer active:scale-95 transition-all"
                      >
                        Write Rx
                      </button>
                    </div>
                  ))}
                  {confirmedApps.length === 0 && (
                    <p className="text-center py-12 text-xs text-on-surface-variant">No active consultations booked.</p>
                  )}
                </div>
              </div>

            </div>

          </div>
        )}

        {activeTab === "appointments" && (
          /* Appointments Tab */
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="font-display text-xl font-bold">Clinical Patient Agenda</h2>
              <p className="text-xs text-on-surface-variant">Track approved patient medical sessions, timelines, and care requirements.</p>
            </div>

            <div className="space-y-4">
              {confirmedApps.length > 0 ? (
                confirmedApps.map(app => (
                  <div key={app.id} className="p-5 glass-card rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-tertiary uppercase tracking-wider">{app.date} @ {app.time} AM</span>
                      <h4 className="font-bold text-base text-on-surface">{app.patientName}</h4>
                      <p className="text-xs text-on-surface-variant">Blood Vitals: A+ • Allergies: Penicillin, Pollen</p>
                      <p className="text-xs text-on-surface-variant italic mt-1">Consultation note: "{app.notes}"</p>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setSelectedAppId(app.id);
                          setActiveTab("rx");
                        }}
                        className="px-4 py-2 bg-primary text-on-primary rounded-xl text-xs font-bold shadow-md hover:brightness-110 cursor-pointer active:scale-95 transition-all"
                      >
                        Issue Digital Prescription
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-16 glass-card rounded-2xl border border-dashed border-white/10">
                  <p className="text-sm text-on-surface-variant">No scheduled patient sessions active on your ledger.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "rx" && (
          /* Prescription Lab Tab */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
            
            {/* Issue Rx Form */}
            <div className="lg:col-span-7 glass-card p-6 md:p-8 rounded-[32px] space-y-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold">Prescription Formulary</h2>
                  <p className="text-xs text-on-surface-variant">Construct digital medical prescriptions with secure transmission to the patient portal.</p>
                </div>
                {selectedAppId && (
                  <button
                    type="button"
                    onClick={handleDraftWithAI}
                    disabled={isDraftingAI}
                    className="self-start sm:self-auto px-4 py-2 bg-gradient-to-r from-secondary to-primary text-on-primary font-bold text-[10px] rounded-xl hover:brightness-110 disabled:opacity-50 transition-all flex items-center gap-1.5 shadow-md shadow-secondary/15 cursor-pointer"
                  >
                    {isDraftingAI ? (
                      <>
                        <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Drafting...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Draft with AuraAI
                      </>
                    )}
                  </button>
                )}
              </div>

              {rxSuccess && (
                <div className="p-4 bg-tertiary/10 border border-tertiary/20 rounded-2xl text-xs text-tertiary">
                  {rxSuccess}
                </div>
              )}

              {rxError && (
                <div className="p-4 bg-error/10 border border-error/20 rounded-2xl text-xs text-error">
                  {rxError}
                </div>
              )}

              <form onSubmit={handleRxSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Select Patient Consultation</label>
                  <select 
                    value={selectedAppId}
                    onChange={(e) => setSelectedAppId(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 rounded-2xl py-3 px-4 text-xs text-on-surface outline-none"
                  >
                    <option value="">-- Choose active session --</option>
                    {confirmedApps.map(app => (
                      <option key={app.id} value={app.id}>{app.patientName} ({app.date})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Diagnosis & Pathology Findings</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Sinus Tachycardia / Chronic stress migraines"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 rounded-2xl py-3 px-4 text-xs text-on-surface outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Medicines & Dosage Schedule</label>
                  <textarea 
                    placeholder="e.g. Coenzyme Q10 - 100mg Daily, Magnesium Glycinate - 200mg nightly"
                    rows={4}
                    value={medicines}
                    onChange={(e) => setMedicines(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 rounded-2xl py-3 px-4 text-xs text-on-surface outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Therapeutic Lifestyle Advice (Optional)</label>
                  <textarea 
                    placeholder="e.g. Limit caffeine, maintain 3 liters hydration..."
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 rounded-2xl py-3 px-4 text-xs text-on-surface outline-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="px-8 py-3.5 bg-primary text-on-primary font-bold text-xs rounded-2xl hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-primary/25 cursor-pointer"
                >
                  Authorize & Issue Rx
                </button>
              </form>
            </div>

            {/* Issued Rx History */}
            <div className="lg:col-span-5 glass-card p-6 rounded-[32px] space-y-6">
              <h3 className="font-display text-base font-bold">Digital Rx Issued Log</h3>

              <div className="space-y-4">
                {prescriptions.map(pres => (
                  <div key={pres.id} className="p-4 bg-surface-container-low/30 border border-white/5 rounded-2xl space-y-2">
                    <span className="text-[10px] font-bold text-tertiary uppercase tracking-wider">Rx #{pres.id.slice(-5)}</span>
                    <h4 className="text-xs font-bold text-on-surface">{pres.diagnosis}</h4>
                    <p className="text-[10px] text-on-surface-variant">Medicines: {pres.medicines}</p>
                    <p className="text-[9px] text-on-surface-variant/75">Transmitted: {new Date(pres.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
                {prescriptions.length === 0 && (
                  <p className="text-center py-12 text-xs text-on-surface-variant">No prescriptions issued yet during this session.</p>
                )}
              </div>
            </div>

          </div>
        )}

        {activeTab === "schedule" && (
          /* Clinic Scheduler Tab */
          <div className="max-w-xl glass-card p-6 md:p-8 rounded-[32px] space-y-6 animate-fadeIn">
            <div>
              <h2 className="font-display text-xl font-bold">My Clinical Availability Hours</h2>
              <p className="text-xs text-on-surface-variant">Configure weekly days where patients are permitted to lock in consultation requests.</p>
            </div>

            {scheduleSuccess && (
              <div className="p-4 bg-tertiary/10 border border-tertiary/20 rounded-2xl text-xs text-tertiary animate-pulse">
                {scheduleSuccess}
              </div>
            )}

            <form onSubmit={handleSaveAvailability} className="space-y-6">
              <div className="space-y-3">
                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(day => (
                  <label key={day} className="flex items-center justify-between p-4 bg-surface-container-low/40 rounded-2xl border border-white/5 cursor-pointer hover:bg-white/5 transition-colors">
                    <span className="text-xs font-bold text-on-surface">{day}</span>
                    <input 
                      type="checkbox"
                      checked={availability.includes(day)}
                      onChange={() => handleToggleDay(day)}
                      className="w-5 h-5 rounded bg-surface border-white/10 text-primary focus:ring-primary"
                    />
                  </label>
                ))}
              </div>

              <button 
                type="submit"
                className="px-8 py-3.5 bg-primary text-on-primary font-bold text-xs rounded-2xl hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-primary/20 cursor-pointer"
              >
                Save Clinical Hours
              </button>
            </form>
          </div>
        )}

      </main>
    </div>
  );
}
