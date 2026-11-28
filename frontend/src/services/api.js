import axios from "axios";
import { DEMO_MODE, demoAdapter } from './demo';

const API = axios.create({
  baseURL: "/api",
  ...(DEMO_MODE ? { adapter: demoAdapter } : {}),
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("eventhive_auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
