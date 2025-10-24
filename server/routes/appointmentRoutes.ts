import { Router } from "express";
import { body } from "express-validator";
import {
  analytics,
  createAppointment,
  getDoctorDetails,
  listAppointments,
  listDoctorAppointments,
  listPatientAppointments,
  updateAppointmentStatus,
} from "@/server/controllers/appointmentController";
import { authenticate, authorize } from "@/server/middleware/auth";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize(["patient"]),
  [
    body("doctorId").notEmpty(),
    body("date").notEmpty(),
    body("startTime").notEmpty(),
    body("endTime").notEmpty(),
  ],
  createAppointment,
);

router.get("/patient", authenticate, authorize(["patient"]), listPatientAppointments);
router.get("/doctor", authenticate, authorize(["doctor"]), listDoctorAppointments);
router.patch("/:id", authenticate, authorize(["doctor", "admin"]), updateAppointmentStatus);
router.get("/admin", authenticate, authorize(["admin"]), listAppointments);
router.get("/analytics/daily", authenticate, authorize(["admin"]), analytics);
router.get("/doctor/:doctorId", authenticate, getDoctorDetails);

export default router;
