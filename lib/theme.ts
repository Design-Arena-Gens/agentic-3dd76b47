import { createTheme } from "@mui/material/styles";
import { blue, lightBlue } from "@mui/material/colors";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: blue[700],
    },
    secondary: {
      main: lightBlue[500],
    },
    background: {
      default: "#f5f8fc",
      paper: "#ffffff",
    },
    text: {
      primary: "#1b2a4b",
      secondary: "#516b91",
    },
  },
  typography: {
    fontFamily: "'Roboto', 'Helvetica', 'Arial', sans-serif",
    h1: {
      fontWeight: 600,
    },
    h2: {
      fontWeight: 600,
    },
    h3: {
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: "none",
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0px 6px 18px rgba(27, 42, 75, 0.08)",
        },
      },
    },
  },
});

export default theme;
