"use client";

import { useEffect, useState } from "react";
import { Box, Card, CardContent, Chip, Grid, Typography } from "@mui/material";
import api from "@/lib/apiClient";
import { Appointment } from "@/types/appointment";

export default function DoctorPatientsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get<Appointment[]>("/appointments/doctor");
      setAppointments(data);
    };
    load();
  }, []);

  const patientsMap = appointments.reduce<Record<string, Appointment[]>>((acc, appt) => {
    const key = appt.patientId?._id ?? appt.patientId?.id ?? appt.patientId?.email ?? "unknown";
    if (!acc[key]) acc[key] = [];
    acc[key].push(appt);
    return acc;
  }, {});

  const patients = Object.values(patientsMap).map((list) => ({
    info: list[0].patientId,
    visits: list,
  }));

  return (
    <Box display="flex" flexDirection="column" gap={3}>
      <Typography variant="h5" fontWeight={700}>
        Patient Panels
      </Typography>
      <Grid container spacing={3}>
        {patients.map((patient) => (
          <Grid item xs={12} md={6} key={patient.info?.email}>
            <Card sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600}>
                  {patient.info?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  {patient.info?.medicalHistory ?? "No medical history on file"}
                </Typography>
                {patient.visits.map((visit) => (
                  <Box
                    key={visit._id}
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={1.5}
                  >
                    <Box>
                      <Typography variant="body2">{visit.date}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {visit.startTime} - {visit.endTime}
                      </Typography>
                    </Box>
                    <Chip label={visit.status} color="primary" variant="outlined" />
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
