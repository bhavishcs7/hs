import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function HomePage() {
  const [complaintCount, setComplaintCount] = useState(0);

  useEffect(() => {
    fetchComplaintCount();

    // Auto-refresh count every 15 seconds
    const interval = setInterval(fetchComplaintCount, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchComplaintCount = async () => {
    try {
      const res = await axios.get("http://localhost:5000/complaints/count");
      setComplaintCount(res.data.count);
    } catch (err) {
      console.error("Error fetching complaint count:", err);
    }
  };

  // ✅ Styles
  const styles = {
    container: {
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      background: "linear-gradient(120deg, #e6f0ff, #f7faff)",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      textAlign: "center",
      padding: "30px",
    },
    title: {
      color: "#1e1e1e",
      fontSize: "38px",
      marginBottom: "50px",
      fontWeight: "bold",
      textShadow: "1px 1px 2px rgba(0,0,0,0.1)",
    },
    linkGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
      gap: "30px",
      width: "100%",
      maxWidth: "900px",
    },
    card: {
      backgroundColor: "#ffffff",
      borderRadius: "12px",
      padding: "25px 20px",
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.1)",
      textDecoration: "none",
      color: "#333",
      fontWeight: "bold",
      fontSize: "18px",
      transition: "all 0.3s ease",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative", // Required for badge
    },
    cardHover: {
      backgroundColor: "#2575fc",
      color: "white",
      transform: "translateY(-5px)",
    },
    badge: {
      position: "absolute",
      top: "10px",
      right: "20px",
      backgroundColor: "#ff3b30",
      color: "white",
      borderRadius: "50%",
      width: "24px",
      height: "24px",
      fontSize: "14px",
      fontWeight: "bold",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
    },
  };

  const handleHover = (e, hover) => {
    if (hover) Object.assign(e.target.style, styles.cardHover);
    else {
      e.target.style.backgroundColor = "#ffffff";
      e.target.style.color = "#333";
      e.target.style.transform = "translateY(0)";
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Hostel Management Dashboard</h1>

      <div style={styles.linkGrid}>
        {/* Student Register */}
        <Link
          to="/register"
          style={styles.card}
          onMouseOver={(e) => handleHover(e, true)}
          onMouseOut={(e) => handleHover(e, false)}
        >
          🧾 Student Registration
        </Link>

        {/* Admin Panel */}
        <Link
          to="/admin"
          style={styles.card}
          onMouseOver={(e) => handleHover(e, true)}
          onMouseOut={(e) => handleHover(e, false)}
        >
          🧑‍💼 Admin Panel
        </Link>

        {/* Broadcast Email */}
        <Link
          to="/send-email"
          style={styles.card}
          onMouseOver={(e) => handleHover(e, true)}
          onMouseOut={(e) => handleHover(e, false)}
        >
          📩 Broadcast Email
        </Link>

        {/* View Complaints with Notification Badge */}
        <Link
          to="/admin/complaints"
          style={styles.card}
          onMouseOver={(e) => handleHover(e, true)}
          onMouseOut={(e) => handleHover(e, false)}
        >
          📝 View Complaints
          {complaintCount > 0 && (
            <div style={styles.badge}>{complaintCount}</div>
          )}
        </Link>

        {/* 🚶 Visitor Log (KEEP this) */}
        <Link
          to="/visitors"
          style={styles.card}
          onMouseOver={(e) => handleHover(e, true)}
          onMouseOut={(e) => handleHover(e, false)}
        >
          🚶 Visitor Log
        </Link>

        {/* 🏠 Manage Rooms (NEW, ADDITIONAL) */}
        <Link
          to="/admin/rooms"
          style={styles.card}
          onMouseOver={(e) => handleHover(e, true)}
          onMouseOut={(e) => handleHover(e, false)}
        >
          🏠 Manage Rooms
        </Link>
      </div>
    </div>
  );
}
