import { Router } from "express";
import { body } from "express-validator";
import {
  createPrescription,
  downloadPrescription,
  getPrescriptionByAppointment,
  getPrescriptionsForDoctor,
  getPrescriptionsForPatient,
} from "@/server/controllers/prescriptionController";
import { authenticate, authorize } from "@/server/middleware/auth";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize(["doctor"]),
  [body("appointmentId").notEmpty(), body("medications").isArray({ min: 1 })],
  createPrescription,
);

router.get("/patient", authenticate, authorize(["patient"]), getPrescriptionsForPatient);
router.get("/doctor", authenticate, authorize(["doctor"]), getPrescriptionsForDoctor);
router.get("/appointment/:appointmentId", authenticate, getPrescriptionByAppointment);
router.get("/:id/download", authenticate, downloadPrescription);

export default router;
