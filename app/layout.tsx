import type { Metadata } from "next";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
import "@/app/globals.css";
import MuiThemeProvider from "@/components/layout/MuiThemeProvider";

export const metadata: Metadata = {
  title: "AegisCare EHR",
  description: "Integrated EHR platform for patients, doctors, and admins",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider>
          <MuiThemeProvider>{children}</MuiThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
