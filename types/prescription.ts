import { BaseUser } from "@/types/user";

export interface Medication {
  name: string;
  dose: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface Prescription {
  _id: string;
  appointmentId: {
    _id: string;
    date: string;
    startTime: string;
    endTime: string;
  };
  doctorId: (BaseUser & { _id?: string }) | any;
  patientId: (BaseUser & { _id?: string }) | any;
  medications: Medication[];
  notes?: string;
  issuedAt: string;
}
