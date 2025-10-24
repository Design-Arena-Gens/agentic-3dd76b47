"use client";

import { Box, Card, CardContent, Typography } from "@mui/material";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box
      minHeight="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      sx={{
        background: "linear-gradient(135deg, #e3f2fd 0%, #f5f8fc 100%)",
        padding: 4,
      }}
    >
      <Card sx={{ maxWidth: 420, width: "100%", borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h4" textAlign="center" fontWeight={700} color="primary" mb={1}>
            AegisCare EHR
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" mb={3}>
            Secure access for patients, doctors, and administrators
          </Typography>
          {children}
        </CardContent>
      </Card>
    </Box>
  );
}
