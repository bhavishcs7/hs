import React, { useState } from "react";
import axios from "axios";

export default function SendEmailPage() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [statusAll, setStatusAll] = useState("");
  const [statusUnpaid, setStatusUnpaid] = useState("");

  // Send email to all students
  const handleSendEmailAll = async (e) => {
    e.preventDefault();
    setStatusAll("");

    if (!subject || !message) {
      alert("Please fill both subject and message!");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/send_email_all", {
        subject,
        message
      });
      setStatusAll(res.data.message);
      setSubject("");
      setMessage("");
    } catch (err) {
      setStatusAll(err.response?.data?.message || "Error sending emails");
    }
  };

  // Send email to unpaid students
  const handleSendEmailUnpaid = async () => {
    setStatusUnpaid("");
    try {
      const res = await axios.post("http://localhost:5000/send_email_unpaid");
      setStatusUnpaid(res.data.message);
    } catch (err) {
      setStatusUnpaid(err.response?.data?.message || "Error sending unpaid fee alert emails");
    }
  };

  const styles = {
    container: { 
      padding: 40, 
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      minHeight: "80vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      backgroundColor: "#f9f9f9"
    },
    section: {
      backgroundColor: "#fff",
      padding: "30px",
      borderRadius: 10,
      boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
      width: "100%",
      maxWidth: "500px",
      marginBottom: 30
    },
    title: { 
      marginBottom: 20, 
      color: "#333",
      textAlign: "center"
    },
    input: { 
      width: "100%", 
      padding: 12, 
      margin: "10px 0", 
      borderRadius: 5, 
      border: "1px solid #ccc",
      fontSize: 16,
      boxSizing: 'border-box'
    },
    textarea: { 
      width: "100%", 
      padding: 12, 
      margin: "10px 0", 
      borderRadius: 5, 
      border: "1px solid #ccc", 
      minHeight: 150,
      fontSize: 16,
      resize: 'vertical',
      boxSizing: 'border-box'
    },
    button: { 
      marginTop: 15,
      padding: "12px 20px", 
      borderRadius: 5, 
      border: "none", 
      backgroundColor: "#2575fc", 
      color: "#fff", 
      fontWeight: "bold", 
      cursor: "pointer",
      width: "100%", 
      transition: "background-color 0.3s"
    },
    buttonSecondary: { 
      marginTop: 10,
      padding: "12px 20px",
      borderRadius: 5,
      border: "none",
      backgroundColor: "#ff4d4f",
      color: "#fff",
      fontWeight: "bold",
      cursor: "pointer",
      width: "100%",
      transition: "background-color 0.3s"
    },
    status: { 
      marginTop: 20, 
      fontWeight: "bold",
      textAlign: "center"
    }
  };

  return (
    <div style={styles.container}>
      {/* Section 1: Send email to all students */}
      <div style={styles.section}>
        <h2 style={styles.title}>Send Email to All Students</h2>
        <form onSubmit={handleSendEmailAll}>
          <input
            type="text"
            placeholder="Subject"
            value={subject}
            onChange={e => setSubject(e.target.value)}
            style={styles.input}
          />
          <textarea
            placeholder="Message Body"
            value={message}
            onChange={e => setMessage(e.target.value)}
            style={styles.textarea}
          />
          <button 
            type="submit" 
            style={styles.button}
            onMouseOver={e => e.target.style.backgroundColor="#6a11cb"}
            onMouseOut={e => e.target.style.backgroundColor="#2575fc"}
          >
            Send Email to All
          </button>
        </form>
        {statusAll && <p style={styles.status}>{statusAll}</p>}
      </div>

      {/* Section 2: Send email to unpaid students */}
      <div style={styles.section}>
        <h2 style={styles.title}>Send Email to Students with Unpaid Fees</h2>
        <button 
          style={styles.buttonSecondary}
          onMouseOver={e => e.target.style.backgroundColor="#ff7875"}
          onMouseOut={e => e.target.style.backgroundColor="#ff4d4f"}
          onClick={handleSendEmailUnpaid}
        >
          Send Email to Unpaid Students
        </button>
        {statusUnpaid && <p style={styles.status}>{statusUnpaid}</p>}
      </div>
    </div>
  );
}
