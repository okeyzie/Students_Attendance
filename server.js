const express = require("express");
const PORT = 1000;
const uuid = require("uuid").v4;
const mysql = require("mysql2");

const app = express();
app.use(express.json());

// DATABASE CONNECTION
const database = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",
  database: "students_db"
});

database.connect((error) => {
  if (error) {
    console.log("Error connecting to database", error.message);
  } else {
    console.log("Database connected successfully");
  }
});

// CREATE STUDENTS TABLE
database.query(
  `CREATE TABLE IF NOT EXISTS students(
    id VARCHAR(255) PRIMARY KEY NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    student_class VARCHAR(255) NOT NULL,
    age INT(255) NOT NULL,
    classteacher VARCHAR(255) NOT NULL,
    sex ENUM('male','female') NOT NULL
    
  )`,
  (error) => {
    if (error) {
      console.log("Error creating students table", error.message);
    } else {
      console.log("Students table ready");
    }
  }
);

// CREATE ATTENDANCE TABLE
database.query(
  `CREATE TABLE IF NOT EXISTS attendance(
    id VARCHAR(255) PRIMARY KEY NOT NULL,
    present BOOLEAN NOT NULL,
    absent BOOLEAN NOT NULL,
    date VARCHAR(255)NOT NULL,
    week INT NOT NULL,
    student_id VARCHAR(255) NOT NULL,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
  )`,
  (error) => {
    if (error) {
      console.log("Error creating attendance table", error.message);
    } else {
      console.log("attendance table ready");
    }
  }
);

// Add a student
app.post("/student", (req, res) => {
  const { full_name, student_class , age, classteacher,sex  } = req.body;

  database.query(`INSERT INTO students(id, full_name, student_class, age, classteacher, sex ) VALUES (?,?,?,?,?,?)`, 
  [uuid(), full_name, student_class, age, classteacher, sex], (error, data) => {
    if (error) {
      res.status(500).json({ message: "Error creating student", error: err.message });
    } else {
      res.status(200).json({
        message: "Student created successfully",
        data: data,
      });
    }
  });
});

// Get all students information
app.get("/students", (req, res) => {
  database.query(`SELECT * FROM students`, (error, data) => {
    if (err) {
      res.status(500).json({ message: "Error getting all students", error: err.message });
    } else {
      res.status(200).json({
        message: "All students",
        data: data,
      });
    }
  });
});

// Get a single student by ID
app.get("/student/:id", (req, res) => {
  const { id } = req.params;

  database.query('SELECT * FROM students WHERE id = ?', [id], (error, row) => {
    if (error) {
      res.status(500).json({ message: "Error fetching student", error: err.message });
    } else if (row.length === 0) {
      res.status(404).json({ message: `Student with ID: ${id} not found `});
    } else {
      res.status(200).json({ message: "Student found", data: row[0] });
    }
  });
});

// Update a student's information 
app.put("/student/:id", (req, res) => {
  const { id } = req.params;
  const { student_class, sex, full_name , classteacher, age} = req.body;

  database.query(`UPDATE students SET  = ?, age = ?, student_class = ?, sex = ?,full_name = ?, classteacher = ?,WHERE id = ?`, 
  [student_class, sex, full_name, classteacher, age, id], (error, row) => {
    if (error) {
      res.status(500).json({ message: "Error updating student", error: err.message });
    } else if (row.affectedRows === 0) {
      res.status(404).json({ message: `Student with ID: ${id} not found `});
    } else {
      res.status(200).json({ message: "Student updated successfully" });
    }
  });
});

// Delete a student information 
app.delete("/student/:id", (req, res) => {
  const { id } = req.params;

  database.query('DELETE FROM students WHERE id = ?', [id], (error, result) => {
    if (error) {
      res.status(500).json({ message: "Error deleting student", error: err.message });
    } else if (result.affectedRows === 0) {
      res.status(404).json({ message: `Student with ID: ${id} not found` });
    } else {
      res.status(200).json({ message: "Student deleted successfully" });
    }
  });
});

// database.query(
//   "ALTER TABLE scores DROP FOREIGN KEY scores_ibfk_1",
//   (error, result) => {
//     if (error) {
//       console.error("Error dropping foreign key:", error.message);
//     } else {
//       console.log("Foreign key dropped successfully:", result);
//     }
//   }
// );


// Add a attendance
app.post("/attendance", (req, res) => {
  const { present, absent, date, week, student_id } = req.body;

  // First check if student exists
  database.query("SELECT id FROM students WHERE id = ?", [student_id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.length === 0) {
      return res.status(400).json({ message: "Student ID not found" });
    }

    // If student exists, insert attendance
    database.query(
      `INSERT INTO attendance (id, present, absent, date, week, student_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [uuid(), present, absent, date, week, student_id],
      (error, data) => {
        if (error) {
          res.status(500).json({ message: "Error inserting Attendance", error: error.message });
        } else {
          res.status(200).json({ message: "Attendance inserted successfully", data });
        }
      }
    );
  });
});


//Get all attendance/present
app.get("/attendance/:id", (req, res) => {
  const { id } = req.params;

  database.query('SELECT * FROM attendance WHERE present = ?', [id], (error, row) => {
    if (error) {
      res.status(500).json({ message: "Error fetching attendance", error: err.message });
    } else if (row.length === 0) {
      res.status(404).json({ message: `Attendance with ID: ${id} not found `});
    } else {
      res.status(200).json({ message: "Attendance found", data: row[0] });
    }
  });
});
// Update a attendance
app.put("/attendance/:id", (req, res) => {
  const { id } = req.params;
  const { present, absent, date, week } = req.body;

  database.query(
    `UPDATE attendance SET present = ?, absent = ?, date = ?, week = ? WHERE id = ?`,
    [present, absent, date, week, id],
    (error, row) => {
      if (error) {
        res.status(500).json({ message: "Error updating attendance", error: err.message });
      } else if (row.affectedRows === 0) {
        res.status(404).json({ message: `Attendance with ID: ${id} not found `});
      } else {
        res.status(200).json({ message: "Attendance updated successfully" });
      }
    }
  );
}); 

// get present students
app.get("/present", (req, res) => {
  database.query(`SELECT * FROM attendance WHERE present IS NOT NULL`, (error, data) => {
    if (error) {
      res.status(500).json({ message: "Error getting present students", error: error.message });
    } else {
      res.status(200).json({
        message: "Present students",
        data: data,
      });
    }
  });
});

// get absent students
app.get("/absent", (req, res) => {
  database.query(`SELECT * FROM attendance WHERE absent IS NOT NULL`, (error, data) => {
    if (error) {
      res.status(500).json({ message: "Error getting absent students", error: error.message });
    } else {
      res.status(200).json({
        message: "Absent students",
        data: data,
      });
    }
  });
});

//join atendance present in a week
app.get("/attendance/present/week/:week", (req, res) => {
  const { week } = req.params;

  database.query(`SELECT * FROM attendance WHERE week = ? AND present IS NOT NULL`, [week], (error, data) => {
    if (error) {
      res.status(500).json({ message: "Error getting present attendance for the week", error: error.message });
    } else {
      res.status(200).json({
        message: `Present attendance for week ${week}`,
        data: data,
      });
    }
  });
});

// join attendance absent in a week for all students
app.get("/attendance/absent/week/:week", (req, res) => {
  const { week } = req.params;

  database.query(`SELECT * FROM attendance WHERE week = ? AND absent IS NOT NULL`, [week], (error, data) => {
    if (error) {
      res.status(500).json({ message: "Error getting absent attendance for the week", error: error.message });
    } else {
      res.status(200).json({
        message: `Absent attendance for week ${week}`,
        data: data,
      });
    }
  });
});






app.listen(PORT, () => {
  console.log(`Server running on PORT:${PORT}`);
});