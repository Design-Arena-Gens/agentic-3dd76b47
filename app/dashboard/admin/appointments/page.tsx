"use client";

import { useEffect, useState } from "react";
import { Box, Chip, Grid, MenuItem, TextField, Typography } from "@mui/material";
import dayjs from "dayjs";
import api from "@/lib/apiClient";
import DataTable from "@/components/dashboard/DataTable";
import { Appointment } from "@/types/appointment";

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [status, setStatus] = useState<string>("all");

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get<Appointment[]>("/appointments/admin");
      setAppointments(data);
    };
    load();
  }, []);

  const filtered = appointments.filter((appt) =>
    status === "all" ? true : appt.status === status,
  );

  return (
    <Box display="flex" flexDirection="column" gap={3}>
      <Typography variant="h5" fontWeight={700}>
        Appointment Management
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <TextField
            select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            fullWidth
          >
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="confirmed">Confirmed</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="cancelled">Cancelled</MenuItem>
          </TextField>
        </Grid>
      </Grid>
      <DataTable
        rows={filtered}
        columns={[
          { label: "Date", key: "date", render: (row) => dayjs(row.date).format("MMM D, YYYY") },
          { label: "Time", key: "time", render: (row) => `${row.startTime} - ${row.endTime}` },
          { label: "Doctor", key: "doctor", render: (row) => row.doctorId?.name },
          { label: "Patient", key: "patient", render: (row) => row.patientId?.name },
          { label: "Reason", key: "reason" },
          {
            label: "Status",
            key: "status",
            render: (row) => <Chip label={row.status} color="primary" variant="outlined" />,
          },
        ]}
        emptyMessage="No appointments match the selected filters"
      />
    </Box>
  );
}
