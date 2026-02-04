import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminComplaintPage() {
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    const res = await axios.get("http://localhost:5000/get_complaints");
    setComplaints(res.data);
  };

  const updateStatus = async (id, status) => {
    await axios.put(`http://localhost:5000/complaints/${id}/status`, { status });
    fetchComplaints();
  };

  const deleteComplaint = async (id) => {
    if (!window.confirm("Delete this complaint permanently?")) return;
    await axios.delete(`http://localhost:5000/complaints/${id}`);
    fetchComplaints();
  };

  const baseButton = {
    padding: "6px 14px",
    borderRadius: "14px",
    fontSize: "13px",
    fontWeight: "500",
    border: "none",
    cursor: "pointer",
    transition: "0.25s ease",
    boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
  };

  const styles = {
    deleteBtn: {
      ...baseButton,
      backgroundColor: "#ff3b30",
      color: "white",
    },
    solvedBtn: {
      ...baseButton,
      backgroundColor: "#007aff",
      color: "white",
    },
    unsolvedBtn: {
      ...baseButton,
      backgroundColor: "#d1d1d6",
      color: "#111",
    },
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(120deg, #eef2ff, #ffffff)",
        padding: "40px",
        fontFamily: "system-ui",
      }}
    >
      <h1 style={{ fontSize: "28px", fontWeight: "600", color: "#007aff", marginBottom: "20px" }}>
        📝 Student Complaints
      </h1>

      <div
        style={{
          background: "white",
          padding: "25px",
          borderRadius: "12px",
          marginTop: "20px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.10)",
          transition: "0.25s ease",
        }}
        onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.01)")}
        onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "center",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#007aff", color: "white" }}>
              <th style={{ padding: 12 }}>ID</th>
              <th style={{ padding: 12 }}>Name</th>
              <th style={{ padding: 12 }}>Room</th>
              <th style={{ padding: 12 }}>Complaint</th>

              {/* ✅ ADDED PRIORITY COLUMN */}
              <th style={{ padding: 12 }}>Priority</th>

              <th style={{ padding: 12 }}>Date</th>
              <th style={{ padding: 12 }}>Status</th>
              <th style={{ padding: 12 }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {complaints.map((c, idx) => (
              <tr
                key={c.complaint_id}
                style={{
                  backgroundColor: idx % 2 === 0 ? "#f6f6f6" : "#ffffff",
                  transition: "0.2s ease",
                }}
                onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#eaeaea")}
                onMouseOut={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    idx % 2 === 0 ? "#f6f6f6" : "#ffffff")
                }
              >
                <td style={{ padding: 12 }}>{c.complaint_id}</td>
                <td style={{ padding: 12 }}>{c.student_name}</td>
                <td style={{ padding: 12 }}>{c.room_no}</td>
                <td style={{ padding: 12 }}>{c.complaint_text}</td>

                {/* ✅ PRIORITY BADGE */}
                <td style={{ padding: 12 }}>
                  <span
                    style={{
                      padding: "5px 12px",
                      borderRadius: "12px",
                      color: "white",
                      fontWeight: "600",
                      background: c.priority === "High" ? "#d9534f" : "#5bc0de",
                    }}
                  >
                    {c.priority}
                  </span>
                </td>

                <td style={{ padding: 12 }}>
                  {new Date(c.date_submitted).toLocaleString()}
                </td>

                <td style={{ padding: 12 }}>
                  {c.status === "Unsolved" ? (
                    <button
                      style={styles.unsolvedBtn}
                      onMouseOver={(e) => {
                        e.target.style.transform = "scale(1.08)";
                        e.target.style.opacity = "0.8";
                      }}
                      onMouseOut={(e) => {
                        e.target.style.transform = "scale(1)";
                        e.target.style.opacity = "1";
                      }}
                      onClick={() => updateStatus(c.complaint_id, "Solved")}
                    >
                      Unsolved
                    </button>
                  ) : (
                    <button
                      style={styles.solvedBtn}
                      onMouseOver={(e) => {
                        e.target.style.transform = "scale(1.08)";
                        e.target.style.opacity = "0.8";
                      }}
                      onMouseOut={(e) => {
                        e.target.style.transform = "scale(1)";
                        e.target.style.opacity = "1";
                      }}
                      onClick={() => updateStatus(c.complaint_id, "Unsolved")}
                    >
                      Solved
                    </button>
                  )}
                </td>

                <td style={{ padding: 12 }}>
                  <button
                    style={styles.deleteBtn}
                    onMouseOver={(e) => {
                      e.target.style.transform = "scale(1.08)";
                      e.target.style.opacity = "0.8";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.transform = "scale(1)";
                      e.target.style.opacity = "1";
                    }}
                    onClick={() => deleteComplaint(c.complaint_id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
