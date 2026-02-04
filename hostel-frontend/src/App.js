import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Import all pages
import HomePage from "./HomePage"; 
import RegisterPage from "./registerpage";
import AdminPage from "./adminpage";
import SendEmailPage from "./SendEmailPage";
import AdminLoginPage from "./AdminLoginPage";
import StudentComplaintPage from "./StudentComplaintPage";   // ✅ new
import AdminComplaintPage from "./AdminComplaintPage";       // ✅ new
import VisitorLogPage from "./VisitorLogPage";
import AdminRoomPage from "./AdminRoomPage";



function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ✅ Default page: Admin Login */}
        <Route path="/" element={<AdminLoginPage />} />

        {/* ✅ After successful login, go to Home Page */}
        <Route path="/home" element={<HomePage />} />

        {/* Student Registration Page */}
        <Route path="/register" element={<RegisterPage />} /> 

        {/* Admin Panel Page (accessed from Home Page) */}
        <Route path="/admin" element={<AdminPage />} />

        {/* Email Broadcast Page */}
        <Route path="/send-email" element={<SendEmailPage />} />

        {/* ✅ Student Complaint Form */}
        <Route path="/student/dashboard" element={<StudentComplaintPage />} />

        {/* ✅ Admin View All Complaints */}
        <Route path="/admin/complaints" element={<AdminComplaintPage />} />

        <Route path="/visitors" element={<VisitorLogPage />} />

        <Route path="/admin/rooms" element={<AdminRoomPage />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
