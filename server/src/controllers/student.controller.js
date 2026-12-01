import { pool } from '../config/db.js';
import { StudentService } from '../services/student.service.js';
import { PaymentService } from '../services/payment.service.js';
import { StudentModel } from '../models/student.model.js';

export const StudentController = {
  async getAll(req, res, next) {
    try {
      const { cls, search, limit, offset } = req.query;
      const students = await StudentModel.findAll({ cls, search, limit, offset });
      res.json(students);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const student = await StudentModel.findById(req.params.id);
      if (!student) return res.status(404).json({ error: 'Student not found' });
      res.json(student);
    } catch (err) { next(err); }
  },

  async registerWithFee(req, res, next) {
    try {
      const { student: studentData, payment: paymentData } = req.body || {};
      if (!studentData) return res.status(400).json({ error: 'Student data is required.' });

      const result = await StudentService.registerWithFee({
        studentData,
        paymentData: paymentData || {},
        user: req.user
      });
      res.status(201).json(result);
    } catch (err) { next(err); }
  },

  async getFeeStructure(req, res, next) {
    try {
      const { classId } = req.query;
      const structure = await PaymentService.calculateRequiredFee(classId);
      res.json(structure);
    } catch (err) { next(err); }
  },

  async getPayments(req, res, next) {
    try {
      const payments = await StudentModel.getPayments(req.params.id);
      res.json(payments);
    } catch (err) { next(err); }
  }
};

export default StudentController;

