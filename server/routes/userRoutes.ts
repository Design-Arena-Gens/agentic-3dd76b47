import { Router } from "express";
import { body } from "express-validator";
import {
  getProfile,
  listDoctors,
  listUsers,
  updateAvailability,
  updateProfile,
} from "@/server/controllers/userController";
import { authenticate, authorize } from "@/server/middleware/auth";

const router = Router();

router.get("/me", authenticate, getProfile);

router.put(
  "/me",
  authenticate,
  [body("name").optional().isString(), body("phone").optional().isString()],
  updateProfile,
);

router.get("/doctors", authenticate, listDoctors);

router.get("/", authenticate, authorize(["admin"]), listUsers);

router.put(
  "/doctor/:doctorId/availability",
  authenticate,
  authorize(["admin"]),
  updateAvailability,
);

export default router;
