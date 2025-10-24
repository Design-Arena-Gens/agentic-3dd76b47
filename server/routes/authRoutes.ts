import { Router } from "express";
import { body } from "express-validator";
import { login, signup } from "@/server/controllers/authController";

const router = Router();

const signupValidation = [
  body("name").notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 chars"),
  body("role").isIn(["patient", "doctor"]).withMessage("Role must be patient or doctor for signup"),
];

router.post("/signup", signupValidation, signup);
router.post("/login", login);

export default router;
