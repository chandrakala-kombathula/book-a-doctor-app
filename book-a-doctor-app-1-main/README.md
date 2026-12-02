# 🩺 Book a Doctor

A modern Full-Stack Doctor Appointment Booking System that enables patients to search for doctors, book appointments, receive AI-powered symptom analysis, and allows doctors to manage consultations and issue digital prescriptions.

---

## 🌐 Live Demo

**Live Application:** https://book-a-doctor-app.onrender.com

---

## 📌 Project Overview

Book a Doctor is a healthcare management web application designed to simplify the appointment booking process between patients and doctors. The application includes separate dashboards for Patients, Doctors, and Administrators with secure authentication and AI-powered healthcare assistance.

---

## ✨ Features

### 👤 Patient
- Register and Login
- Search doctors by specialty
- View doctor profiles
- Book appointments
- Manage appointments
- Receive digital prescriptions
- AI Symptom Analyzer

### 👨‍⚕️ Doctor
- Secure login
- View patient appointments
- Manage consultation requests
- Generate AI-assisted prescription drafts
- Issue digital prescriptions
- View patient medical history

### 🛠️ Admin
- Manage patients
- Manage doctors
- View appointments
- Dashboard analytics
- Monitor platform activities

### 🤖 AI Features
- AI Symptom Analysis
- AI Prescription Drafting using Gemini API

---

# 🖥️ Tech Stack

### Frontend
- React
- TypeScript
- Tailwind CSS
- Lucide React
- Vite

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas

### AI Integration
- Google Gemini API

### Version Control
- Git
- GitHub

## Deployment

- Render

---

# 📂 Project Structure

```
book-a-doctor-app/
│
├── src/
│   ├── components/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── server.ts
├── mongo.ts
├── package.json
├── database.json
├── .env.example
├── vite.config.ts
└── README.md
```

---

# 🚀 Installation

## Clone the repository

```bash
git clone https://github.com/Somyasri1/book-a-doctor-app.git
```

Move into the project folder

```bash
cd book-a-doctor-app
```

Install dependencies

```bash
npm install
```

Create a `.env` file and add the following:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
```

Run the application

```bash
npm run dev
```

Open your browser and visit

```
http://localhost:3000
```

---

# 🔒 Security

- Environment variables are stored using `.env`
- `.env` is excluded from Git using `.gitignore`
- Passwords are securely hashed before storage
- MongoDB credentials are never exposed publicly

---

# 🌟 Future Enhancements

- Online Video Consultation
- Payment Gateway Integration
- Medical Reports Upload
- Email Notifications
- SMS Appointment Reminders
- Electronic Health Records (EHR)
- Multi-language Support
- Appointment Calendar Integration

---

# 👩‍💻 Author

**Uppalapati Somya Sri**

B.Tech Computer Science & Engineering

Vishnu Institute of Technology

GitHub: https://github.com/Somyasri1

LinkedIn: https://www.linkedin.com/in/uppalapati-somyasri-3b797831b/

---

# 📄 License

This project is developed for educational and learning purposes.
