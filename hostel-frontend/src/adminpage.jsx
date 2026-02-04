import React, { useState, useRef } from "react";
import axios from "axios";
import html2canvas from "html2canvas";

export default function AdminPage() {
  const [usn, setUsn] = useState("");
  const [student, setStudent] = useState(null);
  const [feesStatus, setFeesStatus] = useState("No");
  const [totalAmount, setTotalAmount] = useState("");
  const [error, setError] = useState("");
  const receiptRef = useRef();

  // NEW STATES — View all students
  const [showStudents, setShowStudents] = useState(false);
  const [students, setStudents] = useState([]);
  const [studentSearch, setStudentSearch] = useState("");

  // Fetch student by USN
  const fetchStudent = async () => {
    if (!usn.trim()) { setError("Enter USN"); return; }
    setError(""); setStudent(null);

    try {
      const res = await axios.get(`http://localhost:5000/student/${usn.trim()}`);
      setStudent(res.data);
      setFeesStatus(res.data.fees_paid || "No");
      setTotalAmount(res.data.total_amount || "");
    } catch (err) {
      setError(err.response?.data?.message || "Error fetching student");
    }
  };

  // Update fees & send email automatically
  const updateFees = async () => {
    if (!student) return;
    try {
      await axios.put(`http://localhost:5000/student/${student.usn}/fees`, {
        fees_paid: feesStatus,
        total_amount: totalAmount
      });
      alert("Fees updated successfully");
      fetchStudent();

      if (feesStatus === "Yes") {
        generateReceipt();
      }

    } catch (err) {
      alert(err.response?.data?.message || "Error updating fees");
    }
  };

  // Fetch all students
  const fetchAllStudents = async () => {
    try {
      const res = await axios.get("http://localhost:5000/all_students");
      setStudents(res.data);
    } catch (err) {
      alert("Error fetching student list");
    }
  };

  // Delete a student
  const deleteStudent = async (usn) => {
    if (!window.confirm("Delete this student permanently?")) return;

    try {
      await axios.delete(`http://localhost:5000/student/${usn}`);
      fetchAllStudents();
    } catch (err) {
      alert("Error deleting student");
    }
  };

  // Generate receipt
  const generateReceipt = () => {
    if (!receiptRef.current) return;
    html2canvas(receiptRef.current).then(canvas => {
      const link = document.createElement("a");
      link.download = `Fees_Receipt_${student.usn}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    });
  };

  // Styles (unchanged)
  const styles = {
    container: { padding: 20, fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" },
    input: { padding: 8, marginRight: 10, width: 200, borderRadius: 5, border: "1px solid #ccc" },
    button: {
      padding: "8px 12px",
      borderRadius: 5,
      border: "none",
      cursor: "pointer",
      backgroundColor: "#2575fc",
      color: "#fff",
      fontWeight: "bold",
      transition: "background-color 0.3s",
      marginLeft: 5
    },
    contentWrapper: { 
      display: 'flex', 
      gap: '30px', 
      marginTop: 20,
      alignItems: 'flex-start' 
    },
    studentCard: {
      border: "1px solid #ddd",
      padding: 20,
      borderRadius: 10,
      boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
      flex: 1, 
      minWidth: '350px'
    },
    label: { fontWeight: "bold", marginRight: 10 },
    receipt: {
      width: 450, 
      padding: 20,
      border: '1px solid #333', 
      borderRadius: 5,
      backgroundColor: '#fff',
      flexShrink: 0,
      lineHeight: 1.6, 
      fontSize: 14,
      boxShadow: "0 2px 5px rgba(0,0,0,0.1)", 
    },
    header: { textAlign: 'center', fontWeight: 'bold', fontSize: 18, margin: '0 0 5px 0' },
    subheader: { textAlign: 'center', fontSize: 12, marginBottom: 20, paddingBottom: 5, borderBottom: '1px solid #333' },
    lineItem: { display: 'flex', justifyContent: 'space-between', padding: '2px 0' },
    totalLine: { fontWeight: 'bold', padding: '5px 0', marginTop: 10, borderTop: '1px dashed #333', borderBottom: '1px solid #333' },
    signature: { marginTop: 40, textAlign: 'right', fontSize: 12, paddingTop: 10, borderTop: '1px dashed #333' },
    logoContainer: { textAlign: 'center', marginBottom: 10 },
    signatureSpace: { paddingTop: 40, borderBottom: '1px solid #333', marginBottom: 5 }
  };

  return (
    <div style={styles.container}>
      <h2>Admin — Verify Fees</h2>

      {/* NEW BUTTON */}
      <button
        style={{ ...styles.button, backgroundColor: "#28a745" }}
        onClick={() => {
          setShowStudents(!showStudents);
          fetchAllStudents();
        }}
      >
        📄 View All Students
      </button>

      <div style={{ marginTop: 10 }}>
        <input type="text" placeholder="Enter USN" value={usn} onChange={e => setUsn(e.target.value)} style={styles.input} />
        <button style={styles.button} onMouseOver={e => e.target.style.backgroundColor="#6a11cb"} 
          onMouseOut={e => e.target.style.backgroundColor="#2575fc"} 
          onClick={fetchStudent}>Search</button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Student + Receipt Section */}
      {student && (
        <div style={styles.contentWrapper}> 
          <div style={styles.studentCard}>
            <p><span style={styles.label}>Name:</span> {student.name}</p>
            <p><span style={styles.label}>USN:</span> {student.usn}</p>
            <p><span style={styles.label}>Address:</span> {student.address}</p>
            <p><span style={styles.label}>Email:</span> {student.email}</p>
            <p><span style={styles.label}>Phone:</span> {student.phone}</p>
            <p><span style={styles.label}>Fees Paid:</span> {student.fees_paid || "No"}</p>

            <div style={{ marginTop: 10, padding: '10px 0', borderTop: '1px solid #eee' }}>
              <label>Set Fees Paid:</label>
              <select value={feesStatus} onChange={e => setFeesStatus(e.target.value)} style={{ marginLeft: 8, padding: 5 }}>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>

              {feesStatus === "Yes" && (
                <input 
                  type="number" 
                  placeholder="Enter Amount" 
                  value={totalAmount} 
                  onChange={e => setTotalAmount(e.target.value)} 
                  style={{ marginLeft: 10, padding: 5, width: 120 }}
                />
              )}

              <button style={styles.button} 
                onMouseOver={e => e.target.style.backgroundColor="#6a11cb"} 
                onMouseOut={e => e.target.style.backgroundColor="#2575fc"} 
                onClick={updateFees}>Update</button>
            </div>
          </div> 

          {/* Receipt */}
          {feesStatus === "Yes" && (
            <div ref={receiptRef} style={styles.receipt}>
              <div style={styles.logoContainer}>
                <img src="/logo.png" alt="College Logo" width={80} />
              </div>

              <p style={styles.header}>SAHYADRI COLLEGE OF ENGINEERING AND MANAGEMENT</p>
              <p style={styles.subheader}>HOSTEL FEE PAYMENT RECEIPT</p>
              
              <div style={styles.lineItem}>
                <span>Receipt No:</span>
                <span>{student.usn}-{new Date().getFullYear()}</span>
              </div>
              <div style={styles.lineItem}>
                <span>Date:</span>
                <span>{new Date().toLocaleDateString()}</span>
              </div>

              <div style={{ borderBottom: '1px dashed #ccc', margin: '10px 0' }}></div>

              <div style={styles.lineItem}><span>Student:</span><span>{student.name}</span></div>
              <div style={styles.lineItem}><span>USN:</span><span>{student.usn}</span></div>
              <div style={styles.lineItem}><span>Purpose:</span><span>Hostel Fees</span></div>

              <div style={styles.totalLine}>
                <span style={{fontSize: 16}}>TOTAL PAID:</span>
                <span style={{fontSize: 16}}>₹{totalAmount}</span>
              </div>

              <div style={styles.signature}>
                <div style={styles.signatureSpace}></div>
                <p style={{ textAlign: 'right', marginTop: -5, fontStyle: 'italic' }}>Authorized Signatory</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* NEW SECTION — VIEW ALL STUDENTS */}
      {showStudents && (
        <div
          style={{
            marginTop: 30,
            padding: 20,
            background: "#fff",
            borderRadius: 10,
            boxShadow: "0 5px 15px rgba(0,0,0,0.1)"
          }}
        >
          <h3 style={{ marginBottom: 10 }}>All Registered Students</h3>

          <input
            type="text"
            placeholder="Search by USN / Name / Room"
            value={studentSearch}
            onChange={(e) => setStudentSearch(e.target.value)}
            style={{
              padding: 8,
              width: "100%",
              borderRadius: 5,
              border: "1px solid #ccc",
              marginBottom: 15
            }}
          />

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#2575fc", color: "white" }}>
                <th style={{ padding: 10 }}>USN</th>
                <th style={{ padding: 10 }}>Name</th>
                <th style={{ padding: 10 }}>Email</th>
                <th style={{ padding: 10 }}>Phone</th>
                <th style={{ padding: 10 }}>Address</th>
                <th style={{ padding: 10 }}>Room No</th>
                <th style={{ padding: 10 }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {students
                .filter((s) =>
                  `${s.usn} ${s.name} ${s.room_no}`
                    .toLowerCase()
                    .includes(studentSearch.toLowerCase())
                )
                .map((s, i) => (
                  <tr
                    key={i}
                    style={{
                      background: i % 2 === 0 ? "#f6f6f6" : "#ffffff",
                      textAlign: "center"
                    }}
                  >
                    <td style={{ padding: 10 }}>{s.usn}</td>
                    <td style={{ padding: 10 }}>{s.name}</td>
                    <td style={{ padding: 10 }}>{s.email}</td>
                    <td style={{ padding: 10 }}>{s.phone}</td>
                    <td style={{ padding: 10 }}>{s.address}</td>
                    <td style={{ padding: 10 }}>{s.room_no || "Not allocated"}</td>
                    <td style={{ padding: 10 }}>
                      <button
                        style={{
                          ...styles.button,
                          backgroundColor: "#ff3b30",
                          padding: "6px 12px"
                        }}
                        onClick={() => deleteStudent(s.usn)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
