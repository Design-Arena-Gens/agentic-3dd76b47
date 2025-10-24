export type UserRole = "patient" | "doctor" | "admin";

export interface BaseUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone?: string;
  dob?: string;
  gender?: string;
  address?: string;
  medicalHistory?: string;
  specialization?: string;
  availabilitySlots?: { day: string; startTime: string; endTime: string }[];
}
