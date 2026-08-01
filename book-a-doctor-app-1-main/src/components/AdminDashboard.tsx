import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, UserCheck, Star, Users, Calendar, DollarSign, Activity, 
  Trash2, Search, Check, AlertCircle, RefreshCw, LogOut, FileText, Bell,
  Sparkles
} from "lucide-react";

interface AdminDashboardProps {
  currentUser: any;
  onNavigate: (page: string, params?: any) => void;
  onLogout: () => void;
}

export default function AdminDashboard({ currentUser, onNavigate, onLogout }: AdminDashboardProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // AuraAI states
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditError, setAuditError] = useState("");
  const [auditResult, setAuditResult] = useState<{
    sentimentAnalysis: string;
    operationalAdvice: string;
    recommendations: string[];
  } | null>(null);

  const handleGenerateAudit = async () => {
    setIsAuditing(true);
    setAuditError("");
    setAuditResult(null);

    const sampleReviews = [
      { rating: 5, text: "AuraHealth has completely streamlined how I book clinical specialists!" },
      { rating: 5, text: "The electronic prescription transmission is incredibly fast." },
      { rating: 4, text: "Specialists are extremely professional, but wait times could be slightly shorter." }
    ];

    try {
      const res = await fetch("/api/ai/admin-audit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          analytics: analytics || {},
          reviews: sampleReviews
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AuraAI audit generation failed");
      setAuditResult(data);
    } catch (err: any) {
      setAuditError(err.message || "Something went wrong during operational audit.");
    } finally {
      setIsAuditing(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError("");
    const token = localStorage.getItem("token");
    try {
      // Fetch users
      const usersRes = await fetch("/api/admin/users", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const usersData = await usersRes.json();
      if (!usersRes.ok) throw new Error(usersData.error || "Failed to load users");
      setUsers(usersData);

      // Fetch analytics
      const analyticsRes = await fetch("/api/admin/analytics", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const analyticsData = await analyticsRes.json();
      if (!analyticsRes.ok) throw new Error(analyticsData.error || "Failed to load analytics");
      setAnalytics(analyticsData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApproveDoctor = async (doctorId: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`/api/admin/doctors/${doctorId}/approve`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to approve doctor");
      
      // Refresh
      await fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const pendingDoctors = users.filter(u => u.role === "doctor" && u.details && !u.details.isApproved);
  const approvedDoctors = users.filter(u => u.role === "doctor" && u.details && u.details.isApproved);
  const patients = users.filter(u => u.role === "patient");

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col md:flex-row">
      
      {/* Sidebar Nav */}
      <aside className="w-full md:w-72 bg-surface-container-low/60 backdrop-blur-2xl border-r border-white/10 p-6 flex flex-col gap-8 shrink-0">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate("landing")}>
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-display text-2xl font-bold text-primary tracking-tight">AuraHealth</span>
        </div>

        <div className="glass-card p-4 rounded-2xl flex items-center gap-3 border border-white/5">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-tertiary/30">
            <img 
              className="w-full h-full object-cover" 
              src={currentUser?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200&h=200"} 
              alt={currentUser?.name} 
            />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold truncate text-on-surface">{currentUser?.name}</p>
            <p className="text-[9px] text-tertiary font-bold uppercase tracking-wider">Master Platform Admin</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5">
          <button className="w-full flex items-center gap-3.5 px-4 py-3 bg-primary-container text-on-primary-container rounded-xl text-xs font-bold transition-all shadow-md">
            <Activity className="w-5 h-5" />
            Platform Control
          </button>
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
        
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div>
            <span className="text-xs font-bold text-tertiary tracking-widest uppercase">Platform Control Tower</span>
            <h1 className="font-display text-3xl font-bold text-on-surface mt-1">Platform Analytics</h1>
            <p className="text-xs text-on-surface-variant/80 italic mt-0.5">Global management of patient logs and verified practitioner registries.</p>
          </div>

          <button 
            onClick={fetchData}
            className="px-4 py-2 bg-surface-container-low border border-white/5 rounded-2xl text-xs font-bold text-primary flex items-center gap-2 hover:bg-white/5 active:scale-95 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Reload Stream
          </button>
        </header>

        {error && (
          <div className="p-4 bg-error/10 border border-error/20 rounded-2xl flex items-center gap-3 text-xs text-error">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-semibold text-on-surface-variant">Gathering clinical records...</span>
          </div>
        ) : (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Live Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="glass-card p-6 rounded-3xl">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Total Patients</span>
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <p className="font-display text-3xl font-bold text-on-surface mt-2">{analytics?.totalPatients || 0}</p>
                <div className="text-[10px] text-tertiary mt-1">Aura health registries active</div>
              </div>

              <div className="glass-card p-6 rounded-3xl">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Verified Doctors</span>
                  <UserCheck className="w-5 h-5 text-tertiary" />
                </div>
                <p className="font-display text-3xl font-bold text-on-surface mt-2">{analytics?.approvedDoctors || 0}</p>
                <div className="text-[10px] text-tertiary mt-1">{analytics?.pendingDoctors || 0} registrations awaiting review</div>
              </div>

              <div className="glass-card p-6 rounded-3xl">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Total Appointments</span>
                  <Calendar className="w-5 h-5 text-secondary" />
                </div>
                <p className="font-display text-3xl font-bold text-on-surface mt-2">{analytics?.totalAppointments || 0}</p>
                <div className="text-[10px] text-on-surface-variant/80 mt-1">{analytics?.pendingAppointments || 0} pending sessions</div>
              </div>

              <div className="glass-card p-6 rounded-3xl">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Gross Platform Revenue</span>
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
                <p className="font-display text-3xl font-bold text-on-surface mt-2">${analytics?.totalRevenue || 0}</p>
                <div className="text-[10px] text-tertiary mt-1">100% payout alignment complete</div>
              </div>
            </div>

            {/* Doctor Approvals Queue */}
            <div className="glass-card p-6 md:p-8 rounded-[32px] space-y-6">
              <h2 className="font-display text-lg font-bold flex items-center gap-2 text-primary">
                <ShieldAlert className="w-5 h-5" /> Doctor Approvals Vetting Queue ({pendingDoctors.length})
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pendingDoctors.length > 0 ? (
                  pendingDoctors.map(doc => (
                    <div key={doc.id} className="p-5 bg-surface-container-low/40 rounded-2xl border border-white/5 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10 shrink-0">
                          <img className="w-full h-full object-cover" src={doc.avatar} alt={doc.name} />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-on-surface">{doc.name}</h4>
                          <p className="text-[10px] text-primary font-bold uppercase tracking-wider">{doc.details?.specialty}</p>
                        </div>
                      </div>

                      <div className="text-[11px] text-on-surface-variant space-y-1">
                        <p><strong>Practice Location:</strong> {doc.details?.location}</p>
                        <p><strong>Hourly Consult fee:</strong> ${doc.details?.rate} / hr</p>
                        <p className="italic line-clamp-2 pt-2 border-t border-white/5 mt-2">"{doc.details?.bio}"</p>
                      </div>

                      <button 
                        onClick={() => handleApproveDoctor(doc.details?.id)}
                        className="w-full py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl shadow-md shadow-primary/10 hover:brightness-110 cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" /> Approve Registration
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 text-center py-8 text-on-surface-variant/80 text-sm italic">
                    Platform Practitioner queue is currently clear of pending approvals.
                  </div>
                )}
              </div>
            </div>

            {/* Analytics Trends and Platform Registries */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Analytics Graph using clean custom inline SVGs */}
              <div className="lg:col-span-7 glass-card p-6 rounded-[32px] space-y-6">
                <h3 className="font-display text-base font-bold">Consultation Volume Trends</h3>
                
                <div className="h-44 w-full flex items-end justify-between px-4 pt-4 border-b border-l border-white/10 relative">
                  {/* Grid Lines */}
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none border-b border-white/5 pb-1">
                    <div className="w-full border-t border-white/5" />
                    <div className="w-full border-t border-white/5" />
                    <div className="w-full border-t border-white/5" />
                  </div>

                  {/* SVG Line representation */}
                  <svg className="absolute inset-0 w-full h-full text-primary/10" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path d="M 0 90 Q 25 50 50 40 T 100 10 L 100 100 L 0 100 Z" fill="currentColor" />
                    <path d="M 0 90 Q 25 50 50 40 T 100 10" fill="none" stroke="#89ceff" strokeWidth="2" />
                  </svg>

                  {/* Horizontal Bar representations */}
                  {["May", "Jun", "Jul", "Aug", "Sep", "Oct"].map((month, idx) => {
                    const heights = [30, 45, 60, 55, 75, 90];
                    return (
                      <div key={idx} className="flex flex-col items-center gap-2 z-10">
                        <div 
                          className="w-8 bg-gradient-to-t from-primary/20 to-primary rounded-t-lg transition-all duration-1000"
                          style={{ height: `${heights[idx] * 1.2}px` }}
                        />
                        <span className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider">{month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Specialties distribution */}
              <div className="lg:col-span-5 glass-card p-6 rounded-[32px] space-y-6">
                <h3 className="font-display text-base font-bold">Registry Specialty Distribution</h3>
                <div className="space-y-4">
                  {[
                    { specialty: "Cardiology", percentage: 45, color: "bg-primary" },
                    { specialty: "Neurology", percentage: 30, color: "bg-secondary" },
                    { specialty: "Pediatrics", percentage: 25, color: "bg-tertiary" },
                  ].map((s, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{s.specialty}</span>
                        <span>{s.percentage}%</span>
                      </div>
                      <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                        <div className={`h-full ${s.color} rounded-full`} style={{ width: `${s.percentage}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* AuraAI Clinical Operational Auditor Section */}
            <div className="glass-panel p-6 md:p-8 rounded-[36px] border border-white/10 shadow-xl bg-gradient-to-br from-white via-surface-container-low/40 to-slate-50 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-5 mb-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-secondary tracking-widest uppercase flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-secondary animate-pulse" />
                    AuraAI Operational Intelligence
                  </span>
                  <h3 className="font-display text-lg font-bold text-on-surface">Clinic Operations Audit</h3>
                  <p className="text-xs text-on-surface-variant">Sift through database stats and user feedback reviews to isolate clinic blockages and optimize layouts.</p>
                </div>

                <button
                  onClick={handleGenerateAudit}
                  disabled={isAuditing}
                  className="px-5 py-2.5 bg-gradient-to-r from-secondary to-primary text-on-primary font-bold text-xs rounded-xl shadow-md hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer self-start sm:self-auto"
                >
                  {isAuditing ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Analyzing Records...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate AI Audit
                    </>
                  )}
                </button>
              </div>

              {auditError && (
                <div className="p-4 bg-error/10 border border-error/20 rounded-2xl text-xs text-error">
                  {auditError}
                </div>
              )}

              {auditResult ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">Executive Feedback Sentiment</span>
                      <p className="text-xs text-on-surface-variant leading-relaxed mt-1">{auditResult.sentimentAnalysis}</p>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">Operational Optimization Advice</span>
                      <p className="text-xs text-on-surface-variant leading-relaxed mt-1">{auditResult.operationalAdvice}</p>
                    </div>
                  </div>

                  <div className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-3">
                    <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1">
                      <Check className="w-4 h-4 text-tertiary" />
                      Recommended Interventions
                    </h4>
                    <ul className="space-y-2.5">
                      {auditResult.recommendations.map((rec, i) => (
                        <li key={i} className="text-xs text-on-surface flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary mt-1.5 shrink-0" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-xs text-on-surface-variant/80 italic">
                  Launch the audit generator to compile feedback channels and practitioner registry stats.
                </div>
              )}
            </div>

            {/* Global Registries Directory */}
            <div className="glass-card p-6 rounded-[32px] space-y-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold">Global Member Directory</h3>
                  <p className="text-xs text-on-surface-variant">View details and role listings of registered patient and doctor accounts.</p>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/75" />
                  <input 
                    type="text" 
                    placeholder="Search name, email, role..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-surface-container-low/40 border border-white/5 focus:border-primary/50 rounded-2xl py-2.5 pl-10 pr-4 text-xs text-on-surface outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-on-surface-variant border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                      <th className="py-4">User Details</th>
                      <th className="py-4">Account Role</th>
                      <th className="py-4">Registry Info</th>
                      <th className="py-4">Registered Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.map(user => (
                      <tr key={user.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-4 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full overflow-hidden border border-white/10">
                            <img className="w-full h-full object-cover" src={user.avatar} alt={user.name} />
                          </div>
                          <div>
                            <p className="font-bold text-on-surface">{user.name}</p>
                            <p className="text-[10px] text-on-surface-variant/80">{user.email}</p>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${user.role === 'admin' ? 'bg-error/10 text-error' : user.role === 'doctor' ? 'bg-primary/10 text-primary' : 'bg-tertiary/10 text-tertiary'}`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="py-4">
                          {user.role === "patient" && (
                            <span>Blood: {user.details?.bloodType || "O+"} • Allergies: {user.details?.allergies || "None"}</span>
                          )}
                          {user.role === "doctor" && (
                            <span>{user.details?.specialty} • ${user.details?.rate}/hr</span>
                          )}
                          {user.role === "admin" && (
                            <span>Operations Control</span>
                          )}
                        </td>
                        <td className="py-4">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
