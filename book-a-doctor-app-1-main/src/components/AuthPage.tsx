import React, { useState } from "react";
import { 
  User, Mail, Lock, Shield, ArrowLeft, Phone, Calendar, 
  Heart, AlertCircle, Stethoscope, MapPin, DollarSign, Activity
} from "lucide-react";
import { motion } from "motion/react";

interface AuthPageProps {
  onAuthSuccess: (token: string, user: any, patientDetails?: any, doctorDetails?: any) => void;
  onNavigate: (page: string) => void;
}

export default function AuthPage({ onAuthSuccess, onNavigate }: AuthPageProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("Female");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [bloodType, setBloodType] = useState("O+");
  const [allergies, setAllergies] = useState("");
  
  // Doctor fields
  const [specialty, setSpecialty] = useState("Cardiology");
  const [location, setLocation] = useState("");
  const [experience, setExperience] = useState("");
  const [bio, setBio] = useState("");
  const [rate, setRate] = useState("");

  // Password reset state
  const [isResetting, setIsResetting] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const endpoint = isSignUp ? "/api/auth/register" : "/api/auth/login";
    const body: any = { email, password };

    if (isSignUp) {
      body.name = name;
      body.role = role;
      if (role === "patient") {
        body.gender = gender;
        body.dateOfBirth = dateOfBirth;
        body.phone = phone;
        body.bloodType = bloodType;
        body.allergies = allergies;
      } else {
        body.specialty = specialty;
        body.location = location;
        body.experience = Number(experience);
        body.bio = bio;
        body.rate = Number(rate);
      }
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      // Success
      onAuthSuccess(data.token, data.user, data.patientDetails, data.doctorDetails);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResetSuccess("");

    if (!resetEmail || !resetPassword) {
      setError("Please fill in both fields");
      return;
    }

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail, newPassword: resetPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Password reset failed");
      setResetSuccess("Your password has been successfully reset! You can now log in.");
      setTimeout(() => {
        setIsResetting(false);
        setIsSignUp(false);
      }, 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center items-center py-12 px-6 relative">
      {/* Background glow elements */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Top logo */}
      <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => onNavigate("landing")}>
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary">
          <Activity className="w-5 h-5" />
        </div>
        <span className="font-display text-2xl font-bold text-primary">AuraHealth</span>
      </div>

      <div className="w-full max-w-xl glass-panel p-8 md:p-10 rounded-[36px] shadow-2xl relative border border-white/10">
        <button 
          onClick={() => onNavigate("landing")}
          className="absolute top-6 left-6 flex items-center gap-2 text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>

        {isResetting ? (
          /* Password Reset UI */
          <div className="space-y-6 pt-6">
            <div className="text-center">
              <h2 className="font-display text-2xl font-bold text-on-surface">Reset Password</h2>
              <p className="text-sm text-on-surface-variant mt-2">Enter your registered email and a new secure password.</p>
            </div>

            {error && (
              <div className="p-4 bg-error/10 border border-error/20 rounded-2xl flex items-center gap-3 text-xs text-error">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {resetSuccess && (
              <div className="p-4 bg-tertiary/10 border border-tertiary/20 rounded-2xl flex items-center gap-3 text-xs text-tertiary">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{resetSuccess}</span>
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-primary" />
                  <input 
                    type="email" 
                    required
                    placeholder="name@example.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-3 pl-11 pr-4 text-sm text-on-surface outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-primary" />
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••"
                    value={resetPassword}
                    onChange={(e) => setResetPassword(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-3 pl-11 pr-4 text-sm text-on-surface outline-none transition-all"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-3.5 bg-primary hover:brightness-110 text-on-primary font-bold text-sm rounded-2xl transition-all shadow-lg shadow-primary/10 cursor-pointer"
              >
                Set New Password
              </button>
            </form>

            <button 
              onClick={() => setIsResetting(false)}
              className="w-full text-center text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          /* Normal Sign In / Sign Up UI */
          <div className="space-y-8 pt-4">
            <div className="text-center">
              <h2 className="font-display text-2xl font-bold text-on-surface">
                {isSignUp ? "Create your account" : "Welcome back"}
              </h2>
              <p className="text-sm text-on-surface-variant mt-2">
                {isSignUp ? "Register as a patient or verified medical doctor" : "Access your AuraHealth medical clinical workspace"}
              </p>
            </div>

            {/* Error badge */}
            {error && (
              <div className="p-4 bg-error/10 border border-error/20 rounded-2xl flex items-center gap-3 text-xs text-error animate-pulse">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Role Tab (Only shown on signup) */}
            {isSignUp && (
              <div className="grid grid-cols-2 bg-surface-container-low/40 p-1.5 rounded-2xl border border-white/5">
                <button 
                  type="button"
                  onClick={() => setRole("patient")}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${role === "patient" ? "bg-primary text-on-primary shadow-md shadow-primary/10" : "text-on-surface-variant hover:text-on-surface"}`}
                >
                  I am a Patient
                </button>
                <button 
                  type="button"
                  onClick={() => setRole("doctor")}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${role === "doctor" ? "bg-primary text-on-primary shadow-md shadow-primary/10" : "text-on-surface-variant hover:text-on-surface"}`}
                >
                  I am a Doctor
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {isSignUp && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-primary" />
                    <input 
                      type="text" 
                      required
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-3 pl-11 pr-4 text-sm text-on-surface outline-none transition-all"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-primary" />
                  <input 
                    type="email" 
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-3 pl-11 pr-4 text-sm text-on-surface outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Password</label>
                  {!isSignUp && (
                    <button 
                      type="button"
                      onClick={() => { setError(""); setIsResetting(true); }}
                      className="text-xs text-primary hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-primary" />
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-3 pl-11 pr-4 text-sm text-on-surface outline-none transition-all"
                  />
                </div>
              </div>

              {/* Dynamic Patient Signup Fields */}
              {isSignUp && role === "patient" && (
                <div className="grid grid-cols-2 gap-4 animate-fadeIn">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Phone</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                      <input 
                        type="text" 
                        placeholder="+1 (555) 000-0000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-2.5 pl-10 pr-4 text-xs text-on-surface outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Date of Birth</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                      <input 
                        type="date" 
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-2.5 pl-10 pr-4 text-xs text-on-surface outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Gender</label>
                    <select 
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-2.5 px-4 text-xs text-on-surface outline-none transition-all"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Prefer Not To Say">Prefer Not To Say</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Blood Type</label>
                    <select 
                      value={bloodType}
                      onChange={(e) => setBloodType(e.target.value)}
                      className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-2.5 px-4 text-xs text-on-surface outline-none transition-all"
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
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Medical Allergies</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Penicillin, Peanuts (or 'None')"
                      value={allergies}
                      onChange={(e) => setAllergies(e.target.value)}
                      className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-2.5 px-4 text-xs text-on-surface outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Dynamic Doctor Signup Fields */}
              {isSignUp && role === "doctor" && (
                <div className="grid grid-cols-2 gap-4 animate-fadeIn">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Specialty</label>
                    <div className="relative">
                      <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                      <select 
                        value={specialty}
                        onChange={(e) => setSpecialty(e.target.value)}
                        className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-2.5 pl-10 pr-4 text-xs text-on-surface outline-none transition-all"
                      >
                        <option value="Cardiology">Cardiology</option>
                        <option value="Neurology">Neurology</option>
                        <option value="Pediatrics">Pediatrics</option>
                        <option value="Dermatology">Dermatology</option>
                        <option value="Ophthalmology">Ophthalmology</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                      <input 
                        type="text" 
                        placeholder="San Francisco, CA"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-2.5 pl-10 pr-4 text-xs text-on-surface outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Exp (Years)</label>
                    <input 
                      type="number" 
                      placeholder="10"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-2.5 px-4 text-xs text-on-surface outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Hourly Rate ($)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
                      <input 
                        type="number" 
                        placeholder="150"
                        value={rate}
                        onChange={(e) => setRate(e.target.value)}
                        className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-2.5 pl-10 pr-4 text-xs text-on-surface outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Short Professional Bio</label>
                    <textarea 
                      placeholder="Write a brief professional description for patients to see..."
                      rows={2}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 focus:ring-1 focus:ring-primary/20 rounded-2xl py-2.5 px-4 text-xs text-on-surface outline-none transition-all"
                    />
                  </div>
                </div>
              )}

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold text-sm rounded-2xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-2"
              >
                {loading ? "Processing..." : isSignUp ? "Sign Up & Register" : "Sign In"}
              </button>
            </form>

            <div className="text-center pt-2">
              <button 
                onClick={() => { setError(""); setIsSignUp(!isSignUp); }}
                className="text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
              >
                {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Create one"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
