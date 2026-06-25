import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Pages/Login";
import ForgotPassword from "./Pages/ForgotPassword";
import ResetPassword from "./Pages/ResetPassword";
import ProfileSetup from "./Pages/student/ProfileSetup";
import StudentDashboard from "./Pages/student/StudentDashboard";
import FacultyDashboard from "./Pages/faculty/facultyDashboard";
import AdminDashboard from "./Pages/admin/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import FacultySubmissions from "./Pages/faculty/components/FacultySubmissions";

// Optional: Create a simple 404 component or just use Navigate
const NotFound = () => <Navigate to="/" replace />;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1. PUBLIC ROUTES */}
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* 2. STUDENT PROTECTED ROUTES */}
        <Route
          path="/profile-setup"
          element={
            <ProtectedRoute allowedRole="student">
              <ProfileSetup />
            </ProtectedRoute>
          }
        />
        {/* Redirect for profile completion logic */}
        <Route
          path="/complete-profile"
          element={<Navigate to="/profile-setup" replace />}
        />

        <Route
          path="/student-dashboard/*"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        {/* 3. FACULTY PROTECTED ROUTES */}
        <Route
          path="/faculty-dashboard/*"
          element={
            <ProtectedRoute allowedRole="faculty">
              <FacultyDashboard />
            </ProtectedRoute>
          }
        />

        {/* 4. SPECIFIC FACULTY ACTIONS */}
        <Route
          path="/faculty/submissions/:id"
          element={
            <ProtectedRoute allowedRole="faculty">
              <FacultySubmissions />
            </ProtectedRoute>
          }
        />

        {/* 5. ADMIN PROTECTED ROUTES */}
        <Route
          path="/admin-dashboard/*"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* 6. GLOBAL FALLBACK: If no top-level route matches, go to login */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
