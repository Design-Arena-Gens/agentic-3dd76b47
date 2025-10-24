"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AppBar,
  Avatar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Button,
  Divider,
} from "@mui/material";
import {
  CalendarCheck,
  FileText,
  LayoutDashboard,
  LogOut,
  NotebookPen,
  Users,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const drawerWidth = 260;

const navItems = {
  patient: [
    { label: "Overview", href: "/dashboard/patient", icon: LayoutDashboard },
    { label: "Appointments", href: "/dashboard/patient/appointments", icon: CalendarCheck },
    { label: "Prescriptions", href: "/dashboard/patient/prescriptions", icon: FileText },
  ],
  doctor: [
    { label: "Schedule", href: "/dashboard/doctor", icon: CalendarCheck },
    { label: "Patients", href: "/dashboard/doctor/patients", icon: Users },
    { label: "Prescriptions", href: "/dashboard/doctor/prescriptions", icon: NotebookPen },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Appointments", href: "/dashboard/admin/appointments", icon: CalendarCheck },
  ],
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const { role, name, logout } = useAuth();

  const items = useMemo(() => {
    if (!role) return [];
    return navItems[role];
  }, [role]);

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          backgroundColor: "#ffffff",
          color: "primary.main",
          boxShadow: "0 1px 12px rgba(27, 42, 75, 0.08)",
        }}
      >
        <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
          <Typography variant="h6" component="div" fontWeight={700}>
            AegisCare
          </Typography>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: "primary.main" }}>{name?.[0] ?? "A"}</Avatar>
            <IconButton color="primary" onClick={logout}>
              <LogOut size={20} />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: "border-box",
            background: "linear-gradient(180deg, #1e3a8a 0%, #0f172a 100%)",
            color: "#ffffff",
          },
        }}
      >
        <Toolbar>
          <Typography variant="h5" fontWeight={700} color="inherit">
            AegisCare
          </Typography>
        </Toolbar>
        <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />
        <List>
          {items.map((item) => {
            const Icon = item.icon;
            const selected = pathname === item.href;
            return (
              <ListItem key={item.href} disablePadding>
                <ListItemButton
                  component={Link}
                  href={item.href}
                  sx={{
                    color: selected ? "primary.main" : "rgba(255,255,255,0.9)",
                    bgcolor: selected ? "rgba(255,255,255,0.9)" : "transparent",
                    borderRadius: 2,
                    mx: 1,
                    my: 0.5,
                  }}
                >
                  <ListItemIcon sx={{ color: selected ? "primary.main" : "rgba(255,255,255,0.7)" }}>
                    <Icon size={20} />
                  </ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
        <Box flexGrow={1} />
        <Box px={2} pb={3}>
          <Button
            component={Link}
            href="/dashboard/profile"
            startIcon={<UserRound size={18} />}
            variant="outlined"
            fullWidth
            sx={{
              color: "#ffffff",
              borderColor: "rgba(255,255,255,0.4)",
              "&:hover": { borderColor: "#ffffff" },
            }}
          >
            Profile
          </Button>
        </Box>
      </Drawer>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 4,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
          backgroundColor: "#f5f8fc",
          minHeight: "100vh",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
