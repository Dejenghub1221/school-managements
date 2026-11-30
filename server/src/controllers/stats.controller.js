import { pool } from '../config/db.js';

export const StatsController = {
  async getStats(req, res, next) {
    try {
      const [studentsCount, teachersCount, classesCount] = await Promise.all([
        pool.query('SELECT count(*) FROM students'),
        pool.query('SELECT count(*) FROM teachers'),
        pool.query('SELECT count(*) FROM classes')
      ]);

      res.json({
        students: Number(studentsCount.rows[0]?.count || 0),
        teachers: Number(teachersCount.rows[0]?.count || 0),
        classes: Number(classesCount.rows[0]?.count || 0)
      });
    } catch (err) { next(err); }
  }
};

export default StatsController;

