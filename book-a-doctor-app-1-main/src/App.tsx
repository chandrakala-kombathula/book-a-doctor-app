import React, { useState, useEffect } from "react";
import { 
  AuthState, User, Patient, Doctor, Appointment, 
  MedicalDocument, Prescription, Notification 
} from "./types";

// Import custom page views
import LandingPage from "./components/LandingPage";
import AuthPage from "./components/AuthPage";
import PatientDashboard from "./components/PatientDashboard";
import DoctorDashboard from "./components/DoctorDashboard";
import AdminDashboard from "./components/AdminDashboard";
import DoctorListing from "./components/DoctorListing";
import DoctorProfile from "./components/DoctorProfile";
import BookingFlow from "./components/BookingFlow";
import NotificationsPage from "./components/NotificationsPage";

export default function App() {
  const [authState, setAuthState] = useState<AuthState>({
    token: localStorage.getItem("token"),
    user: null,
    patientDetails: null,
    doctorDetails: null
  });

  const [currentPage, setCurrentPage] = useState<string>("landing");
  const [navParams, setNavParams] = useState<any>({});

  // Global Clinical lists
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [documents, setDocuments] = useState<MedicalDocument[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Page Routing mechanism
  const handleNavigate = (page: string, params: any = {}) => {
    setCurrentPage(page);
    setNavParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Re-hydrate user profiles and pull registries on boot
  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const res = await fetch("/api/doctors");
        const data = await res.json();
        setDoctors(data);
      } catch (err) {
        console.error("Failed to fetch doctor registries", err);
      }
    };

    fetchPublicData();
  }, []);

  // Fetch private authenticated registries
  const fetchPrivateData = async (token: string) => {
    try {
      // Appointments
      const appRes = await fetch("/api/appointments", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (appRes.ok) {
        const appData = await appRes.json();
        setAppointments(appData);
      }

      // Notifications
      const notRes = await fetch("/api/notifications", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (notRes.ok) {
        const notData = await notRes.json();
        setNotifications(notData);
      }

      // Documents
      const docRes = await fetch("/api/documents", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (docRes.ok) {
        const docData = await docRes.json();
        setDocuments(docData);
      }

      // Prescriptions
      const presRes = await fetch("/api/prescriptions", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (presRes.ok) {
        const presData = await presRes.json();
        setPrescriptions(presData);
      }
    } catch (err) {
      console.error("Failed to parse private clinical data streams", err);
    }
  };

  // Silent profile verification on boot
  useEffect(() => {
    const token = authState.token;
    if (!token) return;

    const verifyProfile = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setAuthState({
            token,
            user: data.user,
            patientDetails: data.patientDetails,
            doctorDetails: data.doctorDetails
          });
          // Nav to their dashboard automatically
          if (data.user.role === "patient") setCurrentPage("patient-dashboard");
          else if (data.user.role === "doctor") setCurrentPage("doctor-dashboard");
          else if (data.user.role === "admin") setCurrentPage("admin-dashboard");

          fetchPrivateData(token);
        } else {
          // Token expired, clear
          handleLogout();
        }
      } catch (err) {
        console.error("Profile verification error", err);
        handleLogout();
      }
    };

    verifyProfile();
  }, [authState.token]);

  // Auth Actions
  const handleAuthSuccess = (token: string, user: User, patientDetails?: Patient, doctorDetails?: Doctor) => {
    localStorage.setItem("token", token);
    setAuthState({ token, user, patientDetails, doctorDetails });
    fetchPrivateData(token);

    // Dynamic redirect based on role
    if (user.role === "patient") {
      setCurrentPage("patient-dashboard");
    } else if (user.role === "doctor") {
      setCurrentPage("doctor-dashboard");
    } else if (user.role === "admin") {
      setCurrentPage("admin-dashboard");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setAuthState({ token: null, user: null, patientDetails: null, doctorDetails: null });
    setAppointments([]);
    setDocuments([]);
    setPrescriptions([]);
    setNotifications([]);
    setCurrentPage("landing");
  };

  // Medical Document Upload Handler
  const handleUploadDocument = async (name: string, base64: string, size: string) => {
    const token = authState.token;
    if (!token) return;

    try {
      const res = await fetch("/api/documents/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ name, base64, size })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      
      // Append to local state
      setDocuments(prev => [data, ...prev]);
      
      // Refresh notifications
      fetchPrivateData(token);
    } catch (err: any) {
      throw err;
    }
  };

  // Book Appointment Handler
  const handleBookAppointment = async (doctorId: string, date: string, time: string, notes: string) => {
    const token = authState.token;
    if (!token) throw new Error("Please register or log in as a patient to request medical consultation.");

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ doctorId, date, time, notes })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking request failed");

      // Append
      setAppointments(prev => [data, ...prev]);
      fetchPrivateData(token);
      return data;
    } catch (err: any) {
      throw err;
    }
  };

  // Update Appointment Status (Accept/Reject/Cancel)
  const handleUpdateAppointmentStatus = async (id: string, status: string) => {
    const token = authState.token;
    if (!token) return;

    try {
      const res = await fetch(`/api/appointments/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status");

      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: data.status } : a));
      fetchPrivateData(token);
    } catch (err: any) {
      console.error(err);
    }
  };

  // Doctor issues prescription
  const handleIssuePrescription = async (appointmentId: string, diagnosis: string, medicines: string, notes?: string) => {
    const token = authState.token;
    if (!token) return;

    try {
      const res = await fetch("/api/prescriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ appointmentId, diagnosis, medicines, notes })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Prescription processing failed");

      setPrescriptions(prev => [data, ...prev]);
      fetchPrivateData(token);
    } catch (err: any) {
      throw err;
    }
  };

  // Mark notification as read
  const handleMarkAsRead = async (id: string) => {
    const token = authState.token;
    if (!token) return;

    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Render Page router switch
  const renderPage = () => {
    switch (currentPage) {
      case "landing":
        return (
          <LandingPage 
            doctors={doctors} 
            onNavigate={handleNavigate} 
            currentUser={authState.user}
            onLogout={handleLogout}
          />
        );
      case "auth":
        return (
          <AuthPage 
            onAuthSuccess={handleAuthSuccess}
            onNavigate={handleNavigate}
          />
        );
      case "patient-dashboard":
        return (
          <PatientDashboard 
            currentUser={authState.user}
            patientDetails={authState.patientDetails}
            appointments={appointments}
            documents={documents}
            prescriptions={prescriptions}
            notifications={notifications}
            onUploadDocument={handleUploadDocument}
            onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        );
      case "doctor-dashboard":
        return (
          <DoctorDashboard 
            currentUser={authState.user}
            doctorDetails={authState.doctorDetails}
            appointments={appointments}
            prescriptions={prescriptions}
            onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
            onIssuePrescription={handleIssuePrescription}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        );
      case "admin-dashboard":
        return (
          <AdminDashboard 
            currentUser={authState.user}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        );
      case "doctor-listing":
        return (
          <DoctorListing 
            doctors={doctors}
            initialSpecialty={navParams.specialty}
            initialSearch={navParams.search}
            onNavigate={handleNavigate}
            currentUser={authState.user}
            onLogout={handleLogout}
          />
        );
      case "doctor-profile":
        return (
          <DoctorProfile 
            doctorId={navParams.doctorId}
            onNavigate={handleNavigate}
            currentUser={authState.user}
          />
        );
      case "booking-flow":
        return (
          <BookingFlow 
            doctorId={navParams.doctorId}
            onNavigate={handleNavigate}
            currentUser={authState.user}
            onBookAppointment={handleBookAppointment}
          />
        );
      case "notifications":
        return (
          <NotificationsPage 
            notifications={notifications}
            onMarkAsRead={handleMarkAsRead}
            onNavigate={handleNavigate}
            currentUser={authState.user}
          />
        );
      default:
        return (
          <LandingPage 
            doctors={doctors} 
            onNavigate={handleNavigate} 
            currentUser={authState.user}
            onLogout={handleLogout}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      {renderPage()}
    </div>
  );
}
