import { BaseUser } from "@/types/user";

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Appointment {
  _id: string;
  patientId: (BaseUser & { _id?: string }) | any;
  doctorId: (BaseUser & { _id?: string }) | any;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  reason?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
