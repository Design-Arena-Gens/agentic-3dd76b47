import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "@/server/models/User";
import Appointment from "@/server/models/Appointment";
import Prescription from "@/server/models/Prescription";

dotenv.config({ path: ".env.local" });

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI not set");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  await Promise.all([User.deleteMany({}), Appointment.deleteMany({}), Prescription.deleteMany({})]);

  const password = await bcrypt.hash("Password123", 10);

  const [admin, doctor1, doctor2, patient1, patient2] = await User.create([
    {
      role: "admin",
      name: "Alice Rivera",
      email: "admin@example.com",
      passwordHash: password,
    },
    {
      role: "doctor",
      name: "Dr. Brian Hughes",
      email: "doctor1@example.com",
      passwordHash: password,
      specialization: "Cardiology",
      availabilitySlots: [
        { day: "Monday", startTime: "09:00", endTime: "12:00" },
        { day: "Wednesday", startTime: "13:00", endTime: "17:00" },
      ],
    },
    {
      role: "doctor",
      name: "Dr. Emily Stone",
      email: "doctor2@example.com",
      passwordHash: password,
      specialization: "Dermatology",
      availabilitySlots: [
        { day: "Tuesday", startTime: "10:00", endTime: "14:00" },
        { day: "Thursday", startTime: "09:00", endTime: "12:00" },
      ],
    },
    {
      role: "patient",
      name: "Michael Chen",
      email: "patient1@example.com",
      passwordHash: password,
      medicalHistory: "Hypertension",
    },
    {
      role: "patient",
      name: "Laura Gomez",
      email: "patient2@example.com",
      passwordHash: password,
      medicalHistory: "Seasonal allergies",
    },
  ]);

  const appointment = await Appointment.create({
    patientId: patient1._id,
    doctorId: doctor1._id,
    date: "2024-06-20",
    startTime: "10:00",
    endTime: "10:30",
    status: "completed",
    reason: "Routine cardiac check",
    createdBy: patient1._id,
  });

  await Prescription.create({
    appointmentId: appointment._id,
    doctorId: doctor1._id,
    patientId: patient1._id,
    medications: [
      { name: "Atorvastatin", dose: "20mg", frequency: "Once daily", duration: "30 days" },
    ],
    notes: "Monitor blood pressure daily",
  });

  console.log("Seed data created", {
    admin: admin.email,
    doctor: doctor1.email,
    patient: patient1.email,
  });

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
