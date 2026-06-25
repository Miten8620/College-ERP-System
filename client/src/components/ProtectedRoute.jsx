import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children, allowedRole }) => {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("role")?.toLowerCase();
  const location = useLocation(); // Helps us see where the user is trying to go

  // 1. Check if user is logged in
  if (!token) {
    console.warn(
      `[GUARD] No token found. Redirecting from ${location.pathname} to Login.`,
    );
    return <Navigate to="/" replace />;
  }

  // 2. Check if the role matches
  if (allowedRole && userRole !== allowedRole.toLowerCase()) {
    console.error(
      `[GUARD] Role Mismatch! User is '${userRole}', but '${allowedRole}' is required for ${location.pathname}.`,
    );
    return <Navigate to="/" replace />;
  }

  // 3. If everything is fine, let them through
  console.log(`[GUARD] Access Granted for ${userRole} at ${location.pathname}`);
  return children;
};

export default ProtectedRoute;
