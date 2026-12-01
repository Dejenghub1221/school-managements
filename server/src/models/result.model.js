import { pool } from '../config/db.js';

export const ResultModel = {
  async findByExam(examId) {
    const { rows } = await pool.query(
      `SELECT r.*, s.name as student_name, s.roll as student_roll, s.class as student_class
       FROM results r
       LEFT JOIN students s ON s.id = r.student_id
       WHERE r.exam_id = $1
       ORDER BY s.name ASC`,
      [examId]
    );
    return rows;
  },

  async findByStudent(studentId) {
    const { rows } = await pool.query(
      `SELECT r.*, e.name as exam_name, e.subject, e.total_marks
       FROM results r
       LEFT JOIN exams e ON e.id = r.exam_id
       WHERE r.student_id = $1`,
      [studentId]
    );
    return rows;
  },

  async upsert({ student_id, exam_id, marks_obtained, grade, remarks }) {
    const { rows } = await pool.query(
      `INSERT INTO results (student_id, exam_id, marks_obtained, grade, remarks)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (student_id, exam_id)
       DO UPDATE SET marks_obtained = EXCLUDED.marks_obtained,
                     grade = EXCLUDED.grade,
                     remarks = EXCLUDED.remarks
       RETURNING *`,
      [student_id, exam_id, marks_obtained, grade, remarks || '']
    );
    return rows[0];
  }
};

export default ResultModel;

