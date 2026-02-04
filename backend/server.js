// ==========================================
// HOSTEL MANAGEMENT BACKEND (FINAL CLEAN VERSION)
// ==========================================

const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(express.json());

// ---------------------------
// MySQL Connection
// ---------------------------
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Bhavish_017",
  database: "hosteldb",
});

db.connect((err) => {
  if (err) console.error("❌ DB Connection Failed:", err);
  else console.log("✅ Connected to database");
});

// ======================================================
// CREATE TABLES (SAFE)
// ======================================================

db.query(`
  CREATE TABLE IF NOT EXISTS student (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    usn VARCHAR(50) UNIQUE,
    address VARCHAR(255),
    email VARCHAR(100),
    phone VARCHAR(15)
  );
`);

db.query(`
  CREATE TABLE IF NOT EXISTS Fees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usn VARCHAR(50) UNIQUE,
    fees_paid ENUM('Yes','No') DEFAULT 'No',
    total_amount DECIMAL(10,2) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usn) REFERENCES student(usn)
  );
`);

db.query(`
  CREATE TABLE IF NOT EXISTS complaints (
    complaint_id INT AUTO_INCREMENT PRIMARY KEY,
    student_name VARCHAR(100),
    room_no VARCHAR(20),
    complaint_text TEXT,
    status ENUM('Solved','Unsolved') DEFAULT 'Unsolved',
    date_submitted DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

db.query(`
  CREATE TABLE IF NOT EXISTS visitor_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    visitor_name VARCHAR(100),
    student_usn VARCHAR(50),
    relation VARCHAR(50),
    purpose TEXT,
    check_in DATETIME DEFAULT CURRENT_TIMESTAMP,
    check_out DATETIME NULL,
    FOREIGN KEY (student_usn) REFERENCES student(usn)
  );
`);

db.query(`
  CREATE TABLE IF NOT EXISTS rooms (
    room_id INT AUTO_INCREMENT PRIMARY KEY,
    room_no VARCHAR(20) UNIQUE,
    capacity INT DEFAULT 4,
    occupied INT DEFAULT 0,
    status ENUM('Vacant','Occupied') DEFAULT 'Vacant'
  );
`);

db.query(`
  CREATE TABLE IF NOT EXISTS room_allocation (
    allocation_id INT AUTO_INCREMENT PRIMARY KEY,
    usn VARCHAR(50),
    room_no VARCHAR(20),
    allocated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usn) REFERENCES student(usn),
    FOREIGN KEY (room_no) REFERENCES rooms(room_no)
  );
`);

db.query(`
  CREATE TABLE IF NOT EXISTS student_login (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (email) REFERENCES student(email)
  );
`);

// ======================================================
// EMAIL SERVICE
// ======================================================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "unknownweb017@gmail.com",
    pass: "uzhn gbjg adut trmu",
  },
});

// ======================================================
// EMAIL BROADCAST (SendEmailPage)
// ======================================================

// Send email to ALL students
app.post("/send_email_all", (req, res) => {
  const { subject, message } = req.body;

  if (!subject || !message) {
    return res.status(400).json({ message: "Subject & message required" });
  }

  const query = "SELECT email FROM student WHERE email IS NOT NULL AND email <> ''";

  db.query(query, async (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    const emails = results.map((r) => r.email);

    if (emails.length === 0)
      return res.json({ message: "No emails found" });

    try {
      await transporter.sendMail({
        from: '"Hostel Admin" <unknownweb017@gmail.com>',
        to: emails,
        subject,
        text: message,
      });

      res.json({ message: "Emails sent successfully" });
    } catch (error) {
      res.status(500).json({ message: "Sending failed" });
    }
  });
});

// Send email to UNPAID students
app.post("/send_email_unpaid", (req, res) => {
  const query = `
    SELECT email FROM student s
    LEFT JOIN Fees f ON s.usn = f.usn
    WHERE f.fees_paid = 'No' OR f.fees_paid IS NULL
  `;

  db.query(query, async (err, r) => {
    if (err) return res.status(500).json({ message: "Database error" });

    const unpaid = r.map((x) => x.email);

    if (unpaid.length === 0)
      return res.json({ message: "All students paid!" });

    try {
      await transporter.sendMail({
        from: '"Hostel Admin" <unknownweb017@gmail.com>',
        to: unpaid,
        subject: "Hostel Fee Reminder",
        text: "Please pay your hostel fees.",
      });

      res.json({ message: "Reminders sent" });
    } catch (error) {
      res.status(500).json({ message: "Email error" });
    }
  });
});

// ======================================================
// UPDATED ADD STUDENT (FIXED FOR REGISTER PAGE)
// ======================================================
app.post("/add_student", (req, res) => {
  const { name, usn, address, email, phone } = req.body;

  const q = `
    INSERT INTO student (name, usn, address, email, phone) 
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(q, [name, usn, address, email, phone], (err) => {
    if (err) {
      console.error("❌ INSERT ERROR:", err);

      if (err.code === "ER_DUP_ENTRY") {
        return res
          .status(400)
          .json({ message: "USN or Email already exists" });
      }

      return res
        .status(500)
        .json({ message: "Database error while adding student" });
    }

    console.log("✅ Student Added:", usn);
    res.json({ message: "Student added successfully" });
  });
});

// ======================================================
// STUDENT SIGNUP
// ======================================================
app.post("/student/signup", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Email & password required" });

  db.query("SELECT * FROM student WHERE email = ?", [email], async (err, s) => {
    if (err) return res.status(500).json({ message: "DB error" });

    if (s.length === 0)
      return res.status(404).json({ message: "Email not registered as student" });

    db.query("SELECT * FROM student_login WHERE email = ?", [email], async (err2, u) => {
      if (u.length > 0)
        return res.status(400).json({ message: "Account already exists" });

      const hashed = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO student_login (email, password) VALUES (?, ?)",
        [email, hashed],
        () => res.json({ message: "Account created successfully" })
      );
    });
  });
});

// ======================================================
// STUDENT LOGIN
// ======================================================
app.post("/student/login", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM student_login WHERE email = ?", [email], async (err, u) => {
    if (u.length === 0)
      return res.status(404).json({ message: "Account not found" });

    const match = await bcrypt.compare(password, u[0].password);

    if (!match)
      return res.status(400).json({ message: "Incorrect password" });

    res.json({ message: "Login successful" });
  });
});

// ======================================================
// GET STUDENT BY USN
// ======================================================
app.get("/student/:usn", (req, res) => {
  const q = `
    SELECT s.*, f.fees_paid, f.total_amount
    FROM student s 
    LEFT JOIN Fees f ON s.usn = f.usn
    WHERE s.usn = ?
  `;

  db.query(q, [req.params.usn], (err, r) => {
    if (r.length === 0)
      return res.status(404).json({ message: "Student not found" });

    res.json(r[0]);
  });
});

// ======================================================
// FEES
// ======================================================
app.put("/student/:usn/fees", (req, res) => {
  const { fees_paid, total_amount } = req.body;
  const usn = req.params.usn;

  const q = `
    INSERT INTO Fees (usn, fees_paid, total_amount)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE 
      fees_paid = VALUES(fees_paid),
      total_amount = VALUES(total_amount)
  `;

  db.query(q, [usn, fees_paid, total_amount || 0], () => {
    db.query("SELECT * FROM student WHERE usn=?", [usn], async (e2, s) => {
      if (fees_paid === "Yes") {
        await transporter.sendMail({
          from: '"Hostel Admin" <unknownweb017@gmail.com>',
          to: s[0].email,
          subject: "Hostel Fee Payment Successful",
          text: `Hi ${s[0].name}, Your hostel fee of ₹${total_amount} has been paid successfully.`,
        });
      }
      res.json({ message: "Fees updated" });
    });
  });
});

// ======================================================
// COMPLAINTS
// ======================================================
app.post("/add_complaint", (req, res) => {
  const { student_name, room_no, complaint_text } = req.body;

  db.query(
    "INSERT INTO complaints (student_name, room_no, complaint_text) VALUES (?, ?, ?)",
    [student_name, room_no, complaint_text]
  );

  res.json({ message: "Complaint added" });
});

app.get("/complaints/count", (req, res) => {
  db.query(
    "SELECT COUNT(*) AS count FROM complaints WHERE status='Unsolved'",
    (err, r) => res.json({ count: r[0].count })
  );
});

app.get("/get_complaints", (req, res) => {
  db.query(
    "SELECT * FROM complaints ORDER BY status='Solved', date_submitted DESC",
    (err, r) => res.json(r)
  );
});

app.put("/complaints/:id/status", (req, res) => {
  db.query(
    "UPDATE complaints SET status=? WHERE complaint_id=?",
    [req.body.status, req.params.id]
  );
  res.json({ message: "Status updated" });
});

app.delete("/complaints/:id", (req, res) => {
  db.query("DELETE FROM complaints WHERE complaint_id=?", [req.params.id]);
  res.json({ message: "Complaint deleted" });
});

// ======================================================
// VISITOR LOG
// ======================================================
app.post("/add_visitor", (req, res) => {
  const { visitor_name, student_usn, relation, purpose } = req.body;

  db.query(
    "INSERT INTO visitor_log (visitor_name, student_usn, relation, purpose) VALUES (?, ?, ?, ?)",
    [visitor_name, student_usn, relation, purpose],
    (err) => {
      if (err) return res.status(500).json({ message: "Error saving visitor" });
      res.json({ message: "Visitor added" });
    }
  );
});

app.get("/get_visitors", (req, res) => {
  db.query(
    "SELECT * FROM visitor_log ORDER BY check_in DESC",
    (err, rows) => res.json(rows)
  );
});

app.put("/visitor/:id/checkout", (req, res) => {
  db.query("UPDATE visitor_log SET check_out=NOW() WHERE id=?", [req.params.id]);
  res.json({ message: "Checked out" });
});

// ======================================================
// ROOMS
// ======================================================
app.post("/rooms", (req, res) => {
  const { room_no, capacity } = req.body;

  db.query(
    "INSERT INTO rooms (room_no, capacity) VALUES (?, ?)",
    [room_no, capacity],
    (err) => {
      if (err)
        return res.status(400).json({ message: "Room already exists" });

      res.json({ message: "Room added" });
    }
  );
});

app.get("/rooms", (req, res) => {
  db.query("SELECT * FROM rooms ORDER BY room_no", (err, r) => res.json(r));
});

// Auto-create room if not exists
app.post("/allocate", (req, res) => {
  const { usn, room_no } = req.body;

  db.query("SELECT * FROM rooms WHERE room_no=?", [room_no], (err, r) => {
    if (r.length === 0) {
      db.query(
        "INSERT INTO rooms (room_no, capacity, occupied, status) VALUES (?, 4, 0, 'Vacant')",
        [room_no],
        () => allocate()
      );
    } else allocate();

    function allocate() {
      db.query("SELECT * FROM rooms WHERE room_no=?", [room_no], (err2, room) => {
        const rm = room[0];

        if (rm.occupied >= rm.capacity)
          return res.status(400).json({ message: "Room full" });

        db.query(
          "INSERT INTO room_allocation (usn, room_no) VALUES (?, ?)",
          [usn, room_no],
          () => {
            db.query(
              "UPDATE rooms SET occupied = occupied + 1 WHERE room_no=?",
              [room_no]
            );
            res.json({ message: "Room allocated successfully" });
          }
        );
      });
    }
  });
});

app.get("/allocations", (req, res) => {
  db.query(
    `
    SELECT a.*, s.name 
    FROM room_allocation a
    JOIN student s ON a.usn = s.usn
    ORDER BY a.room_no`,
    (err, r) => res.json(r)
  );
});

// ======================================================
// SEARCH STUDENT
// ======================================================
app.get("/search_student", (req, res) => {
  const { query } = req.query;

  db.query(
    `
    SELECT s.*, f.fees_paid, f.total_amount, 
      (SELECT room_no FROM room_allocation WHERE usn=s.usn LIMIT 1) AS room_no
    FROM student s 
    LEFT JOIN Fees f ON s.usn = f.usn
    WHERE s.usn LIKE ? OR s.name LIKE ?
    `,
    [`%${query}%`, `%${query}%`],
    (err, r) => res.json(r)
  );
});

// ======================================================
// START SERVER
// ======================================================
app.listen(5000, () =>
  console.log("🚀 Server running on http://localhost:5000")
);

app.get("/all_students", (req, res) => {
  const q = `
    SELECT s.*, 
      (SELECT room_no FROM room_allocation WHERE usn = s.usn LIMIT 1) AS room_no
    FROM student s
    ORDER BY s.usn
  `;
  db.query(q, (err, result) => res.json(result));
});

app.delete("/student/:usn", (req, res) => {
  db.query("DELETE FROM student WHERE usn=?", [req.params.usn], () => {
    res.json({ message: "Student deleted" });
  });
});
