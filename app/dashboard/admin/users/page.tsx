"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import api from "@/lib/apiClient";
import DataTable from "@/components/dashboard/DataTable";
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

export default function AdminUsersPage() {
  const [users, setUsers] = useState<BaseUser[]>([]);
  const [search, setSearch] = useState("");
  const [availabilityText, setAvailabilityText] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState<BaseUser | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get<BaseUser[]>("/users");
      setUsers(data);
    };
    load();
  }, []);

  const filtered = users.filter((user) =>
    [user.name, user.email, user.role, user.specialization]
      .filter(Boolean)
      .some((field) => field!.toLowerCase().includes(search.toLowerCase())),
  );

  const openAvailabilityEditor = (doctor: BaseUser) => {
    setSelectedDoctor(doctor);
    setAvailabilityText(
      doctor.availabilitySlots
        ?.map((slot) => `${slot.day} ${slot.startTime}-${slot.endTime}`)
        .join("\n") ?? "",
    );
    setFeedback(null);
  };

  const handleSaveAvailability = async () => {
    if (!selectedDoctor) return;
    setSaving(true);
    setFeedback(null);
    try {
      const availabilitySlots = availabilityText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [day, times] = line.split(" ");
          if (!day || !times || !times.includes("-")) {
            throw new Error("Invalid availability format");
          }
          const [startTime, endTime] = times.split("-");
          return { day, startTime, endTime };
        });

      const { data } = await api.put<BaseUser>(`/users/doctor/${selectedDoctor.id}/availability`, {
        availabilitySlots,
      });

      setUsers((prev) =>
        prev.map((user) => (user.id === selectedDoctor.id ? { ...user, ...data } : user)),
      );
      setSelectedDoctor(null);
    } catch (err) {
      if (isApiError(err) && err.response?.data?.message) {
        setFeedback(err.response.data.message);
      } else if (err instanceof Error) {
        setFeedback(err.message);
      } else {
        setFeedback("Failed to update availability");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box display="flex" flexDirection="column" gap={3}>
      <Typography variant="h5" fontWeight={700}>
        User Management
      </Typography>
      <Grid container>
        <Grid item xs={12} md={6}>
          <TextField
            label="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            fullWidth
          />
        </Grid>
      </Grid>
      <DataTable
        rows={filtered}
        columns={[
          { label: "Name", key: "name" },
          { label: "Email", key: "email" },
          {
            label: "Role",
            key: "role",
            render: (row) => (
              <Chip label={row.role.toUpperCase()} color="primary" variant="outlined" />
            ),
          },
          { label: "Specialization", key: "specialization" },
          { label: "Phone", key: "phone" },
          {
            label: "Actions",
            key: "actions",
            render: (row) =>
              row.role === "doctor" ? (
                <Button size="small" variant="outlined" onClick={() => openAvailabilityEditor(row)}>
                  Edit Availability
                </Button>
              ) : (
                "-"
              ),
          },
        ]}
        emptyMessage="No users found"
      />

      <Dialog
        open={Boolean(selectedDoctor)}
        onClose={() => setSelectedDoctor(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Availability</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Enter one slot per line using the format: <strong>Day HH:MM-HH:MM</strong>
          </Typography>
          {feedback && <Alert severity="error">{feedback}</Alert>}
          <TextField
            label="Availability"
            multiline
            minRows={6}
            value={availabilityText}
            onChange={(e) => setAvailabilityText(e.target.value)}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedDoctor(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveAvailability} disabled={saving}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
