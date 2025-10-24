"use client";

import { useEffect, useMemo, useState } from "react";
import { Box, Card, CardContent, Chip, Grid, Typography, Button } from "@mui/material";
import dayjs from "dayjs";
import api from "@/lib/apiClient";
import DataTable from "@/components/dashboard/DataTable";
import { Appointment } from "@/types/appointment";
import PrescriptionForm from "@/components/dashboard/PrescriptionForm";

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  const load = async () => {
    const { data } = await api.get<Appointment[]>("/appointments/doctor");
    setAppointments(data);
  };

  useEffect(() => {
    load();
  }, []);

  const today = useMemo(
    () =>
      appointments.filter((appt) => dayjs(`${appt.date} ${appt.startTime}`).isSame(dayjs(), "day")),
    [appointments],
  );

  const updateStatus = async (id: string, status: string) => {
    await api.patch(`/appointments/${id}`, { status });
    load();
  };

  return (
    <Box display="flex" flexDirection="column" gap={4}>
      <Box>
        <Typography variant="h4" fontWeight={700} mb={1}>
          Doctor Schedule
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Review visits, manage appointments, and issue prescriptions.
        </Typography>
      </Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Typography variant="h6" fontWeight={600} mb={2}>
            Today&apos;s Appointments
          </Typography>
          <DataTable
            rows={today}
            columns={[
              { label: "Time", key: "startTime", render: (row) => `${row.startTime}` },
              { label: "Patient", key: "patient", render: (row) => row.patientId?.name },
              {
                label: "History",
                key: "history",
                render: (row) => row.patientId?.medicalHistory?.slice(0, 50) ?? "-",
              },
              {
                label: "Status",
                key: "status",
                render: (row) => <Chip label={row.status} color="primary" variant="outlined" />,
              },
              {
                label: "Actions",
                key: "actions",
                render: (row) => (
                  <Box display="flex" gap={1}>
                    <Button size="small" onClick={() => setSelectedAppointment(row)}>
                      Details
                    </Button>
                    <Button size="small" onClick={() => updateStatus(row._id, "confirmed")}>
                      Confirm
                    </Button>
                    <Button size="small" onClick={() => updateStatus(row._id, "cancelled")}>
                      Cancel
                    </Button>
                  </Box>
                ),
              },
            ]}
            emptyMessage="No appointments scheduled for today"
          />
        </Grid>
        <Grid item xs={12} md={5}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>
                Visit Details
              </Typography>
              {selectedAppointment ? (
                <Box display="flex" flexDirection="column" gap={2}>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Patient
                    </Typography>
                    <Typography variant="h6">{selectedAppointment.patientId?.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedAppointment.patientId?.medicalHistory ?? "No medical history"}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Appointment
                    </Typography>
                    <Typography variant="body2">
                      {dayjs(selectedAppointment.date).format("MMM D, YYYY")} •{" "}
                      {selectedAppointment.startTime} -{` ${selectedAppointment.endTime}`}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Reason: {selectedAppointment.reason ?? "N/A"}
                    </Typography>
                  </Box>
                  <PrescriptionForm appointmentId={selectedAppointment._id} onSuccess={load} />
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Select an appointment to review patient details and issue a prescription.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
