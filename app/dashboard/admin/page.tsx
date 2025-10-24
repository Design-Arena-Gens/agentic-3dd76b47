"use client";

import { useEffect, useState } from "react";
import { Box, Grid, Typography } from "@mui/material";
import dayjs from "dayjs";
import api from "@/lib/apiClient";
import { Appointment } from "@/types/appointment";
import { BaseUser } from "@/types/user";
import StatCard from "@/components/dashboard/StatCard";
import DataTable from "@/components/dashboard/DataTable";

interface AnalyticsRecord {
  _id: string;
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
}

export default function AdminDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [users, setUsers] = useState<BaseUser[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsRecord[]>([]);

  const load = async () => {
    const [{ data: appointmentData }, { data: userData }, { data: analyticsData }] =
      await Promise.all([
        api.get<Appointment[]>("/appointments/admin"),
        api.get<BaseUser[]>("/users"),
        api.get<AnalyticsRecord[]>("/appointments/analytics/daily"),
      ]);
    setAppointments(appointmentData);
    setUsers(userData);
    setAnalytics(analyticsData);
  };

  useEffect(() => {
    load();
  }, []);

  const today = analytics.find((record) => record._id === dayjs().format("YYYY-MM-DD"));

  return (
    <Box display="flex" flexDirection="column" gap={4}>
      <Box>
        <Typography variant="h4" fontWeight={700} mb={1}>
          Administration Overview
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Monitor system activity, manage users, and review utilization metrics.
        </Typography>
      </Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <StatCard title="Total Users" value={users.length} description="Across all roles" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Today's Appointments"
            value={today?.total ?? 0}
            description="All statuses"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Pending Approvals"
            value={(today?.pending ?? 0) + (today?.confirmed ?? 0)}
          />
        </Grid>
      </Grid>
      <Box>
        <Typography variant="h6" fontWeight={600} mb={2}>
          Upcoming Appointments
        </Typography>
        <DataTable
          rows={appointments}
          columns={[
            { label: "Date", key: "date", render: (row) => dayjs(row.date).format("MMM D, YYYY") },
            { label: "Time", key: "time", render: (row) => `${row.startTime} - ${row.endTime}` },
            { label: "Patient", key: "patient", render: (row) => row.patientId?.name },
            { label: "Doctor", key: "doctor", render: (row) => row.doctorId?.name },
            { label: "Status", key: "status" },
          ]}
          emptyMessage="No scheduled appointments"
        />
      </Box>
    </Box>
  );
}
