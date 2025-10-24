"use client";

import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { Alert, Box, Button, Grid, TextField } from "@mui/material";
import api from "@/lib/apiClient";
import { BaseUser } from "@/types/user";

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

export default function ProfileForm() {
  const [profile, setProfile] = useState<BaseUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get<BaseUser>("/users/me");
      setProfile(data);
    };
    load();
  }, []);

  const handleChange = (field: keyof BaseUser) => (event: ChangeEvent<HTMLInputElement>) => {
    if (!profile) return;
    setProfile({ ...profile, [field]: event.target.value });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(false);
    try {
      await api.put("/users/me", profile);
      setSuccess(true);
    } catch (err) {
      if (isApiError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Failed to update profile");
      }
    }
  };

  if (!profile) {
    return null;
  }

  return (
    <Box component="form" onSubmit={submit} display="flex" flexDirection="column" gap={3}>
      {error && <Alert severity="error">{error}</Alert>}
      {success && <Alert severity="success">Profile updated successfully</Alert>}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <TextField
            label="Full Name"
            value={profile.name}
            onChange={handleChange("name")}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField label="Email" value={profile.email} disabled fullWidth />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label="Phone"
            value={profile.phone ?? ""}
            onChange={handleChange("phone")}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label="Gender"
            value={profile.gender ?? ""}
            onChange={handleChange("gender")}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label="Date of Birth"
            type="date"
            value={profile.dob ?? ""}
            onChange={handleChange("dob")}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Address"
            value={profile.address ?? ""}
            onChange={handleChange("address")}
            fullWidth
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Medical History"
            value={profile.medicalHistory ?? ""}
            onChange={handleChange("medicalHistory")}
            multiline
            minRows={3}
            fullWidth
          />
        </Grid>
      </Grid>
      <Button type="submit" variant="contained" size="large">
        Save Changes
      </Button>
    </Box>
  );
}
