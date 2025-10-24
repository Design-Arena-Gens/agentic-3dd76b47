"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CircularProgress, Box } from "@mui/material";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardRoot() {
  const router = useRouter();
  const { role, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!role) {
        router.push("/login");
      } else {
        router.push(`/dashboard/${role}`);
      }
    }
  }, [role, loading, router]);

  return (
    <Box minHeight="100vh" display="flex" justifyContent="center" alignItems="center">
      <CircularProgress />
    </Box>
  );
}
