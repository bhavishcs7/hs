import React, { useState, useEffect, useRef } from "react";
import axios from "axios";

export default function AdminRoomPage() {
  const [maxCapacity, setMaxCapacity] = useState(4);

  const [rooms, setRooms] = useState([]);
  const [allocations, setAllocations] = useState([]);

  const [usn, setUsn] = useState("");
  const [student, setStudent] = useState(null);
  const [roomToAssign, setRoomToAssign] = useState("");

  // NEW → Reference for scroll
  const allocationSectionRef = useRef(null);

  // NEW → Search filter
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchRooms();
    fetchAllocations();
  }, []);

  const fetchRooms = async () => {
    const res = await axios.get("http://localhost:5000/rooms");
    setRooms(res.data);
    if (res.data.length > 0) {
      setMaxCapacity(res.data[0].capacity || 4);
    }
  };

  const fetchAllocations = async () => {
    const res = await axios.get("http://localhost:5000/allocations");
    setAllocations(res.data);
  };

  const applyMaxCapacity = async () => {
    try {
      const res = await axios.put("http://localhost:5000/rooms/capacity", {
        capacity: maxCapacity,
      });
      alert(res.data.message);
      fetchRooms();
    } catch (err) {
      alert(err.response?.data?.message || "Error updating capacity");
    }
  };

  const fetchStudent = async () => {
    if (!usn.trim()) {
      alert("Enter USN");
      return;
    }
    try {
      const res = await axios.get(
        `http://localhost:5000/student/${usn.trim()}`
      );
      setStudent(res.data);
    } catch (err) {
      alert(err.response?.data?.message || "Student not found");
      setStudent(null);
    }
  };

  const allocateRoom = async (e) => {
    e.preventDefault();
    if (!student) return alert("Fetch student first");
    if (!roomToAssign) return alert("Enter room number");

    try {
      const res = await axios.post("http://localhost:5000/allocate", {
        usn: usn.trim(),
        room_no: roomToAssign.trim(),
      });

      alert(res.data.message);
      setUsn("");
      setStudent(null);
      setRoomToAssign("");

      fetchAllocations();
      fetchRooms();
    } catch (err) {
      alert(err.response?.data?.message || "Allocation failed");
    }
  };

  // Group allocations by room
  const allocationsByRoom = rooms.reduce((acc, room) => {
    acc[room.room_no] = allocations.filter(
      (a) => a.room_no === room.room_no
    );
    return acc;
  }, {});

  // FILTER SEARCH
  const filteredAllocations = allocations.filter((a) => {
    const text = search.toLowerCase();
    return (
      a.usn.toLowerCase().includes(text) ||
      a.name.toLowerCase().includes(text) ||
      a.room_no.toLowerCase().includes(text)
    );
  });

  // Styles
  const styles = {
    page: {
      minHeight: "100vh",
      background: "linear-gradient(120deg, #e6f0ff, #f7faff)",
      padding: "40px",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    title: {
      textAlign: "center",
      fontSize: "32px",
      fontWeight: "bold",
      color: "#1e1e1e",
      marginBottom: "25px",
    },
    card: {
      backgroundColor: "#fff",
      borderRadius: "12px",
      boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
      padding: "20px",
      marginBottom: "25px",
    },
    flexRow: {
      display: "flex",
      gap: "20px",
      flexWrap: "wrap",
      alignItems: "flex-start",
    },
    label: {
      fontWeight: "600",
      marginBottom: "6px",
      display: "block",
    },
    input: {
      padding: "10px",
      borderRadius: "8px",
      border: "1px solid #ccc",
      width: "100%",
      boxSizing: "border-box",
      marginBottom: "10px",
    },
    button: {
      padding: "10px 18px",
      borderRadius: "8px",
      border: "none",
      backgroundColor: "#2575fc",
      color: "#fff",
      fontWeight: "600",
      cursor: "pointer",
      marginTop: "5px",
    },
    viewBtn: {
      padding: "10px 18px",
      backgroundColor: "#0084ff",
      color: "#fff",
      borderRadius: "8px",
      border: "none",
      fontWeight: "600",
      cursor: "pointer",
      marginBottom: "20px",
    },
    roomGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "15px",
      marginTop: "10px",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      textAlign: "center",
      marginTop: "10px",
    },
    th: {
      padding: "10px",
      backgroundColor: "#2575fc",
      color: "white",
    },
    td: {
      padding: "8px",
      borderBottom: "1px solid #e5e7eb",
      fontSize: "14px",
    },
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>🏠 Room Allocation & Tracking</h1>

      {/* NEW BUTTON ON TOP */}
      <button
        style={styles.viewBtn}
        onClick={() =>
          allocationSectionRef.current.scrollIntoView({ behavior: "smooth" })
        }
      >
        📋 View All Student Allocations
      </button>

      {/* MAX CAPACITY */}
      <div style={styles.card}>
        <h3>Set Max Occupancy Per Room</h3>
        <div style={{ maxWidth: "300px", marginTop: "10px" }}>
          <label style={styles.label}>Max Students in a Room</label>
          <input
            type="number"
            min="1"
            value={maxCapacity}
            onChange={(e) => setMaxCapacity(Number(e.target.value))}
            style={styles.input}
          />
          <button style={styles.button} onClick={applyMaxCapacity}>
            Apply
          </button>
        </div>
      </div>

      {/* ALLOCATION FORM */}
      <div style={styles.card}>
        <h3>Allocate Room to Student</h3>

        <div style={styles.flexRow}>
          {/* LEFT */}
          <div style={{ flex: 1, minWidth: "250px" }}>
            <label style={styles.label}>Student USN</label>
            <input
              type="text"
              value={usn}
              onChange={(e) => setUsn(e.target.value)}
              placeholder="Enter registered USN"
              style={styles.input}
            />
            <button style={styles.button} onClick={fetchStudent}>
              Fetch Student
            </button>

            {student && (
              <div style={{ marginTop: "12px", fontSize: "14px" }}>
                <p>
                  <strong>Name:</strong> {student.name}
                </p>
                <p>
                  <strong>Email:</strong> {student.email}
                </p>
                <p>
                  <strong>Phone:</strong> {student.phone}
                </p>
              </div>
            )}
          </div>

          {/* RIGHT */}
          <div style={{ flex: 1, minWidth: "250px" }}>
            <form onSubmit={allocateRoom}>
              <label style={styles.label}>Enter Room Number</label>
              <input
                type="text"
                value={roomToAssign}
                onChange={(e) => setRoomToAssign(e.target.value)}
                placeholder="Example: 101"
                style={styles.input}
              />
              <button type="submit" style={styles.button}>
                Allocate
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ROOM GRID */}
      <div style={styles.card}>
        <h3>Room View</h3>
        <div style={styles.roomGrid}>
          {rooms.map((room) => {
            const allocs = allocationsByRoom[room.room_no] || [];
            const slots = room.capacity || maxCapacity || 4;

            return (
              <div
                key={room.room_id}
                style={{
                  borderRadius: "10px",
                  padding: "12px",
                  background:
                    room.status === "Occupied" ? "#fee2e2" : "#dcfce7",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontWeight: "600",
                  }}
                >
                  <span>Room {room.room_no}</span>
                  <span>
                    {room.occupied}/{room.capacity}{" "}
                    {room.status === "Occupied" ? "Full" : "Empty"}
                  </span>
                </div>

                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {Array.from({ length: slots }).map((_, idx) => {
                    const alloc = allocs[idx];
                    const isEmpty = !alloc;
                    return (
                      <div
                        key={idx}
                        style={{
                          flex: "1 1 40%",
                          minWidth: "80px",
                          padding: "6px",
                          borderRadius: "6px",
                          border: "1px solid #e5e7eb",
                          background: isEmpty ? "#f9fafb" : "#eff6ff",
                        }}
                      >
                        {isEmpty ? (
                          <span>Empty</span>
                        ) : (
                          <>
                            <div style={{ fontWeight: 600 }}>{alloc.name}</div>
                            <div style={{ fontSize: "11px" }}>{alloc.usn}</div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ALLOCATION TABLE WITH SEARCH */}
      <div style={styles.card} ref={allocationSectionRef}>
        <h3>All Student Allocations</h3>

        <input
          type="text"
          placeholder="Search by USN / Name / Room"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.input}
        />

        {filteredAllocations.length === 0 ? (
          <p>No matching records.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>USN</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Room</th>
                <th style={styles.th}>Allocated At</th>
              </tr>
            </thead>
            <tbody>
              {filteredAllocations.map((a, i) => (
                <tr
                  key={a.allocation_id}
                  style={{
                    backgroundColor: i % 2 === 0 ? "#f7f7f7" : "#ffffff",
                  }}
                >
                  <td style={styles.td}>{a.usn}</td>
                  <td style={styles.td}>{a.name}</td>
                  <td style={styles.td}>{a.room_no}</td>
                  <td style={styles.td}>
                    {new Date(a.allocated_at).toLocaleString()}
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
