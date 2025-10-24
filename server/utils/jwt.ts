import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { Types } from "mongoose";
import { IUser } from "@/server/models/User";

const secret = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

if (!secret) {
  throw new Error("JWT_SECRET not set");
}

const JWT_SECRET = secret;

export interface AuthTokenPayload {
  sub: string;
  role: string;
  name: string;
  email: string;
}

export function signAccessToken(user: IUser) {
  const userId = user._id instanceof Types.ObjectId ? user._id.toString() : String(user._id);
  const payload: AuthTokenPayload = {
    sub: userId,
    role: user.role,
    name: user.name,
    email: user.email,
  };
  const secretKey: Secret = JWT_SECRET;
  const options: SignOptions = { expiresIn: JWT_EXPIRES_IN as SignOptions["expiresIn"] };
  return jwt.sign(payload, secretKey, options);
}

export function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
}
