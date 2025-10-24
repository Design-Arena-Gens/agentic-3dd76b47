import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import User from "@/server/models/User";
import { signAccessToken } from "@/server/utils/jwt";
import { validationResult } from "express-validator";

export async function signup(req: Request, res: Response) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    name,
    email,
    password,
    role,
    phone,
    dob,
    gender,
    address,
    medicalHistory,
    specialization,
  } = req.body;

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      role,
      passwordHash,
      phone,
      dob: dob ? new Date(dob) : undefined,
      gender,
      address,
      medicalHistory,
      specialization,
    });

    const token = signAccessToken(user);

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create account" });
  }
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = signAccessToken(user);

    return res.json({
      token,
      user: {
        id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to login" });
  }
}
