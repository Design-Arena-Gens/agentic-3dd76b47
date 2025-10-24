import { Request, Response } from "express";
import Appointment from "@/server/models/Appointment";
import User from "@/server/models/User";
import { AuthenticatedRequest } from "@/server/middleware/auth";
import { validationResult } from "express-validator";
import mongoose from "mongoose";
import { sendEmail } from "@/server/utils/mailer";

export async function createAppointment(req: AuthenticatedRequest, res: Response) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { doctorId, date, startTime, endTime, reason } = req.body;

    const overlap = await Appointment.findOne({
      doctorId,
      date,
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
    });

    if (overlap) {
      return res.status(409).json({ message: "Doctor already booked for this slot" });
    }

    const appointment = await Appointment.create({
      doctorId,
      patientId: req.user?.id,
      date,
      startTime,
      endTime,
      reason,
      status: "pending",
      createdBy: req.user?.id,
    });

    const doctor = await User.findById(doctorId).select("email name");

    await Promise.all([
      sendEmail({
        to: req.user?.email ?? "",
        subject: "Appointment Requested",
        body: `Your appointment request for ${date} ${startTime}-${endTime} was submitted.`,
      }),
      sendEmail({
        to: doctor?.email ?? "",
        subject: "New Appointment Request",
        body: `A patient requested an appointment on ${date} ${startTime}-${endTime}.`,
      }),
    ]);

    return res.status(201).json(appointment);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create appointment" });
  }
}

export async function listPatientAppointments(req: AuthenticatedRequest, res: Response) {
  try {
    const appointments = await Appointment.find({ patientId: req.user?.id })
      .populate("doctorId", "name specialization email")
      .sort({ date: 1, startTime: 1 });
    return res.json(appointments);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load appointments" });
  }
}

export async function listDoctorAppointments(req: AuthenticatedRequest, res: Response) {
  try {
    const { date } = req.query;
    const filter: Record<string, unknown> = { doctorId: req.user?.id };
    if (date) {
      filter.date = date;
    }

    const appointments = await Appointment.find(filter)
      .populate("patientId", "name email phone medicalHistory gender dob")
      .sort({ date: 1, startTime: 1 });
    return res.json(appointments);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load schedule" });
  }
}

export async function updateAppointmentStatus(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { status, notes } = req.body;

  try {
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (req.user?.role === "doctor" && appointment.doctorId.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    appointment.status = status;
    appointment.notes = notes;
    await appointment.save();

    const [patient, doctor] = await Promise.all([
      User.findById(appointment.patientId).select("email"),
      User.findById(appointment.doctorId).select("email"),
    ]);

    await Promise.all([
      sendEmail({
        to: doctor?.email ?? "",
        subject: `Appointment ${status}`,
        body: `Appointment on ${appointment.date} ${appointment.startTime}-${appointment.endTime} updated to ${status}.`,
      }),
      sendEmail({
        to: patient?.email ?? "",
        subject: `Appointment ${status}`,
        body: `Your appointment on ${appointment.date} ${appointment.startTime}-${appointment.endTime} is now ${status}.`,
      }),
    ]);

    return res.json(appointment);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update appointment" });
  }
}

export async function listAppointments(req: Request, res: Response) {
  const { doctorId, patientId, status, date } = req.query;
  const filter: Record<string, unknown> = {};
  if (doctorId) filter.doctorId = new mongoose.Types.ObjectId(String(doctorId));
  if (patientId) filter.patientId = new mongoose.Types.ObjectId(String(patientId));
  if (status) filter.status = status;
  if (date) filter.date = date;

  try {
    const appointments = await Appointment.find(filter)
      .populate("doctorId", "name specialization")
      .populate("patientId", "name email")
      .sort({ date: 1, startTime: 1 });
    return res.json(appointments);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load appointments" });
  }
}

export async function analytics(req: Request, res: Response) {
  try {
    const aggregation = await Appointment.aggregate([
      {
        $group: {
          _id: "$date",
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
          confirmed: { $sum: { $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return res.json(aggregation);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load analytics" });
  }
}

export async function getDoctorDetails(req: Request, res: Response) {
  const { doctorId } = req.params;

  try {
    const doctor = await User.findById(doctorId).select("-passwordHash");
    return res.json(doctor);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load doctor" });
  }
}
