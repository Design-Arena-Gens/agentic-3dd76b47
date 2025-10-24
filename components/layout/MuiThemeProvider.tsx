"use client";

import { CssBaseline, ThemeProvider } from "@mui/material";
import theme from "@/lib/theme";
import { AuthProvider } from "@/hooks/useAuth";

export default function MuiThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>{children}</AuthProvider>
    </ThemeProvider>
  );
}
