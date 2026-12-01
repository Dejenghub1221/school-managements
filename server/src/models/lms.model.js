import { pool } from '../config/db.js';

export const LmsModel = {
  async getCourses({ teacherId, studentCls } = {}) {
    let query = 'SELECT * FROM lms_courses WHERE 1=1';
    const params = [];
    if (teacherId) {
      params.push(teacherId);
      query += ` AND teacher_id = $${params.length}`;
    }
    if (studentCls) {
      params.push(studentCls);
      query += ` AND (class = $${params.length} OR class = 'All')`;
    }
    query += ' ORDER BY created_at DESC';
    const { rows } = await pool.query(query, params);
    return rows;
  },

  async getModules(courseId) {
    const { rows } = await pool.query(
      'SELECT * FROM lms_modules WHERE course_id = $1 ORDER BY order_index ASC',
      [courseId]
    );
    return rows;
  },

  async getAssignments({ courseId } = {}) {
    let query = 'SELECT * FROM lms_assignments WHERE 1=1';
    const params = [];
    if (courseId) {
      params.push(courseId);
      query += ` AND course_id = $${params.length}`;
    }
    query += ' ORDER BY due_date ASC';
    const { rows } = await pool.query(query, params);
    return rows;
  }
};

export default LmsModel;

