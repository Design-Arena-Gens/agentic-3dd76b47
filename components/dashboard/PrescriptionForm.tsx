"use client";

import { type FormEvent, useState } from "react";
import { Box, Button, Grid, IconButton, TextField, Typography, Alert } from "@mui/material";
import { Plus, Trash } from "lucide-react";
import api from "@/lib/apiClient";
import { Medication } from "@/types/prescription";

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

interface PrescriptionFormProps {
  appointmentId: string;
  onSuccess: () => void;
}

const emptyMedication: Medication = {
  name: "",
  dose: "",
  frequency: "",
  duration: "",
  instructions: "",
};

export default function PrescriptionForm({ appointmentId, onSuccess }: PrescriptionFormProps) {
  const [medications, setMedications] = useState<Medication[]>([{ ...emptyMedication }]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const addMedication = () => {
    setMedications((prev) => [...prev, { ...emptyMedication }]);
  };

  const removeMedication = (index: number) => {
    setMedications((prev) => prev.filter((_, i) => i !== index));
  };

  const updateMedication = (index: number, field: keyof Medication, value: string) => {
    setMedications((prev) => {
      const clone = [...prev];
      clone[index] = { ...clone[index], [field]: value };
      return clone;
    });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api.post("/prescriptions", { appointmentId, medications, notes });
      onSuccess();
    } catch (err) {
      if (isApiError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Failed to issue prescription");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={submit} display="flex" flexDirection="column" gap={3}>
      {error && <Alert severity="error">{error}</Alert>}
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h6">Medications</Typography>
        <IconButton color="primary" onClick={addMedication}>
          <Plus size={18} />
        </IconButton>
      </Box>
      {medications.map((medication, index) => (
        <Box key={index} p={2} borderRadius={2} border="1px solid #e0e7ff" bgcolor="#f8fbff">
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                label="Name"
                value={medication.name}
                onChange={(e) => updateMedication(index, "name", e.target.value)}
                required
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField
                label="Dose"
                value={medication.dose}
                onChange={(e) => updateMedication(index, "dose", e.target.value)}
                required
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField
                label="Frequency"
                value={medication.frequency}
                onChange={(e) => updateMedication(index, "frequency", e.target.value)}
                required
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField
                label="Duration"
                value={medication.duration}
                onChange={(e) => updateMedication(index, "duration", e.target.value)}
                required
                fullWidth
              />
            </Grid>
            <Grid item xs={11} md={2}>
              <TextField
                label="Instructions"
                value={medication.instructions ?? ""}
                onChange={(e) => updateMedication(index, "instructions", e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid item xs={1} display="flex" justifyContent="center">
              {medications.length > 1 && (
                <IconButton color="error" onClick={() => removeMedication(index)}>
                  <Trash size={18} />
                </IconButton>
              )}
            </Grid>
          </Grid>
        </Box>
      ))}
      <TextField
        label="Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        multiline
        minRows={3}
      />
      <Button variant="contained" type="submit" disabled={loading}>
        Issue Prescription
      </Button>
    </Box>
  );
}
