import { Request, Response } from "express";
import PDFDocument from "pdfkit";
import { AuthenticatedRequest } from "@/server/middleware/auth";
import Prescription, { IMedication } from "@/server/models/Prescription";
import Appointment from "@/server/models/Appointment";

export async function createPrescription(req: AuthenticatedRequest, res: Response) {
  try {
    const { appointmentId, medications, notes } = req.body;

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.doctorId.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const prescription = await Prescription.create({
      appointmentId,
      doctorId: appointment.doctorId,
      patientId: appointment.patientId,
      medications,
      notes,
    });

    return res.status(201).json(prescription);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create prescription" });
  }
}

export async function getPrescriptionsForPatient(req: AuthenticatedRequest, res: Response) {
  try {
    const prescriptions = await Prescription.find({ patientId: req.user?.id })
      .populate("doctorId", "name specialization")
      .populate("appointmentId", "date startTime endTime");
    return res.json(prescriptions);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load prescriptions" });
  }
}

export async function getPrescriptionsForDoctor(req: AuthenticatedRequest, res: Response) {
  try {
    const prescriptions = await Prescription.find({ doctorId: req.user?.id })
      .populate("patientId", "name email")
      .populate("appointmentId", "date startTime endTime");
    return res.json(prescriptions);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load prescriptions" });
  }
}

export async function getPrescriptionByAppointment(req: AuthenticatedRequest, res: Response) {
  try {
    const { appointmentId } = req.params;
    const prescription = await Prescription.findOne({ appointmentId })
      .populate("doctorId", "name specialization")
      .populate("patientId", "name email");

    if (
      prescription &&
      req.user?.role !== "admin" &&
      prescription.patientId?._id?.toString() !== req.user?.id &&
      prescription.doctorId?._id?.toString() !== req.user?.id
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return res.json(prescription);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load prescription" });
  }
}

export async function downloadPrescription(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const prescription = await Prescription.findById(id)
      .populate("doctorId", "name specialization email phone")
      .populate("patientId", "name email phone dob gender")
      .populate("appointmentId", "date startTime endTime");

    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    if (
      req.user?.role !== "admin" &&
      prescription.patientId?._id?.toString() !== req.user?.id &&
      prescription.doctorId?._id?.toString() !== req.user?.id
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=prescription-${id}.pdf`);
    doc.pipe(res);

    doc
      .fontSize(22)
      .fillColor("#1b2a4b")
      .text("AegisCare Prescription", { align: "center" })
      .moveDown();

    doc.fontSize(12).fillColor("#000000");
    doc.text(`Doctor: ${prescription.doctorId?.name}`);
    doc.text(`Specialization: ${prescription.doctorId?.specialization ?? "N/A"}`);
    doc.text(`Patient: ${prescription.patientId?.name}`);
    doc.text(`Issued: ${prescription.issuedAt.toDateString()}`);
    doc.moveDown();

    doc.fontSize(16).text("Medications");
    doc.moveDown(0.5);

    prescription.medications.forEach((med: IMedication, index: number) => {
      doc
        .fontSize(12)
        .text(`${index + 1}. ${med.name}`)
        .text(`   Dose: ${med.dose}`)
        .text(`   Frequency: ${med.frequency}`)
        .text(`   Duration: ${med.duration}`);
      if (med.instructions) {
        doc.text(`   Instructions: ${med.instructions}`);
      }
      doc.moveDown(0.5);
    });

    if (prescription.notes) {
      doc.moveDown();
      doc.fontSize(14).text("Notes");
      doc.fontSize(12).text(prescription.notes);
    }

    doc.end();
  } catch (error) {
    return res.status(500).json({ message: "Failed to download prescription" });
  }
}
