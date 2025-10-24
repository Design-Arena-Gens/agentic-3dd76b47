"use client";

import { useEffect, useState } from "react";
import { Box, Typography, Chip } from "@mui/material";
import dayjs from "dayjs";
import api from "@/lib/apiClient";
import DataTable from "@/components/dashboard/DataTable";
import { Appointment } from "@/types/appointment";

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get<Appointment[]>("/appointments/patient");
      setAppointments(data);
    };
    load();
  }, []);

  return (
    <Box display="flex" flexDirection="column" gap={3}>
      <Typography variant="h5" fontWeight={700}>
        Appointments
      </Typography>
      <DataTable
        rows={appointments}
        columns={[
          { label: "Date", key: "date", render: (row) => dayjs(row.date).format("MMM D, YYYY") },
          { label: "Time", key: "startTime", render: (row) => `${row.startTime} - ${row.endTime}` },
          { label: "Doctor", key: "doctor", render: (row) => row.doctorId?.name },
          { label: "Reason", key: "reason" },
          {
            label: "Status",
            key: "status",
            render: (row) => <Chip label={row.status} color="primary" />,
          },
        ]}
        emptyMessage="No appointments booked yet"
      />
    </Box>
  );
}
