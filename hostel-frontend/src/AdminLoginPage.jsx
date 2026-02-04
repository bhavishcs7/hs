import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function AdminLoginPage() {
  const navigate = useNavigate();

  // Separate states for admin & student
  const [adminData, setAdminData] = useState({
    username: "",
    password: "",
  });

  const [studentData, setStudentData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [activeTab, setActiveTab] = useState("admin"); // "admin" | "student"
  const [lastClickedTab, setLastClickedTab] = useState("admin"); // track double click
  const [isStudentSignup, setIsStudentSignup] = useState(false);
  const [error, setError] = useState("");

  // =============================
  // ✅ Handle Login
  // =============================
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (activeTab === "admin") {
      // ---------- Admin Login ----------
      if (
        adminData.username === "admin" &&
        adminData.password === "adminpassword"
      ) {
        localStorage.setItem("isAdminLoggedIn", "true");
        navigate("/home");
      } else {
        setError("Invalid username or password");
      }
    } else {
      // ---------- Student Login ----------
      try {
        const res = await axios.post("http://localhost:5000/student/login", {
          email: studentData.email,
          password: studentData.password,
        });
        alert(res.data.message);
        navigate("/student/dashboard");
      } catch (err) {
        setError(err.response?.data?.message || "Error logging in");
      }
    }
  };

  // =============================
  // ✅ Handle Student Signup
  // =============================
  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (studentData.password !== studentData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/student/signup", {
        email: studentData.email,
        password: studentData.password,
      });
      alert(res.data.message);
      setIsStudentSignup(false);
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    }
  };

  // =============================
  // ✅ Handle Tab Click
  // =============================
  const handleTabClick = (tabName) => {
    setError("");

    if (tabName === lastClickedTab) {
      // User re-clicked the same tab → reset its data
      if (tabName === "admin") {
        setAdminData({ username: "", password: "" });
      } else {
        setStudentData({ email: "", password: "", confirmPassword: "" });
        setIsStudentSignup(false);
      }
    }

    setActiveTab(tabName);
    setLastClickedTab(tabName);
  };

  // =============================
  // ✅ Styles
  // =============================
  const inputStyle = {
    width: "100%",
    padding: "10px",
    marginBottom: "15px",
    borderRadius: "8px",
    border: "1px solid #ccc",
  };

  const buttonStyle = {
    width: "100%",
    padding: "10px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "0.3s",
  };

  // =============================
  // ✅ UI
  // =============================
  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(to right, #dfe9f3, #ffffff)",
      }}
    >
      <div
        style={{
          display: "flex",
          background: "white",
          borderRadius: "15px",
          overflow: "hidden",
          boxShadow: "0px 4px 20px rgba(0,0,0,0.2)",
          width: "750px",
          maxWidth: "90%",
        }}
      >
        {/* LEFT PANEL */}
        <div
          style={{
            background: "linear-gradient(135deg, #1E90FF 0%, #4682B4 100%)",
            color: "white",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            padding: "40px",
          }}
        >
          <h2 style={{ fontSize: "24px", textAlign: "center" }}>
            Welcome to Sahyadri
          </h2>
          <p style={{ marginTop: "10px", textAlign: "center" }}>
            Hostel Management Portal
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div
          style={{
            flex: 1.2,
            padding: "40px",
            backgroundColor: "#f9f9f9",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Tabs */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: "20px",
              backgroundColor: "#E0E0E0",
              borderRadius: "25px",
              padding: "5px",
            }}
          >
            <button
              onClick={() => handleTabClick("admin")}
              style={{
                backgroundColor:
                  activeTab === "admin" ? "#007bff" : "transparent",
                color: activeTab === "admin" ? "white" : "#333",
                border: "none",
                borderRadius: "20px",
                padding: "8px 20px",
                cursor: "pointer",
              }}
            >
              Admin
            </button>

            <button
              onClick={() => handleTabClick("student")}
              style={{
                backgroundColor:
                  activeTab === "student" ? "#007bff" : "transparent",
                color: activeTab === "student" ? "white" : "#333",
                border: "none",
                borderRadius: "20px",
                padding: "8px 20px",
                cursor: "pointer",
              }}
            >
              Student
            </button>
          </div>

          {/* Heading */}
          <h3 style={{ marginBottom: "20px", color: "#333" }}>
            {activeTab === "admin"
              ? "Admin Login"
              : isStudentSignup
              ? "Student Signup"
              : "Student Login"}
          </h3>

          {/* ===================== ADMIN FORM ===================== */}
          {activeTab === "admin" ? (
            <form
              onSubmit={handleLogin}
              style={{
                width: "100%",
                maxWidth: "300px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <input
                type="text"
                placeholder="Username"
                value={adminData.username}
                onChange={(e) =>
                  setAdminData({ ...adminData, username: e.target.value })
                }
                style={inputStyle}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={adminData.password}
                onChange={(e) =>
                  setAdminData({ ...adminData, password: e.target.value })
                }
                style={inputStyle}
                required
              />
              {error && <p style={{ color: "red" }}>{error}</p>}
              <button type="submit" style={buttonStyle}>
                Login
              </button>
            </form>
          ) : (
            // ===================== STUDENT FORMS =====================
            <>
              {isStudentSignup ? (
                // Student Signup
                <form
                  onSubmit={handleSignup}
                  style={{
                    width: "100%",
                    maxWidth: "300px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <input
                    type="email"
                    placeholder="Registered Email"
                    value={studentData.email}
                    onChange={(e) =>
                      setStudentData({
                        ...studentData,
                        email: e.target.value,
                      })
                    }
                    style={inputStyle}
                    required
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={studentData.password}
                    onChange={(e) =>
                      setStudentData({
                        ...studentData,
                        password: e.target.value,
                      })
                    }
                    style={inputStyle}
                    required
                  />
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    value={studentData.confirmPassword}
                    onChange={(e) =>
                      setStudentData({
                        ...studentData,
                        confirmPassword: e.target.value,
                      })
                    }
                    style={inputStyle}
                    required
                  />
                  {error && <p style={{ color: "red" }}>{error}</p>}
                  <button type="submit" style={buttonStyle}>
                    Create Account
                  </button>
                  <p
                    onClick={() => setIsStudentSignup(false)}
                    style={{
                      marginTop: "10px",
                      color: "#007bff",
                      cursor: "pointer",
                    }}
                  >
                    Already have an account? Login
                  </p>
                </form>
              ) : (
                // Student Login
                <form
                  onSubmit={handleLogin}
                  style={{
                    width: "100%",
                    maxWidth: "300px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <input
                    type="email"
                    placeholder="Email"
                    value={studentData.email}
                    onChange={(e) =>
                      setStudentData({
                        ...studentData,
                        email: e.target.value,
                      })
                    }
                    style={inputStyle}
                    required
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={studentData.password}
                    onChange={(e) =>
                      setStudentData({
                        ...studentData,
                        password: e.target.value,
                      })
                    }
                    style={inputStyle}
                    required
                  />
                  {error && <p style={{ color: "red" }}>{error}</p>}
                  <button type="submit" style={buttonStyle}>
                    Login
                  </button>
                  <p
                    onClick={() => setIsStudentSignup(true)}
                    style={{
                      marginTop: "10px",
                      color: "#007bff",
                      cursor: "pointer",
                    }}
                  >
                    Create an account
                  </p>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminLoginPage;
