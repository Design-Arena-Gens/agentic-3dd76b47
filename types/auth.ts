import { BaseUser } from "@/types/user";

export interface AuthResponse {
  token: string;
  user: BaseUser;
}
