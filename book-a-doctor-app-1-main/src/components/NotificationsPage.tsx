import React from "react";
import { ArrowLeft, Bell, Check, Inbox, MessageSquare, Trash, Activity } from "lucide-react";
import { Notification } from "../types";

interface NotificationsPageProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => Promise<void>;
  onNavigate: (page: string) => void;
  currentUser: any;
}

export default function NotificationsPage({
  notifications,
  onMarkAsRead,
  onNavigate,
  currentUser
}: NotificationsPageProps) {

  const handleBackToDashboard = () => {
    if (!currentUser) {
      onNavigate("landing");
    } else if (currentUser.role === "patient") {
      onNavigate("patient-dashboard");
    } else if (currentUser.role === "doctor") {
      onNavigate("doctor-dashboard");
    } else if (currentUser.role === "admin") {
      onNavigate("admin-dashboard");
    }
  };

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
          onClick={handleBackToDashboard}
          className="flex items-center gap-2 text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4.5 h-4.5" /> Back to Dashboard
        </button>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto px-6 py-12 space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold flex items-center gap-2">
            <Bell className="w-6 h-6 text-primary" /> Notifications & Alerts Center
          </h2>
          <p className="text-xs text-on-surface-variant">Real-time status tracking, doctor responses, and clinical updates.</p>
        </div>

        <div className="space-y-4">
          {notifications.length > 0 ? (
            notifications.map(not => (
              <div 
                key={not.id} 
                className={`p-5 rounded-2xl glass-card flex items-start gap-4 transition-all border ${not.isRead ? "border-white/5 opacity-70" : "border-primary/20 bg-primary/5 shadow-md shadow-primary/5 animate-pulse"}`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${not.isRead ? "bg-white/5 text-on-surface-variant" : "bg-primary/20 text-primary"} shrink-0`}>
                  <MessageSquare className="w-4.5 h-4.5" />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className={`text-xs font-bold ${not.isRead ? "text-on-surface-variant" : "text-on-surface"}`}>{not.title}</h4>
                    <span className="text-[10px] text-on-surface-variant/70 font-semibold shrink-0">
                      {new Date(not.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{not.message}</p>
                </div>

                {!not.isRead && (
                  <button
                    onClick={() => onMarkAsRead(not.id)}
                    className="w-7 h-7 rounded-full bg-tertiary/15 hover:bg-tertiary text-tertiary hover:text-on-tertiary flex items-center justify-center transition-all cursor-pointer shrink-0"
                    title="Mark as read"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-20 glass-card rounded-3xl border border-dashed border-white/10">
              <Inbox className="w-10 h-10 text-on-surface-variant/40 mx-auto mb-3" />
              <p className="text-sm text-on-surface-variant">Your clinical inbox alerts are empty.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
