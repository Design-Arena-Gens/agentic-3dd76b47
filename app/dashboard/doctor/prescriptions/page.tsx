"use client";

import { useEffect, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import dayjs from "dayjs";
import api from "@/lib/apiClient";
import DataTable from "@/components/dashboard/DataTable";
import { Prescription } from "@/types/prescription";

export default function DoctorPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get<Prescription[]>("/prescriptions/doctor");
      setPrescriptions(data);
    };
    load();
  }, []);

  return (
    <Box display="flex" flexDirection="column" gap={3}>
      <Typography variant="h5" fontWeight={700}>
        Issued Prescriptions
      </Typography>
      <DataTable
        rows={prescriptions}
        columns={[
          {
            label: "Issued",
            key: "issuedAt",
            render: (row) => dayjs(row.issuedAt).format("MMM D, YYYY"),
          },
          { label: "Patient", key: "patient", render: (row) => row.patientId?.name },
          {
            label: "Medications",
            key: "medications",
            render: (row) => row.medications.map((m) => `${m.name} (${m.dose})`).join(", "),
          },
          {
            label: "Download",
            key: "download",
            render: (row) => (
              <Button
                size="small"
                variant="outlined"
                onClick={() => window.open(`/api/prescriptions/${row._id}/download`)}
              >
                PDF
              </Button>
            ),
          },
        ]}
        emptyMessage="No prescriptions issued yet"
      />
    </Box>
  );
}
