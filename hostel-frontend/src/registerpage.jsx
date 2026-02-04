import React, { useState } from "react";
import axios from "axios";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [usn, setUsn] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !usn || !address || !email || !phone) {
      alert("Please fill all fields!");
      return;
    }

    try {
      // Ensure phone has +91 prefix before sending to backend
      // Note: The backend server.js triggers already handle this, but keeping client-side logic for robustness.
      let formattedPhone = phone.startsWith("+91") ? phone : `+91${phone}`;

      const res = await axios.post("http://localhost:5000/add_student", {
        name, usn, address, email, phone: formattedPhone
      });
      alert(res.data.message);

      setName(""); setUsn(""); setAddress(""); setEmail(""); setPhone("");
    } catch (err) {
      alert(err.response?.data?.message || "Error connecting to server");
    }
  };

  const styles = {
    container: {
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "linear-gradient(to right, #f4f2f5ff, #e0e0e0)", // Subtle background change
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      padding: 20
    },
    formWrapper: {
      backgroundColor: "#fff",
      padding: "40px 35px", // Slightly more padding
      borderRadius: 12,
      boxShadow: "0 15px 40px rgba(0,0,0,0.25)", // Stronger shadow
      width: "100%",
      maxWidth: "450px", // Increased max width for better form space
      textAlign: "center",
    },
    title: { 
      marginBottom: 30, 
      color: "#1e1e1e", 
      fontSize: "26px" 
    },
    input: {
      width: "100%",
      padding: "14px 15px", // Increased padding
      margin: "10px 0",
      borderRadius: 8,
      border: "1px solid #ccc",
      fontSize: "16px",
      outline: "none",
      transition: "border 0.3s",
      boxSizing: 'border-box' // Crucial for padding/border alignment
    },
    button: {
      marginTop: 20,
      padding: "14px", // Increased padding
      borderRadius: 8,
      border: "none",
      backgroundColor: "#2575fc",
      color: "white",
      fontSize: 17,
      fontWeight: "bold",
      cursor: "pointer",
      width: "100%", // Full width button for alignment
      transition: "background-color 0.3s, transform 0.2s",
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.formWrapper}>
        <h2 style={styles.title}>Hostel Student Registration</h2>
        <form onSubmit={handleSubmit}>
          {/* Inputs use box-sizing: border-box for perfect alignment */}
          <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} style={styles.input} />
          <input type="text" placeholder="USN" value={usn} onChange={e => setUsn(e.target.value)} style={styles.input} />
          <input type="text" placeholder="Address" value={address} onChange={e => setAddress(e.target.value)} style={styles.input} />
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={styles.input} />
          <input type="text" placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} style={styles.input} />

          <button
            type="submit"
            style={styles.button}
            // Retained the hover effects for interactivity
            onMouseOver={e => e.target.style.backgroundColor="#6a11cb"}
            onMouseOut={e => e.target.style.backgroundColor="#2575fc"}
          >
            Register
          </button>
        </form>
      </div>
    </div>
  );
}