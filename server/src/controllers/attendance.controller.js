import { AttendanceModel } from '../models/attendance.model.js';

export const AttendanceController = {
  async getAttendance(req, res, next) {
    try {
      const { class: cls, date } = req.query;
      const records = await AttendanceModel.find({ cls, date });
      res.json(records);
    } catch (err) { next(err); }
  },

  async markAttendance(req, res, next) {
    try {
      const { student_id, class: cls, date, status, notes } = req.body || {};
      const record = await AttendanceModel.mark({ student_id, class: cls, date, status, notes });
      res.json(record);
    } catch (err) { next(err); }
  }
};

export default AttendanceController;

