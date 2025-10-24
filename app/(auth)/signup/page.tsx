"use client";

import { type ChangeEvent, type FormEvent, useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import type { SelectChangeEvent } from "@mui/material/Select";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthLayout from "@/components/layout/AuthLayout";
import api from "@/lib/apiClient";
import { AuthResponse } from "@/types/auth";
import { useAuth } from "@/hooks/useAuth";

interface SignupFormState {
  name: string;
  email: string;
  password: string;
  role: "patient" | "doctor";
  specialization?: string;
}

type ApiError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

const isApiError = (error: unknown): error is ApiError => {
  return typeof error === "object" && error !== null && "response" in error;
};

export default function SignupPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState<SignupFormState>({
    name: "",
    email: "",
    password: "",
    role: "patient",
    specialization: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change =
    <K extends keyof SignupFormState>(field: K) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | SelectChangeEvent<string>) => {
      const value = event.target.value as SignupFormState[K];
      setForm((prev) => ({ ...prev, [field]: value }));
    };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload: Record<string, string> = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      };
      if (form.role === "doctor" && form.specialization) {
        payload.specialization = form.specialization;
      }
      const { data } = await api.post<AuthResponse>("/auth/signup", payload);
      login(data);
      router.push("/dashboard");
    } catch (err) {
      if (isApiError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Unable to signup");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Box component="form" display="flex" flexDirection="column" gap={2} onSubmit={submit}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField
          label="Full Name"
          value={form.name}
          onChange={change("name")}
          required
          fullWidth
        />
        <TextField label="Email" value={form.email} onChange={change("email")} required fullWidth />
        <TextField
          label="Password"
          type="password"
          value={form.password}
          onChange={change("password")}
          required
          fullWidth
        />
        <FormControl fullWidth>
          <InputLabel>Role</InputLabel>
          <Select label="Role" value={form.role} onChange={change("role")}>
            <MenuItem value="patient">Patient</MenuItem>
            <MenuItem value="doctor">Doctor</MenuItem>
          </Select>
        </FormControl>
        {form.role === "doctor" && (
          <TextField
            label="Specialization"
            value={form.specialization}
            onChange={change("specialization")}
            fullWidth
          />
        )}
        <Button type="submit" variant="contained" size="large" disabled={loading}>
          Create Account
        </Button>
        <Button component={Link} href="/login" variant="text">
          Already have an account? Log in
        </Button>
      </Box>
    </AuthLayout>
  );
}
