import React, { useState, useEffect } from "react";
import { 
  Calendar, Activity, Heart, Award, Shield, FileText, Upload, 
  Download, Clock, CheckCircle, Search, Bell, Menu, PlusCircle, 
  AlertCircle, ArrowRight, Clipboard, Trash, Star, LogOut, Settings, ListFilter,
  Sparkles
} from "lucide-react";
import { Appointment, MedicalDocument, Prescription, Notification } from "../types";

interface PatientDashboardProps {
  currentUser: any;
  patientDetails: any;
  appointments: Appointment[];
  documents: MedicalDocument[];
  prescriptions: Prescription[];
  notifications: Notification[];
  onUploadDocument: (name: string, base64: string, size: string) => Promise<void>;
  onUpdateAppointmentStatus: (id: string, status: string) => Promise<void>;
  onNavigate: (page: string, params?: any) => void;
  onLogout: () => void;
}

export default function PatientDashboard({
  currentUser,
  patientDetails,
  appointments,
  documents,
  prescriptions,
  notifications,
  onUploadDocument,
  onUpdateAppointmentStatus,
  onNavigate,
  onLogout
}: PatientDashboardProps) {
  const [activeTab, setActiveTab] = useState<"dashboard" | "schedule" | "documents" | "prescriptions" | "settings" | "wellness">("dashboard");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [dragActive, setDragActive] = useState(false);

  // AuraAI states
  const [isGeneratingWellness, setIsGeneratingWellness] = useState(false);
  const [wellnessError, setWellnessError] = useState("");
  const [wellnessPlan, setWellnessPlan] = useState<{
    wellnessInsights: string;
    dietaryFocus: string[];
    weeklyMilestones: string[];
    recoveryAdvice: string;
  } | null>(null);

  // Settings state
  const [phone, setPhone] = useState(patientDetails?.phone || "");
  const [bloodType, setBloodType] = useState(patientDetails?.bloodType || "O+");
  const [allergies, setAllergies] = useState(patientDetails?.allergies || "");
  const [settingsSuccess, setSettingsSuccess] = useState("");

  // Simulated Heart Rate state
  const [heartRate, setHeartRate] = useState(72);
  useEffect(() => {
    const interval = setInterval(() => {
      setHeartRate(prev => prev + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 3));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleGenerateWellnessPlan = async () => {
    setIsGeneratingWellness(true);
    setWellnessError("");
    setWellnessPlan(null);

    const prevDiagnosis = prescriptions.map(p => p.diagnosis).join(", ") || "No chronic diagnostics on record.";
    const userAllergies = allergies || "No allergy warnings.";
    const userBloodType = bloodType || "O+";
    const historyString = `Patient is a ${patientDetails?.gender || "adult"} born on ${patientDetails?.dateOfBirth || "Unknown"}. Vitals: Blood type ${userBloodType}, current heart rate ${heartRate} bpm. Medical Allergies: ${userAllergies}. Known clinical diagnosis history: ${prevDiagnosis}.`;

    try {
      const res = await fetch("/api/ai/wellness-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ history: historyString }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AuraAI failed to build health plan");
      setWellnessPlan(data);
    } catch (err: any) {
      setWellnessError(err.message || "Something went wrong during wellness plan generation.");
    } finally {
      setIsGeneratingWellness(false);
    }
  };

  // Handle Drag & Drop
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    setIsUploading(true);
    setUploadError("");
    try {
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("File exceeds maximum upload size of 5MB");
      }
      
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64 = reader.result as string;
        const sizeStr = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
        await onUploadDocument(file.name, base64, sizeStr);
        setIsUploading(false);
      };
    } catch (err: any) {
      setUploadError(err.message);
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSuccess("Profile settings successfully updated!");
    setTimeout(() => setSettingsSuccess(""), 4000);
  };

  // Filter next confirmed/pending appointment
  const nextAppointment = appointments
    .filter(a => a.status === "confirmed" || a.status === "pending")
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  const unreadNotifications = notifications.filter(n => !n.isRead);

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col md:flex-row">
      
      {/* Sidebar Layout */}
      <aside className="w-full md:w-72 bg-surface-container-low/60 backdrop-blur-2xl border-r border-white/10 p-6 flex flex-col gap-8 shrink-0">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate("landing")}>
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-display text-2xl font-bold text-primary tracking-tight">AuraHealth</span>
        </div>

        {/* User Mini Card */}
        <div className="glass-card p-4 rounded-2xl flex items-center gap-3 border border-white/5">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-primary/30">
            <img 
              className="w-full h-full object-cover" 
              src={currentUser?.avatar || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200&h=200"} 
              alt={currentUser?.name} 
            />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold truncate text-on-surface">{currentUser?.name}</p>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">Patient ID: #A{patientDetails?.id?.slice(-4) || "705"}</p>
          </div>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-1 space-y-1.5">
          {[
            { id: "dashboard", label: "Dashboard", icon: Activity },
            { id: "schedule", label: "Appointments", icon: Calendar },
            { id: "documents", label: "Medical Documents", icon: FileText },
            { id: "prescriptions", label: "Prescriptions", icon: Clipboard },
            { id: "wellness", label: "AuraAI Wellness", icon: Sparkles },
            { id: "settings", label: "Profile & Settings", icon: Settings },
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

        <div className="space-y-4">
          <button 
            onClick={() => onNavigate("doctor-listing")}
            className="w-full py-3.5 bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-xl font-bold text-xs shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-4 h-4" /> Book Appointment
          </button>
          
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
            <span className="text-xs font-bold text-primary tracking-widest uppercase">Patient Workspace</span>
            <h1 className="font-display text-3xl font-bold text-on-surface mt-1">
              Welcome back, {currentUser?.name?.split(" ")[0] || "Alex"}.
            </h1>
            <p className="text-xs text-on-surface-variant/80 italic mt-0.5">Your vital medical metrics are looking stable today.</p>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Stats Pill */}
            <div className="hidden lg:flex items-center gap-3 px-4 py-2 rounded-2xl bg-surface-container-low/80 border border-white/5 text-xs text-on-surface">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-tertiary"></span>
              </span>
              Clinical Server Connected
            </div>

            {/* Notification Badge */}
            <div className="relative group cursor-pointer" onClick={() => onNavigate("notifications")}>
              <div className="w-11 h-11 rounded-full glass-card flex items-center justify-center text-primary hover:bg-white/5">
                <Bell className="w-5 h-5" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-3 h-3 bg-tertiary rounded-full border-2 border-surface animate-bounce" />
                )}
              </div>
            </div>
          </div>
        </header>

        {activeTab === "dashboard" && (
          /* Dashboard Tab */
          <div className="space-y-8 animate-fadeIn">
            
            {/* Vital Bento Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Next Appointment Card */}
              <div className="glass-card p-6 rounded-3xl relative overflow-hidden group">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-primary/10 rounded-full blur-3xl transition-all group-hover:bg-primary/20" />
                
                <div className="flex items-center justify-between mb-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
                    <Calendar className="w-5 h-5" />
                  </div>
                  {nextAppointment ? (
                    <span className="text-[10px] font-bold text-tertiary px-3 py-1 bg-tertiary/10 rounded-full uppercase tracking-wider">
                      {nextAppointment.status}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-on-surface-variant/40 px-3 py-1 bg-white/5 rounded-full uppercase tracking-wider">
                      No Booking
                    </span>
                  )}
                </div>

                <h3 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Next Session</h3>
                {nextAppointment ? (
                  <>
                    <p className="font-display text-2xl font-bold text-on-surface mt-1.5">
                      {new Date(nextAppointment.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                    <p className="text-sm text-on-surface mt-1 font-semibold leading-snug">
                      Cardiology Consult with <span className="text-primary underline decoration-primary/30">{nextAppointment.doctorName}</span>
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mt-4">
                      <Clock className="w-4 h-4 text-primary" />
                      <span>{nextAppointment.time} AM (CET)</span>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="font-display text-xl font-bold text-on-surface-variant mt-2">No upcoming sessions</p>
                    <button 
                      onClick={() => onNavigate("doctor-listing")}
                      className="text-xs text-primary font-bold flex items-center gap-1.5 mt-4 hover:underline cursor-pointer"
                    >
                      Book a Specialist <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Heart Rate Simulator */}
              <div className="glass-card p-6 rounded-3xl relative overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Vitals Pulse</h3>
                    <div className="flex items-baseline gap-1 mt-1.5">
                      <span className="font-display text-4xl font-bold text-primary">{heartRate}</span>
                      <span className="text-xs font-semibold text-on-surface-variant">BPM</span>
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-error/10 flex items-center justify-center text-error">
                    <Heart className="w-5 h-5 fill-error animate-pulse" />
                  </div>
                </div>

                {/* Animated Electrocardiogram heartbeat wave path simulation */}
                <div className="h-16 w-full mt-4 flex items-center">
                  <svg className="w-full h-12 text-primary/30" viewBox="0 0 100 20" preserveAspectRatio="none">
                    <path 
                      d="M 0 10 L 20 10 L 25 2 L 30 18 L 35 10 L 50 10 L 55 5 L 60 15 L 65 10 L 80 10 L 85 0 L 90 20 L 95 10 L 100 10" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="1.5"
                    />
                    <path 
                      d="M 0 10 L 20 10 L 25 2 L 30 18 L 35 10 L 50 10 L 55 5 L 60 15 L 65 10 L 80 10 L 85 0 L 90 20 L 95 10 L 100 10" 
                      fill="none" 
                      stroke="#89ceff" 
                      strokeWidth="1.5"
                      strokeDasharray="100"
                      strokeDashoffset="100"
                      className="animate-[dash_2s_linear_infinite]"
                      style={{
                        animation: "dash 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite"
                      }}
                    />
                  </svg>
                </div>
              </div>

              {/* Health Aura Score */}
              <div className="glass-card p-6 rounded-3xl flex flex-col justify-between">
                <h3 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider text-center">Health Aura Index</h3>
                <div className="relative flex items-center justify-center mt-3">
                  <div className="w-24 h-24 rounded-full border-[5px] border-white/5 flex items-center justify-center relative">
                    <div className="absolute inset-0 rounded-full border-[5px] border-t-tertiary border-r-primary border-b-primary/40 border-l-transparent rotate-45" />
                    <span className="font-display text-2xl font-black text-on-surface">94%</span>
                  </div>
                </div>
                <p className="text-center text-xs text-tertiary font-semibold mt-4">Excellent clinical standing (+2% vs last week)</p>
              </div>

            </div>

            {/* Timeline and Upload Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Medical Timeline */}
              <div className="lg:col-span-8 glass-card p-6 md:p-8 rounded-[32px] space-y-6">
                <h3 className="font-display text-lg font-bold flex items-center gap-2"><Clock className="w-5 h-5 text-primary" /> Care & Treatment History</h3>
                
                <div className="relative border-l border-white/10 pl-8 ml-3 space-y-8">
                  {appointments.length > 0 ? (
                    appointments.map(app => (
                      <div key={app.id} className="relative">
                        <div className={`absolute -left-[41px] top-1.5 w-6 h-6 rounded-full flex items-center justify-center border-4 border-surface ${app.status === 'confirmed' ? 'bg-tertiary' : 'bg-primary'}`}>
                          <CheckCircle className="w-3 h-3 text-on-surface" />
                        </div>
                        <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                          {new Date(app.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} • {app.time} AM
                        </span>
                        <h4 className="text-sm font-bold text-on-surface mt-1">{app.doctorSpecialty} Session with {app.doctorName}</h4>
                        <p className="text-xs text-on-surface-variant/80 mt-1 max-w-lg leading-relaxed">{app.notes || "No special consultation notes logged."}</p>
                        <div className="flex gap-2 mt-3">
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${app.status === 'confirmed' ? 'bg-tertiary/10 text-tertiary' : 'bg-primary/10 text-primary'}`}>
                            {app.status}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-sm text-on-surface-variant">No consultation history yet.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Medical Records / Drag & Drop Upload */}
              <div className="lg:col-span-4 glass-card p-6 rounded-[32px] flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-base font-bold flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-secondary" /> Medical Folders
                  </h3>

                  <div className="space-y-3 custom-scrollbar overflow-y-auto max-h-[160px] pr-1">
                    {documents.map(doc => (
                      <div key={doc.id} className="p-3.5 bg-surface-container-low/40 border border-white/5 rounded-2xl flex items-center justify-between hover:bg-white/5 transition-colors">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <FileText className="w-5 h-5 text-secondary shrink-0" />
                          <div className="overflow-hidden">
                            <p className="text-xs font-bold text-on-surface truncate">{doc.name}</p>
                            <p className="text-[9px] text-on-surface-variant uppercase tracking-wider">{doc.size} • {new Date(doc.uploadedAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <a href={doc.url} download={doc.name} className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer shrink-0">
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Secure File Dropzone */}
                <div className="mt-6">
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${dragActive ? "border-primary bg-primary/5 scale-95" : "border-white/10 hover:border-primary/50"}`}
                  >
                    <input 
                      type="file" 
                      id="doc-upload" 
                      className="hidden" 
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.jpg,.png"
                    />
                    <label htmlFor="doc-upload" className="flex flex-col items-center gap-2 cursor-pointer">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <Upload className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-on-surface">
                        {isUploading ? "Uploading Securely..." : "Drop files or Browse"}
                      </span>
                      <span className="text-[9px] text-on-surface-variant/70 uppercase">Max Size: 5MB (.pdf, .png, .jpg)</span>
                    </label>
                  </div>
                  {uploadError && <p className="text-[11px] text-error mt-2 text-center">{uploadError}</p>}
                </div>

              </div>

            </div>

          </div>
        )}

        {activeTab === "schedule" && (
          /* Appointments Tab */
          <div className="space-y-6 animate-fadeIn">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-display text-xl font-bold">Appointment Scheduling History</h2>
                <p className="text-xs text-on-surface-variant">Review status logs of bookings and medical consultation schedules.</p>
              </div>
              <button 
                onClick={() => onNavigate("doctor-listing")}
                className="px-5 py-2.5 bg-primary text-on-primary rounded-full text-xs font-bold shadow-md shadow-primary/10 flex items-center gap-2 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" /> Book New Appointment
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {appointments.length > 0 ? (
                appointments.map(app => (
                  <div key={app.id} className="p-5 glass-card rounded-2xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full overflow-hidden border border-white/10 shrink-0">
                        <img className="w-full h-full object-cover" src={app.doctorAvatar || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200&h=200"} alt={app.doctorName} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-on-surface">{app.doctorName}</h4>
                        <p className="text-xs text-primary font-medium uppercase tracking-wide">{app.doctorSpecialty}</p>
                        <p className="text-[11px] text-on-surface-variant/80 italic mt-1">"{app.notes || "No special diagnostic notes provided."}"</p>
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                      <span className="text-xs text-on-surface-variant font-medium">{app.date} @ {app.time} AM</span>
                      <div className="flex gap-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${app.status === 'confirmed' ? 'bg-tertiary/10 text-tertiary' : app.status === 'pending' ? 'bg-primary/10 text-primary' : 'bg-white/5 text-on-surface-variant'}`}>
                          {app.status}
                        </span>
                        {app.status === "pending" && (
                          <button 
                            onClick={() => onUpdateAppointmentStatus(app.id, "cancelled")}
                            className="text-[10px] font-bold bg-error/10 hover:bg-error/20 text-error px-3 py-1 rounded-full transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 glass-card rounded-2xl border border-dashed border-white/10">
                  <p className="text-sm text-on-surface-variant">No appointments registered yet.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "documents" && (
          /* Documents Tab */
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="font-display text-xl font-bold">Medical Documents Safe</h2>
              <p className="text-xs text-on-surface-variant">Manage and access your medical history documents and clinical reports.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Document upload card */}
              <div className="glass-card p-6 rounded-2xl border border-dashed border-white/15 flex flex-col justify-center items-center text-center">
                <Upload className="w-10 h-10 text-primary mb-4" />
                <p className="text-sm font-bold">Secure Medical File Deposit</p>
                <p className="text-xs text-on-surface-variant max-w-xs mt-2">Upload diagnostics, test forms, or MRI findings in absolute encrypted confidentiality.</p>
                
                <input 
                  type="file" 
                  id="direct-doc-upload" 
                  className="hidden" 
                  onChange={handleFileChange}
                />
                <label 
                  htmlFor="direct-doc-upload"
                  className="mt-6 px-6 py-2.5 bg-primary text-on-primary font-bold text-xs rounded-full shadow-lg shadow-primary/10 hover:brightness-110 cursor-pointer active:scale-95 transition-all"
                >
                  Upload Local File
                </label>
              </div>

              {/* Document Lists */}
              <div className="space-y-4">
                {documents.length > 0 ? (
                  documents.map(doc => (
                    <div key={doc.id} className="p-4 glass-card rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-on-surface">{doc.name}</p>
                          <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">{doc.size} • {new Date(doc.uploadedAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <a href={doc.url} download={doc.name} className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-primary cursor-pointer transition-colors">
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-on-surface-variant text-sm">
                    No documents uploaded.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "prescriptions" && (
          /* Prescriptions Tab */
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="font-display text-xl font-bold">Digital Prescriptions Hub</h2>
              <p className="text-xs text-on-surface-variant">Active medications and pharmacotherapy guides assigned by your care physicians.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {prescriptions.length > 0 ? (
                prescriptions.map(pres => (
                  <div key={pres.id} className="glass-card p-6 rounded-3xl space-y-4 border border-white/5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-tertiary/10 text-tertiary px-3 py-1 rounded-bl-2xl text-[10px] font-bold uppercase tracking-wider">
                      Active RX
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Assigned By</span>
                      <h4 className="text-sm font-bold text-on-surface">{pres.doctorName}</h4>
                    </div>

                    <div className="p-4 bg-surface-container-low/50 rounded-2xl border border-white/5 space-y-2">
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Diagnosis</span>
                      <p className="text-xs font-bold text-on-surface">{pres.diagnosis}</p>
                      
                      <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block pt-2">Medicines / Dosage</span>
                      <p className="text-xs font-medium text-on-surface">{pres.medicines}</p>
                    </div>

                    {pres.notes && (
                      <div>
                        <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">Doctor Notes</span>
                        <p className="text-xs text-on-surface-variant/90 leading-relaxed mt-1">{pres.notes}</p>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-16 glass-card rounded-3xl border border-dashed border-white/10">
                  <Clipboard className="w-10 h-10 text-on-surface-variant/40 mx-auto mb-3" />
                  <p className="text-sm text-on-surface-variant">No digital prescriptions active.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          /* Profile and Settings Tab */
          <div className="max-w-2xl glass-card p-6 md:p-8 rounded-[32px] space-y-6 animate-fadeIn">
            <div>
              <h2 className="font-display text-xl font-bold">Patient Settings</h2>
              <p className="text-xs text-on-surface-variant">Keep your medical records, contact information, and health properties updated.</p>
            </div>

            {settingsSuccess && (
              <div className="p-4 bg-tertiary/10 border border-tertiary/20 rounded-2xl flex items-center gap-3 text-xs text-tertiary animate-pulse">
                <CheckCircle className="w-5 h-5 shrink-0" />
                <span>{settingsSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Account Email</label>
                  <input 
                    type="email" 
                    disabled 
                    value={currentUser?.email || ""} 
                    className="w-full bg-surface-container-low/20 border border-white/5 rounded-2xl py-3 px-4 text-xs text-on-surface-variant/60 cursor-not-allowed outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Contact Phone</label>
                  <input 
                    type="text" 
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-3 px-4 text-xs text-on-surface outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Date of Birth</label>
                  <input 
                    type="text" 
                    disabled 
                    value={patientDetails?.dateOfBirth || "N/A"} 
                    className="w-full bg-surface-container-low/20 border border-white/5 rounded-2xl py-3 px-4 text-xs text-on-surface-variant/60 cursor-not-allowed outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Blood Group</label>
                  <select 
                    value={bloodType} 
                    onChange={(e) => setBloodType(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-3 px-4 text-xs text-on-surface outline-none"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">System Allergies & Pathologies</label>
                  <input 
                    type="text" 
                    value={allergies} 
                    onChange={(e) => setAllergies(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-3 px-4 text-xs text-on-surface outline-none transition-all"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="px-8 py-3.5 bg-primary text-on-primary font-bold text-xs rounded-2xl hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-primary/20 cursor-pointer"
              >
                Save Profile Vitals
              </button>
            </form>
          </div>
        )}

        {activeTab === "wellness" && (
          /* AuraAI Wellness & Diet Planner Tab */
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <h2 className="font-display text-xl font-bold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-secondary animate-pulse" />
                  AuraAI Wellness Optimizer
                </h2>
                <p className="text-xs text-on-surface-variant">Dynamic clinical fitness trackers, target nutrition, and healing regimes derived from your health metrics.</p>
              </div>

              <button
                onClick={handleGenerateWellnessPlan}
                disabled={isGeneratingWellness}
                className="px-6 py-3 bg-gradient-to-r from-primary via-secondary to-tertiary text-on-primary font-bold text-xs rounded-xl shadow-lg shadow-primary/20 hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer self-start sm:self-auto"
              >
                {isGeneratingWellness ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating Plan...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Build Custom Wellness Plan
                  </>
                )}
              </button>
            </div>

            {wellnessError && (
              <div className="p-4 bg-error/10 border border-error/20 rounded-2xl text-xs text-error">
                {wellnessError}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Health Profile Summary */}
              <div className="lg:col-span-4 space-y-6">
                <div className="glass-card p-6 rounded-3xl space-y-4">
                  <h3 className="font-display text-xs font-bold text-on-surface-variant uppercase tracking-wider block">Health Vitals Summary</h3>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-center">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Heart Rate</span>
                      <span className="text-xl font-bold text-error flex items-center gap-1 mt-1">
                        <Heart className="w-4 h-4 fill-error animate-pulse" />
                        {heartRate} <span className="text-[10px] text-slate-400 font-normal">bpm</span>
                      </span>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-center">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Blood Type</span>
                      <span className="text-xl font-bold text-primary mt-1">{bloodType}</span>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Registered Allergies</span>
                      <p className="font-medium text-on-surface mt-0.5">{allergies || "No allergies documented."}</p>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Clinical Specialty Matches</span>
                      <p className="font-medium text-on-surface mt-0.5">Cardiology, General Practice, Pediatrics</p>
                    </div>
                  </div>
                </div>

                <div className="p-5 bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 rounded-3xl text-xs space-y-2">
                  <span className="font-bold text-primary flex items-center gap-1.5">
                    <Shield className="w-4 h-4" /> Secure Processing
                  </span>
                  <p className="text-on-surface-variant leading-relaxed">
                    AuraAI uses sandboxed context generation to analyze medical properties and create physical fitness regimes. Always verify advice with your attending physician.
                  </p>
                </div>
              </div>

              {/* Right Column: AI Plan Display */}
              <div className="lg:col-span-8">
                {wellnessPlan ? (
                  <div className="glass-card p-6 md:p-8 rounded-[32px] space-y-6 bg-white/70 backdrop-blur-xl border border-slate-100 relative overflow-hidden animate-fadeIn">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-secondary/5 rounded-full blur-3xl pointer-events-none" />

                    <div className="space-y-2">
                      <h3 className="font-display text-base font-bold text-on-surface">Your AuraAI Wellness Strategy</h3>
                      <p className="text-xs text-on-surface-variant leading-relaxed">Generated on {new Date().toLocaleDateString()}</p>
                    </div>

                    {/* Insights Block */}
                    <div className="p-4 bg-primary/5 rounded-2xl border border-primary/15 text-xs text-primary leading-relaxed font-medium italic">
                      "{wellnessPlan.wellnessInsights}"
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                      {/* Dietary Regimen */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-tertiary" />
                          Target Dietary Plan
                        </h4>
                        <ul className="space-y-2">
                          {wellnessPlan.dietaryFocus.map((focus, i) => (
                            <li key={i} className="text-xs text-on-surface flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-tertiary mt-1.5 shrink-0" />
                              <span>{focus}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Therapeutic Recovery */}
                      <div className="space-y-3 p-5 bg-slate-50 rounded-2xl border border-slate-100/70">
                        <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                          <Activity className="w-4 h-4 text-primary" />
                          Therapeutic & Rest Advice
                        </h4>
                        <p className="text-xs text-on-surface-variant leading-relaxed font-medium">
                          {wellnessPlan.recoveryAdvice}
                        </p>
                      </div>
                    </div>

                    {/* Milestones Checklist */}
                    <div className="space-y-3 pt-4 border-t border-slate-100">
                      <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Recommended Weekly Milestones</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {wellnessPlan.weeklyMilestones.map((milestone, i) => (
                          <div key={i} className="p-4 bg-white border border-slate-200/60 rounded-xl flex items-start gap-2.5 shadow-sm shadow-slate-100">
                            <CheckCircle className="w-4 h-4 text-tertiary shrink-0 mt-0.5" />
                            <span className="text-xs font-semibold text-on-surface leading-tight">{milestone}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center py-20 p-6 glass-card rounded-[32px] border border-dashed border-white/10 min-h-[400px]">
                    <Sparkles className="w-12 h-12 text-slate-300 animate-pulse mb-4" />
                    <h3 className="font-display text-base font-bold text-on-surface mb-2">No active Wellness Plan generated</h3>
                    <p className="text-xs text-on-surface-variant max-w-sm leading-relaxed mb-6">Click the button above to synthesize clinical history and vital metrics, creating a complete personalized wellness schedule.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
