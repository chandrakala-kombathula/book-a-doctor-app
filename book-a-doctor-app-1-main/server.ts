import dotenv from "dotenv";
dotenv.config();

import dns from "dns";
dns.setDefaultResultOrder("ipv4first");

import { connectMongo, getDB } from "./mongo";
import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "database.json");

let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

// Middleware to parse body
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Helper to hash passwords securely using PBKDF2
function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, "sha256").toString("hex");
}

// Simple secure JWT implementation using native Node.js crypto
const JWT_SECRET = process.env.JWT_SECRET || "aurahealth_clinical_serenity_secret_key";
function signToken(payload: any): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 24 * 60 * 60 * 1000 })).toString("base64url");
  const signature = crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${body}`).digest("base64url");
  return `${header}.${body}.${signature}`;
}

function verifyToken(token: string): any {
  try {
    const [header, body, signature] = token.split(".");
    const expectedSignature = crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${body}`).digest("base64url");
    if (signature !== expectedSignature) return null;
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

// Initialize Database structure
interface DBStructure {
  users: any[];
  patients: any[];
  doctors: any[];
  appointments: any[];
  notifications: any[];
  medicalDocuments: any[];
  prescriptions: any[];
  reviews: any[];
  payments: any[];
  admins: any[];
}

const defaultDB: DBStructure = {
  users: [],
  patients: [],
  doctors: [],
  appointments: [],
  notifications: [],
  medicalDocuments: [],
  prescriptions: [],
  reviews: [],
  payments: [],
  admins: []
};

function readDB(): DBStructure {
  try {
    if (!fs.existsSync(DB_FILE)) {
      writeDB(defaultDB);
      seedDB();
      return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    }
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (e) {
    return defaultDB;
  }
}

async function saveToMongo(data: DBStructure) {
  try {
    const db = getDB();

    for (const key of Object.keys(data)) {
      const collectionData = (data as any)[key];

      if (Array.isArray(collectionData)) {
        await db.collection(key).deleteMany({});

        if (collectionData.length > 0) {
          await db.collection(key).insertMany(collectionData);
        }
      }
    }

    console.log("✅ Data saved to MongoDB");
  } catch (error) {
    console.log("MongoDB save skipped:", (error as Error).message);
  }
}

function writeDB(data: DBStructure) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");

  saveToMongo(data);
}

// Seed the DB with high-fidelity, high-contrast, premium realistic records
function seedDB() {
  const db = JSON.parse(fs.readFileSync(DB_FILE, "utf8")) as DBStructure;
  if (db.users.length > 0) return;

  const salt = "aurasalt123";
  
  // Create Admins
  const adminId = "u_admin_1";
  db.users.push({
    id: adminId,
    email: "admin@aurahealth.com",
    name: "Alex Rivers (Admin)",
    role: "admin",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200&h=200",
    passwordHash: hashPassword("admin123", salt),
    salt,
    createdAt: new Date().toISOString()
  });
  db.admins.push({
    id: "a_1",
    userId: adminId,
    department: "Executive Serenity Operations"
  });

  // Create Doctors
  const doctors = [
    {
      userId: "u_doc_1",
      docId: "d_1",
      email: "dr.vance@aurahealth.com",
      name: "Dr. Julian Vance",
      specialty: "Cardiology",
      location: "San Francisco, CA",
      experience: 15,
      rate: 150,
      rating: 4.9,
      isApproved: true,
      bio: "Board-certified cardiologist with 15+ years of clinical excellence in cardiovascular therapy and preventative diagnostics.",
      avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200&h=200",
      availability: ["Monday", "Wednesday", "Friday"]
    },
    {
      userId: "u_doc_2",
      docId: "d_2",
      email: "dr.sterling@aurahealth.com",
      name: "Dr. Elena Sterling",
      specialty: "Neurology",
      location: "New York, NY",
      experience: 12,
      rate: 180,
      rating: 5.0,
      isApproved: true,
      bio: "Highly specialized neurologist focusing on clinical research of neurodegenerative pathways and advanced brain mapping.",
      avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200&h=200",
      availability: ["Tuesday", "Thursday"]
    },
    {
      userId: "u_doc_3",
      docId: "d_3",
      email: "dr.chen@aurahealth.com",
      name: "Dr. Marcus Chen",
      specialty: "Pediatrics",
      location: "Chicago, IL",
      experience: 8,
      rate: 120,
      rating: 4.8,
      isApproved: true,
      bio: "Dedicated, compassionate pediatrician specializing in pediatric care, early childhood growth, and adolescent wellness.",
      avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=200&h=200",
      availability: ["Monday", "Tuesday", "Wednesday", "Thursday"]
    },
    {
      userId: "u_doc_4",
      docId: "d_4",
      email: "dr.rossi@aurahealth.com",
      name: "Dr. Sofia Rossi",
      specialty: "Dermatology",
      location: "Miami, FL",
      experience: 10,
      rate: 130,
      rating: 4.9,
      isApproved: false, // For admin approval demo
      bio: "Expert dermatologist focused on cosmetic, surgical, and therapeutic dermatological solutions for ultimate skin longevity.",
      avatar: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=200&h=200",
      availability: ["Wednesday", "Friday"]
    }
  ];

  for (const doc of doctors) {
    db.users.push({
      id: doc.userId,
      email: doc.email,
      name: doc.name,
      role: "doctor",
      avatar: doc.avatar,
      passwordHash: hashPassword("doctor123", salt),
      salt,
      createdAt: new Date().toISOString()
    });
    db.doctors.push({
      id: doc.docId,
      userId: doc.userId,
      specialty: doc.specialty,
      location: doc.location,
      experience: doc.experience,
      bio: doc.bio,
      rate: doc.rate,
      rating: doc.rating,
      isApproved: doc.isApproved,
      availability: doc.availability
    });
  }

  // Create Patients
  const patients = [
    {
      userId: "u_pat_1",
      patId: "p_1",
      email: "patient@aurahealth.com",
      name: "Alex Rivers",
      gender: "Non-binary",
      dateOfBirth: "1994-06-15",
      phone: "+1 (555) 019-2834",
      bloodType: "A+",
      allergies: "Penicillin, Pollen",
      avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200&h=200"
    },
    {
      userId: "u_pat_2",
      patId: "p_2",
      email: "sarah.j@aurahealth.com",
      name: "Sarah Jenkins",
      gender: "Female",
      dateOfBirth: "1989-11-23",
      phone: "+1 (555) 043-9812",
      bloodType: "O-",
      allergies: "None",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200"
    }
  ];

  for (const pat of patients) {
    db.users.push({
      id: pat.userId,
      email: pat.email,
      name: pat.name,
      role: "patient",
      avatar: pat.avatar,
      passwordHash: hashPassword("patient123", salt),
      salt,
      createdAt: new Date().toISOString()
    });
    db.patients.push({
      id: pat.patId,
      userId: pat.userId,
      gender: pat.gender,
      dateOfBirth: pat.dateOfBirth,
      phone: pat.phone,
      bloodType: pat.bloodType,
      allergies: pat.allergies
    });
  }

  // Create Seed Appointments
  db.appointments.push(
    {
      id: "app_1",
      patientId: "p_2",
      patientName: "Sarah Jenkins",
      patientGender: "Female",
      patientAge: 36,
      doctorId: "d_1",
      doctorName: "Dr. Julian Vance",
      doctorSpecialty: "Cardiology",
      doctorAvatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200&h=200",
      date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Tomorrow
      time: "09:30",
      status: "confirmed",
      notes: "Annual cardiac assessment, recurring slight tachycardia after running.",
      createdAt: new Date().toISOString()
    },
    {
      id: "app_2",
      patientId: "p_1",
      patientName: "Alex Rivers",
      patientGender: "Non-binary",
      patientAge: 32,
      doctorId: "d_2",
      doctorName: "Dr. Elena Sterling",
      doctorSpecialty: "Neurology",
      doctorAvatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200&h=200",
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      time: "14:00",
      status: "pending",
      notes: "Chronic tension headache review, request MRI scan review.",
      createdAt: new Date().toISOString()
    }
  );

  // Add Initial Notifications
  db.notifications.push(
    {
      id: "not_1",
      userId: "u_doc_1",
      title: "New Appointment Booked",
      message: "Sarah Jenkins booked an appointment for Cardiology on Oct 24 at 09:30 AM.",
      isRead: false,
      createdAt: new Date().toISOString()
    },
    {
      id: "not_2",
      userId: "u_pat_2",
      title: "Appointment Confirmed",
      message: "Dr. Julian Vance has confirmed your appointment for Oct 24 at 09:30 AM.",
      isRead: false,
      createdAt: new Date().toISOString()
    }
  );

  // Seed Prescription for historic purposes
  db.prescriptions.push({
    id: "pres_1",
    appointmentId: "app_1",
    patientId: "p_2",
    doctorId: "d_1",
    doctorName: "Dr. Julian Vance",
    diagnosis: "Mild Post-Exercise Sinus Tachycardia",
    medicines: "Coenzyme Q10 - 100mg Daily, Magnesium Glycinate - 200mg nightly.",
    notes: "Limit caffeine consumption to 1 cup daily. Maintain a consistent hydration cycle.",
    createdAt: new Date().toISOString()
  });

  // Seed Review
  db.reviews.push({
    id: "rev_1",
    patientId: "p_2",
    patientName: "Sarah Jenkins",
    doctorId: "d_1",
    rating: 5,
    comment: "Excellent care and absolute mastery of diagnostics. The serenity in Dr. Vance's approach is incredible.",
    createdAt: new Date().toISOString()
  });

  // Seed Payments
  db.payments.push({
    id: "pay_1",
    appointmentId: "app_1",
    amount: 150,
    status: "completed",
    method: "Credit Card (•••• 4242)",
    createdAt: new Date().toISOString()
  });

  writeDB(db);
}

// Authentication Middleware
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Access token missing" });

  const decoded = verifyToken(token);
  if (!decoded) return res.status(403).json({ error: "Access token invalid or expired" });

  req.userId = decoded.userId;
  req.role = decoded.role;
  next();
}

// REST API Endpoints

// AI Symptom Analyzer Chatbot
app.post("/api/ai/symptom-analyze", async (req, res) => {
  const { symptoms } = req.body;
  if (!symptoms) {
    return res.status(400).json({ error: "Symptoms are required" });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `You are AuraAI, an expert clinical symptom assistant.
Analyze these symptoms provided by the user: "${symptoms}".
You MUST respond with a valid JSON object matching the following structure. Do not output markdown, code blocks, or any text other than the JSON object itself.
Structure:
{
  "disclaimer": "Standard clinical warning emphasizing you are an AI assistant and they should consult a medical professional.",
  "suspectedSpecialties": ["Cardiology", "Neurology", "Pediatrics", "Dermatology", "General Practice"],
  "explanation": "A gentle, scannable summary in 2-3 sentences explaining what could be causing the symptoms based on clinical science.",
  "precautions": ["Precaution 1", "Precaution 2", "Precaution 3"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text?.trim() || "{}";
    res.json(JSON.parse(text));
  } catch (err: any) {
    console.error("AuraAI Symptom Analyze failed", err);
    res.status(500).json({ error: err.message || "AuraAI failed to analyze symptoms" });
  }
});

// AI Digital Prescription Draft Helper (for Doctors)
app.post("/api/ai/draft-prescription", authenticateToken, async (req: any, res) => {
  if (req.role !== "doctor") {
    return res.status(403).json({ error: "Only doctors can use the prescription draft helper" });
  }

  const { notes, specialty } = req.body;
  if (!notes) {
    return res.status(400).json({ error: "Patient clinical notes/symptoms are required" });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `You are AuraAI, an advanced medical assistant for a clinical specialist in ${specialty || "General Medicine"}.
Based on these patient symptoms or clinical session notes: "${notes}", generate a draft diagnostic finding, a standard non-binding treatment of suggested medications with dosage (e.g. Coenzyme Q10 - 100mg Daily), and patient notes/precautions.
You MUST respond with a valid JSON object matching the following structure. Do not output markdown, code blocks, or any text other than the JSON object itself.
Structure:
{
  "diagnosis": "A concise professional diagnostic summary",
  "suggestedMedicines": "Medicine 1 - dosage, Medicine 2 - dosage",
  "notes": "Actionable lifestyle or dietary instructions for the patient"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text?.trim() || "{}";
    res.json(JSON.parse(text));
  } catch (err: any) {
    console.error("AuraAI Prescription helper failed", err);
    res.status(500).json({ error: err.message || "AuraAI failed to draft prescription" });
  }
});

// AI Wellness Plan Generator (for Patients)
app.post("/api/ai/wellness-plan", authenticateToken, async (req: any, res) => {
  const { history } = req.body;
  if (!history) {
    return res.status(400).json({ error: "Patient medical history is required" });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `You are AuraAI, a premium healthcare coach.
Based on the patient's vitals, medical history, and clinical state: "${history}", generate a tailored healthy lifestyle, dietary, and fitness recovery plan.
You MUST respond with a valid JSON object matching the following structure. Do not output markdown, code blocks, or any text other than the JSON object itself.
Structure:
{
  "wellnessInsights": "A positive, encouraging clinical-grade overview of their current status and general goals",
  "dietaryFocus": ["Diet tip 1", "Diet tip 2", "Diet tip 3"],
  "weeklyMilestones": ["Week 1 Milestone", "Week 2 Milestone", "Week 3 Milestone"],
  "recoveryAdvice": "Specific therapeutic advice on rest, hydration, and activity pacing"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text?.trim() || "{}";
    res.json(JSON.parse(text));
  } catch (err: any) {
    console.error("AuraAI Wellness Plan failed", err);
    res.status(500).json({ error: err.message || "AuraAI failed to generate wellness plan" });
  }
});

// AI Admin Operations Audit
app.post("/api/ai/admin-audit", authenticateToken, async (req: any, res) => {
  if (req.role !== "admin") {
    return res.status(403).json({ error: "Admin privilege required" });
  }

  const { analytics, reviews } = req.body;

  try {
    const ai = getGeminiClient();
    const prompt = `You are AuraAI, an elite clinic operational analyst.
Analyze these metrics and patient reviews for AuraHealth Clinical Serenity Operations:
Analytics: ${JSON.stringify(analytics)}
Patient Feedback Reviews: ${JSON.stringify(reviews)}

Generate an operational report with executive sentiment analysis and recommendations to improve clinic efficiency and patient ratings.
You MUST respond with a valid JSON object matching the following structure. Do not output markdown, code blocks, or any text other than the JSON object itself.
Structure:
{
  "sentimentAnalysis": "Summary of overall patient satisfaction trends and rating analysis (e.g. positive highlights, constructive areas)",
  "operationalAdvice": "Strategic operational advice regarding specialty demand, revenue growth, or registration approvals",
  "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text?.trim() || "{}";
    res.json(JSON.parse(text));
  } catch (err: any) {
    console.error("AuraAI Admin Audit failed", err);
    res.status(500).json({ error: err.message || "AuraAI failed to generate admin operational audit" });
  }
});

// Register
app.post("/api/auth/register", (req, res) => {
  const { email, password, name, role, gender, dateOfBirth, phone, bloodType, allergies, specialty, location, experience, bio, rate, availability } = req.body;
  if (!email || !password || !name || !role) {
    return res.status(400).json({ error: "All required fields must be provided" });
  }

  const db = readDB();
  const existingUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(409).json({ error: "User already exists with this email" });
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const userId = `u_${Date.now()}`;
  const passwordHash = hashPassword(password, salt);

  const newUser = {
    id: userId,
    email: email.toLowerCase(),
    name,
    role,
    avatar: role === "doctor" 
      ? "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200&h=200"
      : "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200&h=200",
    passwordHash,
    salt,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);

  if (role === "patient") {
    const patientId = `p_${Date.now()}`;
    const newPatient = {
      id: patientId,
      userId,
      gender: gender || "Not Specified",
      dateOfBirth: dateOfBirth || "",
      phone: phone || "",
      bloodType: bloodType || "Unknown",
      allergies: allergies || "None"
    };
    db.patients.push(newPatient);
  } else if (role === "doctor") {
    const doctorId = `d_${Date.now()}`;
    const newDoctor = {
      id: doctorId,
      userId,
      specialty: specialty || "General Practice",
      location: location || "",
      experience: Number(experience) || 0,
      bio: bio || "Professional medical practitioner devoted to patient care and clinical excellence.",
      rate: Number(rate) || 100,
      rating: 5.0,
      isApproved: false, // Doctors need admin approval first
      availability: availability || ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
    };
    db.doctors.push(newDoctor);

    // Notify Admins about the new registration requiring approval
    db.users.filter(u => u.role === "admin").forEach(admin => {
      db.notifications.push({
        id: `not_${Date.now()}_${admin.id}`,
        userId: admin.id,
        title: "Doctor Approval Required",
        message: `${name} has registered as a ${specialty} and requires registration approval.`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    });
  }

  writeDB(db);

  const token = signToken({ userId: newUser.id, role: newUser.role });
  res.status(201).json({
    token,
    user: { id: newUser.id, email: newUser.email, name: newUser.name, role: newUser.role, avatar: newUser.avatar }
  });
});

// Login
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const db = readDB();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const calculatedHash = hashPassword(password, user.salt);
  if (calculatedHash !== user.passwordHash) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = signToken({ userId: user.id, role: user.role });

  let patientDetails = null;
  let doctorDetails = null;

  if (user.role === "patient") {
    patientDetails = db.patients.find(p => p.userId === user.id) || null;
  } else if (user.role === "doctor") {
    doctorDetails = db.doctors.find(d => d.userId === user.id) || null;
  }

  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role, avatar: user.avatar },
    patientDetails,
    doctorDetails
  });
});

// Get currently logged-in user profile
app.get("/api/auth/me", authenticateToken, (req: any, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.userId);
  if (!user) return res.status(404).json({ error: "User not found" });

  let patientDetails = null;
  let doctorDetails = null;

  if (user.role === "patient") {
    patientDetails = db.patients.find(p => p.userId === user.id) || null;
  } else if (user.role === "doctor") {
    doctorDetails = db.doctors.find(d => d.userId === user.id) || null;
  }

  res.json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role, avatar: user.avatar },
    patientDetails,
    doctorDetails
  });
});

// Forgot / Reset Password
app.post("/api/auth/reset-password", (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword) {
    return res.status(400).json({ error: "Email and new password are required" });
  }

  const db = readDB();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: "User with this email not found" });
  }

  user.passwordHash = hashPassword(newPassword, user.salt);
  writeDB(db);

  res.json({ message: "Password reset successful" });
});

// Get Doctors
app.get("/api/doctors", (req, res) => {
  const { specialty, location, search, approvedOnly } = req.query;
  const db = readDB();

  let result = db.doctors.map(d => {
    const user = db.users.find(u => u.id === d.userId);
    return {
      ...d,
      name: user ? user.name : "Unknown Specialist",
      email: user ? user.email : "",
      avatar: user ? user.avatar : ""
    };
  });

  if (approvedOnly === "true") {
    result = result.filter(d => d.isApproved);
  }

  if (specialty) {
    result = result.filter(d => d.specialty.toLowerCase().includes((specialty as string).toLowerCase()));
  }

  if (location) {
    result = result.filter(d => d.location.toLowerCase().includes((location as string).toLowerCase()));
  }

  if (search) {
    const searchStr = (search as string).toLowerCase();
    result = result.filter(d => 
      d.name.toLowerCase().includes(searchStr) || 
      d.specialty.toLowerCase().includes(searchStr) || 
      d.bio.toLowerCase().includes(searchStr)
    );
  }

  res.json(result);
});

// Get Doctor Reviews
app.get("/api/doctors/:id/reviews", (req, res) => {
  const db = readDB();
  const reviews = db.reviews.filter(r => r.doctorId === req.params.id);
  res.json(reviews);
});

// Leave Review for Doctor
app.post("/api/reviews", authenticateToken, (req: any, res) => {
  const { doctorId, rating, comment } = req.body;
  if (!doctorId || !rating || !comment) {
    return res.status(400).json({ error: "Doctor, rating, and comment are required" });
  }

  const db = readDB();
  const patient = db.patients.find(p => p.userId === req.userId);
  if (!patient) return res.status(403).json({ error: "Only patients can leave reviews" });

  const patientUser = db.users.find(u => u.id === req.userId);

  const newReview = {
    id: `rev_${Date.now()}`,
    patientId: patient.id,
    patientName: patientUser ? patientUser.name : "Anonymous Patient",
    doctorId,
    rating: Number(rating),
    comment,
    createdAt: new Date().toISOString()
  };

  db.reviews.push(newReview);

  // Recalculate Doctor's aggregate rating
  const docReviews = db.reviews.filter(r => r.doctorId === doctorId);
  const totalRating = docReviews.reduce((sum, r) => sum + r.rating, 0);
  const avgRating = Number((totalRating / docReviews.length).toFixed(1));

  const doctor = db.doctors.find(d => d.id === doctorId);
  if (doctor) {
    doctor.rating = avgRating;
  }

  writeDB(db);
  res.status(201).json(newReview);
});

// Book Appointment
app.post("/api/appointments", authenticateToken, (req: any, res) => {
  const { doctorId, date, time, notes } = req.body;
  if (!doctorId || !date || !time) {
    return res.status(400).json({ error: "Doctor, date, and time are required" });
  }

  const db = readDB();
  const patient = db.patients.find(p => p.userId === req.userId);
  if (!patient) return res.status(403).json({ error: "Only patients can book appointments" });

  const doctor = db.doctors.find(d => d.id === doctorId);
  if (!doctor) return res.status(404).json({ error: "Doctor not found" });

  const patientUser = db.users.find(u => u.id === req.userId);
  const doctorUser = db.users.find(u => u.id === doctor.userId);

  const dobYear = patient.dateOfBirth ? new Date(patient.dateOfBirth).getFullYear() : 1995;
  const currentYear = new Date().getFullYear();
  const age = currentYear - dobYear;

  const appointmentId = `app_${Date.now()}`;
  const newAppointment = {
    id: appointmentId,
    patientId: patient.id,
    patientName: patientUser ? patientUser.name : "Patient",
    patientGender: patient.gender,
    patientAge: age,
    doctorId,
    doctorName: doctorUser ? doctorUser.name : "Doctor",
    doctorSpecialty: doctor.specialty,
    doctorAvatar: doctorUser ? doctorUser.avatar : "",
    date,
    time,
    status: "pending",
    notes,
    createdAt: new Date().toISOString()
  };

  db.appointments.push(newAppointment);

  // Auto create pending Payment record
  db.payments.push({
    id: `pay_${Date.now()}`,
    appointmentId,
    amount: doctor.rate,
    status: "pending",
    method: "Credit Card (•••• 4242)",
    createdAt: new Date().toISOString()
  });

  // Trigger notification to doctor
  db.notifications.push({
    id: `not_${Date.now()}`,
    userId: doctor.userId,
    title: "New Appointment Request",
    message: `${patientUser ? patientUser.name : "A patient"} has booked a session for ${date} at ${time}.`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.status(201).json(newAppointment);
});

// Get Appointments (Role-based filtering)
app.get("/api/appointments", authenticateToken, (req: any, res) => {
  const db = readDB();
  let result = [];

  if (req.role === "patient") {
    const patient = db.patients.find(p => p.userId === req.userId);
    result = db.appointments.filter(a => a.patientId === (patient ? patient.id : ""));
  } else if (req.role === "doctor") {
    const doctor = db.doctors.find(d => d.userId === req.userId);
    result = db.appointments.filter(a => a.doctorId === (doctor ? doctor.id : ""));
  } else if (req.role === "admin") {
    result = db.appointments;
  }

  res.json(result);
});

// Update Appointment Status (Accept/Reject/Cancel)
app.put("/api/appointments/:id/status", authenticateToken, (req: any, res) => {
  const { status } = req.body; // 'confirmed' | 'rejected' | 'cancelled'
  if (!status) return res.status(400).json({ error: "Status is required" });

  const db = readDB();
  const appointment = db.appointments.find(a => a.id === req.params.id);
  if (!appointment) return res.status(404).json({ error: "Appointment not found" });

  appointment.status = status;

  // Find users to send notifications
  const patient = db.patients.find(p => p.id === appointment.patientId);
  const doctor = db.doctors.find(d => d.id === appointment.doctorId);

  if (status === "confirmed") {
    // Complete payment
    const payment = db.payments.find(p => p.appointmentId === appointment.id);
    if (payment) payment.status = "completed";

    // Notify Patient
    if (patient) {
      db.notifications.push({
        id: `not_${Date.now()}`,
        userId: patient.userId,
        title: "Appointment Confirmed!",
        message: `${appointment.doctorName} has accepted your booking for ${appointment.date} at ${appointment.time}.`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }
  } else if (status === "rejected") {
    // Refund payment if any
    const payment = db.payments.find(p => p.appointmentId === appointment.id);
    if (payment) payment.status = "refunded";

    // Notify Patient
    if (patient) {
      db.notifications.push({
        id: `not_${Date.now()}`,
        userId: patient.userId,
        title: "Appointment Declined",
        message: `${appointment.doctorName} was unavailable and declined your booking for ${appointment.date} at ${appointment.time}.`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }
  } else if (status === "cancelled") {
    // Notify Doctor
    if (doctor) {
      db.notifications.push({
        id: `not_${Date.now()}`,
        userId: doctor.userId,
        title: "Appointment Cancelled",
        message: `The appointment with ${appointment.patientName} for ${appointment.date} at ${appointment.time} has been cancelled.`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }
  }

  writeDB(db);
  res.json(appointment);
});

// Notifications
app.get("/api/notifications", authenticateToken, (req: any, res) => {
  const db = readDB();
  const userNotifications = db.notifications.filter(n => n.userId === req.userId);
  res.json(userNotifications);
});

app.put("/api/notifications/:id/read", authenticateToken, (req: any, res) => {
  const db = readDB();
  const notification = db.notifications.find(n => n.id === req.params.id && n.userId === req.userId);
  if (notification) {
    notification.isRead = true;
    writeDB(db);
  }
  res.json({ success: true });
});

// Medical Documents Secure Upload (base64 simulation)
app.post("/api/documents/upload", authenticateToken, (req: any, res) => {
  const { name, base64, size } = req.body;
  if (!name || !base64) return res.status(400).json({ error: "Document name and data are required" });

  const db = readDB();
  const patient = db.patients.find(p => p.userId === req.userId);
  if (!patient) return res.status(403).json({ error: "Only patients can upload medical documents" });

  const documentId = `doc_${Date.now()}`;
  const newDoc = {
    id: documentId,
    patientId: patient.id,
    name,
    url: base64, // Real storage is base64 for self-containment in this workspace
    size: size || "1.2 MB",
    uploadedAt: new Date().toISOString()
  };

  db.medicalDocuments.push(newDoc);
  writeDB(db);

  res.status(201).json(newDoc);
});

// Get Medical Documents
app.get("/api/documents", authenticateToken, (req: any, res) => {
  const db = readDB();
  let result = [];

  if (req.role === "patient") {
    const patient = db.patients.find(p => p.userId === req.userId);
    result = db.medicalDocuments.filter(d => d.patientId === (patient ? patient.id : ""));
  } else if (req.role === "doctor") {
    // Doctors can view their patients' shared documents if requested, for simplicity allow viewing all to support visual dashboard patient summaries
    result = db.medicalDocuments;
  }

  res.json(result);
});

// Prescriptions: Doctor issues a prescription
app.post("/api/prescriptions", authenticateToken, (req: any, res) => {
  const { appointmentId, diagnosis, medicines, notes } = req.body;
  if (!appointmentId || !diagnosis || !medicines) {
    return res.status(400).json({ error: "Appointment, diagnosis, and medicines are required" });
  }

  const db = readDB();
  const doctor = db.doctors.find(d => d.userId === req.userId);
  if (!doctor) return res.status(403).json({ error: "Only doctors can issue prescriptions" });

  const appointment = db.appointments.find(a => a.id === appointmentId);
  if (!appointment) return res.status(404).json({ error: "Appointment not found" });

  const doctorUser = db.users.find(u => u.id === req.userId);

  const prescriptionId = `pres_${Date.now()}`;
  const newPrescription = {
    id: prescriptionId,
    appointmentId,
    patientId: appointment.patientId,
    doctorId: doctor.id,
    doctorName: doctorUser ? doctorUser.name : "Doctor",
    diagnosis,
    medicines,
    notes,
    createdAt: new Date().toISOString()
  };

  db.prescriptions.push(newPrescription);

  // Notify Patient
  const patient = db.patients.find(p => p.id === appointment.patientId);
  if (patient) {
    db.notifications.push({
      id: `not_${Date.now()}`,
      userId: patient.userId,
      title: "New Prescription Received",
      message: `${newPrescription.doctorName} uploaded a digital prescription for your cardiac therapy.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  writeDB(db);
  res.status(201).json(newPrescription);
});

// Get Prescriptions
app.get("/api/prescriptions", authenticateToken, (req: any, res) => {
  const db = readDB();
  let result = [];

  if (req.role === "patient") {
    const patient = db.patients.find(p => p.userId === req.userId);
    result = db.prescriptions.filter(p => p.patientId === (patient ? patient.id : ""));
  } else if (req.role === "doctor") {
    const doctor = db.doctors.find(d => d.userId === req.userId);
    result = db.prescriptions.filter(p => p.doctorId === (doctor ? doctor.id : ""));
  }

  res.json(result);
});

// Admin Manage Users
app.get("/api/admin/users", authenticateToken, (req: any, res) => {
  if (req.role !== "admin") return res.status(403).json({ error: "Admin resource only" });

  const db = readDB();
  const usersWithDetails = db.users.map(u => {
    let details = null;
    if (u.role === "patient") {
      details = db.patients.find(p => p.userId === u.id);
    } else if (u.role === "doctor") {
      details = db.doctors.find(d => d.userId === u.id);
    }
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      avatar: u.avatar,
      createdAt: u.createdAt,
      details
    };
  });

  res.json(usersWithDetails);
});

// Admin Approve Doctor Registration
app.put("/api/admin/doctors/:id/approve", authenticateToken, (req: any, res) => {
  if (req.role !== "admin") return res.status(403).json({ error: "Admin resource only" });

  const db = readDB();
  const doctor = db.doctors.find(d => d.id === req.params.id);
  if (!doctor) return res.status(404).json({ error: "Doctor record not found" });

  doctor.isApproved = true;

  // Notify the Doctor
  db.notifications.push({
    id: `not_${Date.now()}`,
    userId: doctor.userId,
    title: "Registration Approved!",
    message: "Congratulations! Your professional doctor registration with AuraHealth is approved. You can now accept client appointments.",
    isRead: false,
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.json({ success: true, doctor });
});

// Admin Dashboard Analytics
app.get("/api/admin/analytics", authenticateToken, (req: any, res) => {
  if (req.role !== "admin") return res.status(403).json({ error: "Admin resource only" });

  const db = readDB();

  const totalPatients = db.patients.length;
  const totalDoctors = db.doctors.length;
  const approvedDoctors = db.doctors.filter(d => d.isApproved).length;
  const pendingDoctors = totalDoctors - approvedDoctors;

  const appointments = db.appointments;
  const totalAppointments = appointments.length;
  const completedAppointments = appointments.filter(a => a.status === "confirmed").length; // confirmed serves as accepted/completed standard
  const pendingAppointments = appointments.filter(a => a.status === "pending").length;

  // Revenue
  const completedPayments = db.payments.filter(p => p.status === "completed");
  const totalRevenue = completedPayments.reduce((sum, p) => sum + p.amount, 0);

  // Specialties breakdown
  const specialtiesCount: Record<string, number> = {};
  db.doctors.forEach(d => {
    specialtiesCount[d.specialty] = (specialtiesCount[d.specialty] || 0) + 1;
  });

  res.json({
    totalPatients,
    totalDoctors,
    approvedDoctors,
    pendingDoctors,
    totalAppointments,
    completedAppointments,
    pendingAppointments,
    totalRevenue,
    specialtiesCount
  });
});

// Vite & Static file serving Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Pre-seed and boot
  readDB();
  await connectMongo();
  
  app.listen(PORT, "0.0.0.0", () => {
  console.log(`[AuraHealth API] Server active on port ${PORT}`);
});

}

startServer();
