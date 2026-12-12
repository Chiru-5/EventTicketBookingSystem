
import axios from "axios";

// Create one reusable Axios instance for backend requests.
const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
