import axios from "axios";

const apiUrl = "https://scpd-lt-backend.emergencylink.de/api";

export const apiClient = axios.create({
  baseURL: apiUrl,
  timeout: 8000,
});
