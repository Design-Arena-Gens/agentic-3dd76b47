import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "/api",
});

if (typeof window !== "undefined") {
  const stored = window.localStorage.getItem("aegiscare-auth");
  if (stored) {
    const parsed = JSON.parse(stored);
    api.defaults.headers.common.Authorization = `Bearer ${parsed.token}`;
  }
}

export default api;
