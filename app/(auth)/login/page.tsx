"use client";

import { type FormEvent, useState } from "react";
import { Alert, Box, Button, Link as MuiLink, TextField } from "@mui/material";
import Link from "next/link";
import AuthLayout from "@/components/layout/AuthLayout";
import api from "@/lib/apiClient";
import { AuthResponse } from "@/types/auth";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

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

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("doctor1@example.com");
  const [password, setPassword] = useState("Password123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.post<AuthResponse>("/auth/login", { email, password });
      login(data);
      router.push("/dashboard");
    } catch (err) {
      if (isApiError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Unable to login");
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
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          fullWidth
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          fullWidth
        />
        <Button type="submit" variant="contained" size="large" disabled={loading}>
          Sign In
        </Button>
        <MuiLink component={Link} href="/signup" textAlign="center">
          Need an account? Sign up
        </MuiLink>
      </Box>
    </AuthLayout>
  );
}
