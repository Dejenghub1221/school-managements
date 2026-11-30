import { pool } from '../config/db.js';

export const ReportService = {
  async getStudentReportCard(studentId) {
    const { rows: studentRows } = await pool.query('SELECT * FROM students WHERE id = $1', [studentId]);
    const student = studentRows[0];
    if (!student) throw new Error('Student not found');

    const { rows: results } = await pool.query(
      `SELECT r.*, e.name as exam_name, e.subject, e.total_marks
       FROM results r
       LEFT JOIN exams e ON e.id = r.exam_id
       WHERE r.student_id = $1`,
      [studentId]
    );

    const { rows: attendance } = await pool.query(
      'SELECT status, count(*) FROM attendance WHERE student_id = $1 GROUP BY status',
      [studentId]
    );

    const { rows: fees } = await pool.query(
      'SELECT * FROM fees WHERE student_id = $1',
      [studentId]
    );

    return {
      student,
      results,
      attendanceSummary: attendance,
      feeSummary: fees[0] || null
    };
  }
};

export default ReportService;

