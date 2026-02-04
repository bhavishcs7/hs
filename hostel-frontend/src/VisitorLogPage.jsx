import React, { useEffect, useState, useRef } from "react";
import axios from "axios";

export default function VisitorLogPage() {
  const [visitorName, setVisitorName] = useState("");
  const [studentUsn, setStudentUsn] = useState("");
  const [relation, setRelation] = useState("");
  const [purpose, setPurpose] = useState("");
  const [visitors, setVisitors] = useState([]);

  // NEW → Search text
  const [search, setSearch] = useState("");

  // NEW → reference for scroll
  const visitorSectionRef = useRef(null);

  const fetchVisitors = async () => {
    try {
      const res = await axios.get("http://localhost:5000/get_visitors");
      setVisitors(res.data);
    } catch (err) {
      console.error("Error fetching visitors:", err);
    }
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!visitorName || !studentUsn || !relation) {
      alert("Required fields missing");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/add_visitor", {
        visitor_name: visitorName,
        student_usn: studentUsn,
        relation,
        purpose,
      });

      alert(res.data.message);

      setVisitorName("");
      setStudentUsn("");
      setRelation("");
      setPurpose("");

      fetchVisitors();
    } catch (err) {
      alert(err.response?.data?.message || "Error adding visitor");
    }
  };

  const markCheckout = async (id) => {
    try {
      const res = await axios.put(`http://localhost:5000/visitor/${id}/checkout`);
      alert(res.data.message);
      fetchVisitors();
    } catch (err) {
      alert("Error marking checkout");
    }
  };

  // NEW — Filter visitors based on search
  const filteredVisitors = visitors.filter((v) => {
    const text = search.toLowerCase();
    return (
      v.visitor_name.toLowerCase().includes(text) ||
      v.student_usn.toLowerCase().includes(text) ||
      v.relation.toLowerCase().includes(text) ||
      (v.purpose || "").toLowerCase().includes(text) ||
      new Date(v.check_in).toLocaleString().toLowerCase().includes(text) ||
      (v.check_out
        ? new Date(v.check_out).toLocaleString().toLowerCase()
        : ""
      ).includes(text)
    );
  });

  const styles = {
    container: {
      minHeight: "100vh",
      background: "linear-gradient(to right, #e8f0fe, #ffffff)",
      padding: "40px",
      fontFamily: "Segoe UI",
    },
    title: {
      fontSize: "28px",
      fontWeight: "700",
      color: "#1a73e8",
      textAlign: "center",
      marginBottom: "25px",
    },
    topButton: {
      display: "block",
      margin: "0 auto 20px auto",
      padding: "12px 18px",
      background: "#1a73e8",
      color: "white",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "15px",
    },
    formCard: {
      background: "#fff",
      maxWidth: "600px",
      margin: "0 auto 30px auto",
      padding: "25px",
      borderRadius: "10px",
      boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
    },
    tableCard: {
      background: "#fff",
      maxWidth: "900px",
      margin: "0 auto",
      padding: "20px",
      borderRadius: "10px",
      boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
    },
    input: {
      width: "100%",
      padding: "12px",
      marginBottom: "12px",
      borderRadius: "8px",
      border: "1px solid #cbd5f5",
      fontSize: "15px",
      outline: "none",
    },
    button: {
      padding: "12px 15px",
      borderRadius: "8px",
      border: "none",
      background: "#1a73e8",
      color: "white",
      fontSize: "16px",
      cursor: "pointer",
      fontWeight: "600",
      marginTop: "5px",
      transition: "0.2s",
    },
    table: {
      width: "100%",
      textAlign: "center",
      borderCollapse: "collapse",
      marginTop: "15px",
    },
    th: {
      background: "#1a73e8",
      color: "white",
      padding: "10px",
      fontSize: "15px",
    },
    td: {
      padding: "10px",
      borderBottom: "1px solid #ddd",
    },
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Visitor Log</h1>

      {/* NEW BUTTON TO JUMP TO TABLE */}
      <button
        style={styles.topButton}
        onClick={() =>
          visitorSectionRef.current.scrollIntoView({ behavior: "smooth" })
        }
      >
        📘 View Visitor Records
      </button>

      <div style={styles.formCard}>
        <h3 style={{ marginBottom: "15px" }}>Add Visitor</h3>

        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            type="text"
            placeholder="Visitor Name"
            value={visitorName}
            onChange={(e) => setVisitorName(e.target.value)}
          />

          <input
            style={styles.input}
            type="text"
            placeholder="Student USN"
            value={studentUsn}
            onChange={(e) => setStudentUsn(e.target.value)}
          />

          <input
            style={styles.input}
            type="text"
            placeholder="Relation (Parent, Friend... )"
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
          />

          <input
            style={styles.input}
            type="text"
            placeholder="Purpose"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
          />

          <button
            type="submit"
            style={styles.button}
            onMouseOver={(e) => (e.target.style.background = "#1557b0")}
            onMouseOut={(e) => (e.target.style.background = "#1a73e8")}
          >
            Save Visitor
          </button>
        </form>
      </div>

      {/* VISITOR RECORDS */}
      <div style={styles.tableCard} ref={visitorSectionRef}>
        <h3>Visitor Records</h3>

        {/* 🔍 SEARCH BAR */}
        <input
          type="text"
          placeholder="Search Visitor / USN / Relation / Purpose / Time"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.input}
        />

        {filteredVisitors.length === 0 ? (
          <p>No visitors found.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Visitor</th>
                <th style={styles.th}>USN</th>
                <th style={styles.th}>Relation</th>
                <th style={styles.th}>Check In</th>
                <th style={styles.th}>Check Out</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredVisitors.map((v, i) => (
                <tr key={v.id} style={{ background: i % 2 ? "#ffffff" : "#f7f9ff" }}>
                  <td style={styles.td}>{v.id}</td>
                  <td style={styles.td}>{v.visitor_name}</td>
                  <td style={styles.td}>{v.student_usn}</td>
                  <td style={styles.td}>{v.relation}</td>
                  <td style={styles.td}>{new Date(v.check_in).toLocaleString()}</td>
                  <td style={styles.td}>
                    {v.check_out ? new Date(v.check_out).toLocaleString() : "—"}
                  </td>
                  <td style={styles.td}>
                    {!v.check_out && (
                      <button
                        style={{ ...styles.button, background: "#16a34a" }}
                        onMouseOver={(e) => (e.target.style.background = "#0f7a34")}
                        onMouseOut={(e) => (e.target.style.background = "#16a34a")}
                        onClick={() => markCheckout(v.id)}
                      >
                        Checkout
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
