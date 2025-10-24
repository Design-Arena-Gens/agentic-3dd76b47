"use client";

import { Box, Typography } from "@mui/material";
import ProfileForm from "@/components/dashboard/ProfileForm";

export default function ProfilePage() {
  return (
    <Box display="flex" flexDirection="column" gap={3}>
      <Box>
        <Typography variant="h4" fontWeight={700}>
          My Profile
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Keep your personal and medical details current for better care coordination.
        </Typography>
      </Box>
      <ProfileForm />
    </Box>
  );
}
