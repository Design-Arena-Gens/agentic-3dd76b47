import mongoose, { Document, Schema } from "mongoose";

export type UserRole = "patient" | "doctor" | "admin";

export interface IUser extends Document {
  role: UserRole;
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  dob?: Date;
  gender?: string;
  address?: string;
  medicalHistory?: string;
  specialization?: string;
  availabilitySlots?: Array<{
    day: string;
    startTime: string;
    endTime: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const AvailabilitySchema = new Schema(
  {
    day: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },
  { _id: false },
);

const UserSchema = new Schema<IUser>(
  {
    role: { type: String, enum: ["patient", "doctor", "admin"], required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    phone: { type: String },
    dob: { type: Date },
    gender: { type: String },
    address: { type: String },
    medicalHistory: { type: String },
    specialization: { type: String },
    availabilitySlots: { type: [AvailabilitySchema], default: [] },
  },
  { timestamps: true },
);

export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
