import React, { useState } from "react";
import axios from "axios";

export default function StudentComplaintPage() {
  const [studentName, setStudentName] = useState("");
  const [roomNo, setRoomNo] = useState("");
  const [complaintText, setComplaintText] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/add_complaint", {
        student_name: studentName,
        room_no: roomNo,
        complaint_text: complaintText,
      });
      setMessage("✅ " + res.data.message);
      setStudentName("");
      setRoomNo("");
      setComplaintText("");
    } catch (err) {
      setMessage("❌ " + (err.response?.data?.message || "Error submitting complaint"));
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #dbe8ff, #ffffff)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          padding: "40px",
          borderRadius: "12px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
          width: "400px",
          textAlign: "center",
        }}
      >
        <h2 style={{ marginBottom: "20px", color: "#007bff" }}>📝 File a Complaint</h2>
        <input
          type="text"
          placeholder="Your Full Name"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          style={{ width: "100%", padding: "10px", margin: "8px 0", borderRadius: "8px", border: "1px solid #ccc" }}
          required
        />
        <input
          type="text"
          placeholder="Room Number"
          value={roomNo}
          onChange={(e) => setRoomNo(e.target.value)}
          style={{ width: "100%", padding: "10px", margin: "8px 0", borderRadius: "8px", border: "1px solid #ccc" }}
          required
        />
        <textarea
          placeholder="Describe your complaint..."
          value={complaintText}
          onChange={(e) => setComplaintText(e.target.value)}
          style={{ width: "100%", padding: "10px", margin: "8px 0", borderRadius: "8px", border: "1px solid #ccc", height: "120px" }}
          required
        />
        <button
          type="submit"
          style={{
            width: "100%",
            padding: "12px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          Submit Complaint
        </button>
        {message && <p style={{ marginTop: "15px", color: message.includes("✅") ? "green" : "red" }}>{message}</p>}
      </form>
    </div>
  );
}
