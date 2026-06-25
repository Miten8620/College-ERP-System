import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// AUTO-STAMP: This interceptor adds the token to EVERY request automatically
API.interceptors.request.use(
  (config) => {
    // Check what key you used during login (usually 'token')
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// AUTO-LOGOUT: If the server sends a 401, this will kick the user to login
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.error("Session expired or unauthorized. Logging out...");
      localStorage.clear();
      window.location.replace("/");
    }
    return Promise.reject(error);
  },
);

export default API;
