import { TeacherModel } from '../models/teacher.model.js';

export const TeacherController = {
  async getAll(req, res, next) {
    try {
      const { search } = req.query;
      const teachers = await TeacherModel.findAll({ search });
      res.json(teachers);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const teacher = await TeacherModel.findById(req.params.id);
      if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
      res.json(teacher);
    } catch (err) { next(err); }
  }
};

export default TeacherController;

