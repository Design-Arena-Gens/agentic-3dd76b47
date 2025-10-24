"use client";

import { useEffect, useState } from "react";
import { Box, Grid, Typography, Card, CardContent, Chip, Button } from "@mui/material";
import dayjs from "dayjs";
import api from "@/lib/apiClient";
import StatCard from "@/components/dashboard/StatCard";
import DataTable from "@/components/dashboard/DataTable";
import AppointmentForm from "@/components/dashboard/AppointmentForm";
import { Appointment } from "@/types/appointment";
import { BaseUser } from "@/types/user";
import { Prescription } from "@/types/prescription";

export default function PatientDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [doctors, setDoctors] = useState<BaseUser[]>([]);

  const loadAppointments = async () => {
    const { data } = await api.get<Appointment[]>("/appointments/patient");
    setAppointments(data);
  };

  const loadPrescriptions = async () => {
    const { data } = await api.get<Prescription[]>("/prescriptions/patient");
    setPrescriptions(data);
  };

  useEffect(() => {
    loadAppointments();
    loadPrescriptions();
    const fetchDoctors = async () => {
      const { data } = await api.get<BaseUser[]>("/users/doctors");
      setDoctors(data);
    };
    fetchDoctors();
  }, []);

  const upcoming = appointments.filter((appt) =>
    dayjs(`${appt.date} ${appt.startTime}`).isAfter(dayjs()),
  );

  return (
    <Box display="flex" flexDirection="column" gap={4}>
      <Box>
        <Typography variant="h4" fontWeight={700} mb={1}>
          Patient Overview
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage appointments, view prescriptions, and track your health journey.
        </Typography>
      </Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Upcoming Visits"
            value={upcoming.length}
            description="Scheduled consultations"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Past Visits"
            value={appointments.length - upcoming.length}
            description="Completed appointments"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Prescriptions"
            value={prescriptions.length}
            description="Active treatments"
          />
        </Grid>
      </Grid>
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>
                Book Appointment
              </Typography>
              <AppointmentForm
                doctors={doctors}
                onSuccess={() => {
                  loadAppointments();
                }}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Typography variant="h6" fontWeight={600} mb={2}>
            Upcoming Appointments
          </Typography>
          <DataTable
            rows={upcoming}
            columns={[
              {
                label: "Date",
                key: "date",
                render: (row) => dayjs(row.date).format("MMM D, YYYY"),
              },
              {
                label: "Time",
                key: "startTime",
                render: (row) => `${row.startTime} - ${row.endTime}`,
              },
              { label: "Doctor", key: "doctorId", render: (row) => row.doctorId?.name },
              {
                label: "Status",
                key: "status",
                render: (row) => <Chip label={row.status} color="primary" />,
              },
            ]}
            emptyMessage="No upcoming appointments"
          />
        </Grid>
      </Grid>
      <Box>
        <Typography variant="h6" fontWeight={600} mb={2}>
          Prescription History
        </Typography>
        <DataTable
          rows={prescriptions}
          columns={[
            {
              label: "Issued",
              key: "issuedAt",
              render: (row) => dayjs(row.issuedAt).format("MMM D, YYYY"),
            },
            { label: "Doctor", key: "doctorId", render: (row) => row.doctorId?.name },
            {
              label: "Medications",
              key: "medications",
              render: (row) => row.medications.map((m) => m.name).join(", "),
            },
            {
              label: "Download",
              key: "download",
              render: (row) => (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    window.open(`/api/prescriptions/${row._id}/download`);
                  }}
                >
                  PDF
                </Button>
              ),
            },
          ]}
          emptyMessage="No prescriptions yet"
        />
      </Box>
    </Box>
  );
}
