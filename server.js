const express = require('express');
const pool = require('./db');

const app = express();
app.use(express.json());

/* ===================== FRANCHISE ===================== */
app.post('/api/franchise', async (req, res) => {
  const { name } = req.body;
  const result = await pool.query(
    'INSERT INTO franchise (name) VALUES ($1) RETURNING *',
    [name]
  );
  res.json(result.rows[0]);
});

/* ===================== INSTITUTE ===================== */
app.post('/api/institute', async (req, res) => {
  const { name, franchise_id } = req.body;
  const result = await pool.query(
    'INSERT INTO institute (name, franchise_id) VALUES ($1,$2) RETURNING *',
    [name, franchise_id]
  );
  res.json(result.rows[0]);
});

/* ===================== COURSE ===================== */
app.post('/api/course', async (req, res) => {
  const { name, institute_id } = req.body;
  const result = await pool.query(
    'INSERT INTO course (name, institute_id) VALUES ($1,$2) RETURNING *',
    [name, institute_id]
  );
  res.json(result.rows[0]);
});

/* ===================== SUBJECT ===================== */
app.post('/api/subject', async (req, res) => {
  const { name, course_id } = req.body;
  const result = await pool.query(
    'INSERT INTO subject (name, course_id) VALUES ($1,$2) RETURNING *',
    [name, course_id]
  );
  res.json(result.rows[0]);
});

/* ===================== STUDENT ===================== */
app.post('/api/student', async (req, res) => {
  const {
    name,
    parent_name,
    franchise_id,
    institute_id,
    course_id,
    class: studentClass,
    section,
  } = req.body;

  const result = await pool.query(
    `INSERT INTO student
     (name,parent_name,franchise_id,institute_id,course_id,class,section)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [
      name,
      parent_name,
      franchise_id,
      institute_id,
      course_id,
      studentClass,
      section,
    ]
  );

  res.json(result.rows[0]);
});

/* ============ STUDENT ↔ SUBJECT (MANY TO MANY) ============ */
app.post('/api/student-subject', async (req, res) => {
  const { student_id, subject_id } = req.body;

  await pool.query(
    'INSERT INTO student_subject (student_id, subject_id) VALUES ($1,$2)',
    [student_id, subject_id]
  );

  res.json({ message: 'Subject assigned to student' });
});

/* ===================== GET STUDENT WITH SUBJECT ===================== */
app.get('/api/students', async (req, res) => {
  const result = await pool.query(`
    SELECT
      s.id,
      s.name,
      s.parent_name,
      s.class,
      s.section,
      f.name AS franchise,
      i.name AS institute,
      c.name AS course,
      ARRAY_AGG(sub.name) AS subjects
    FROM student s
    JOIN franchise f ON s.franchise_id = f.id
    JOIN institute i ON s.institute_id = i.id
    JOIN course c ON s.course_id = c.id
    LEFT JOIN student_subject ss ON s.id = ss.student_id
    LEFT JOIN subject sub ON ss.subject_id = sub.id
    GROUP BY s.id, f.name, i.name, c.name
    ORDER BY s.id
  `);

  res.json(result.rows);
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log('Server started on port 3000');
});
