export type UserRole = 'patient' | 'doctor' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export interface Patient {
  id: string;
  userId: string;
  gender: string;
  dateOfBirth: string;
  phone: string;
  bloodType: string;
  allergies: string;
}

export interface Doctor {
  id: string;
  userId: string;
  specialty: string;
  location: string;
  experience: number; // in years
  bio: string;
  rate: number; // consultation fee
  rating: number;
  isApproved: boolean;
  availability: string[]; // e.g. ["Monday", "Tuesday", "Wednesday"]
  name?: string;
  email?: string;
  avatar?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientGender?: string;
  patientAge?: number;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled';
  notes?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface MedicalDocument {
  id: string;
  patientId: string;
  name: string;
  url: string;
  size: string; // e.g., "1.2 MB"
  uploadedAt: string;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  diagnosis: string;
  medicines: string; // e.g. "Amoxicillin 500mg - 3 times a day"
  notes?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  appointmentId: string;
  amount: number;
  status: 'pending' | 'completed' | 'refunded';
  method: string;
  createdAt: string;
}

export interface Admin {
  id: string;
  userId: string;
  department: string;
}

// Frontend-specific Auth State
export interface AuthState {
  token: string | null;
  user: User | null;
  patientDetails?: Patient | null;
  doctorDetails?: Doctor | null;
}
