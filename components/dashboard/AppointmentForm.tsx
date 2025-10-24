"use client";

import { type FormEvent, useState } from "react";
import { Box, Button, Grid, MenuItem, TextField, Alert } from "@mui/material";
import dayjs from "dayjs";
import api from "@/lib/apiClient";
import { BaseUser } from "@/types/user";

interface AppointmentFormProps {
  doctors: BaseUser[];
  onSuccess: () => void;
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

export default function AppointmentForm({ doctors, onSuccess }: AppointmentFormProps) {
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("09:30");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post("/appointments", { doctorId, date, startTime, endTime, reason });
      onSuccess();
    } catch (err) {
      if (isApiError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Failed to book appointment");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={submit} display="flex" flexDirection="column" gap={2}>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField
        select
        label="Doctor"
        value={doctorId}
        onChange={(e) => setDoctorId(e.target.value)}
        required
      >
        {doctors.map((doctor) => (
          <MenuItem key={doctor.id} value={doctor.id}>
            {doctor.name} {doctor.specialization && `• ${doctor.specialization}`}
          </MenuItem>
        ))}
      </TextField>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField
            type="date"
            label="Date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            type="time"
            label="Start"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            InputLabelProps={{ shrink: true }}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            type="time"
            label="End"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            InputLabelProps={{ shrink: true }}
            required
            fullWidth
          />
        </Grid>
      </Grid>
      <TextField
        label="Reason for visit"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        multiline
        minRows={3}
      />
      <Button type="submit" variant="contained" size="large" disabled={loading}>
        Book Appointment
      </Button>
    </Box>
  );
}
