import { Request, Response } from "express";
import User from "@/server/models/User";
import { AuthenticatedRequest } from "@/server/middleware/auth";
import { validationResult } from "express-validator";

export async function getProfile(req: AuthenticatedRequest, res: Response) {
  try {
    const user = await User.findById(req.user?.id).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const serialized = user.toObject();
    return res.json({ id: user._id, ...serialized });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch profile" });
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const payload = { ...req.body };
    if (payload.dob) {
      payload.dob = new Date(payload.dob);
    }

    const updated = await User.findByIdAndUpdate(req.user?.id, payload, { new: true }).select(
      "-passwordHash",
    );
    return res.json({ id: updated?._id, ...updated?.toObject() });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update profile" });
  }
}

export async function listDoctors(req: Request, res: Response) {
  try {
    const doctors = await User.find({ role: "doctor" })
      .select("name specialization email phone availabilitySlots")
      .lean();

    return res.json(
      doctors.map((doc: any) => ({
        id: doc._id,
        ...doc,
      })),
    );
  } catch (error) {
    return res.status(500).json({ message: "Failed to load doctors" });
  }
}

export async function listUsers(req: Request, res: Response) {
  const { role } = req.query;
  const filter = role ? { role } : {};

  try {
    const users = await User.find(filter).select("-passwordHash").lean();
    return res.json(
      users.map((user: any) => ({
        id: user._id,
        ...user,
      })),
    );
  } catch (error) {
    return res.status(500).json({ message: "Failed to list users" });
  }
}

export async function updateAvailability(req: Request, res: Response) {
  const { doctorId } = req.params;
  const { availabilitySlots } = req.body;

  try {
    const doctor = await User.findByIdAndUpdate(doctorId, { availabilitySlots }, { new: true })
      .select("-passwordHash");

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const serialized = doctor.toObject();
    return res.json({ id: doctor._id, ...serialized });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update availability" });
  }
}
