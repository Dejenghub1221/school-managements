import { PaymentService } from '../services/payment.service.js';
import { PaymentModel } from '../models/payment.model.js';

export const PaymentController = {
  async getAll(req, res, next) {
    try {
      const payments = await PaymentModel.findAll();
      res.json(payments);
    } catch (err) { next(err); }
  },

  async recordPayment(req, res, next) {
    try {
      const { studentId, amount, paymentMethod, referenceCode, receivedBy, notes } = req.body || {};
      const result = await PaymentService.recordSubsequentPayment({
        studentId,
        amount,
        paymentMethod,
        referenceCode,
        receivedBy: receivedBy || req.user?.name || 'Cashier',
        notes
      });
      res.status(201).json(result);
    } catch (err) { next(err); }
  },

  async getReceipt(req, res, next) {
    try {
      const receipt = await PaymentModel.getReceiptDetails(req.params.id);
      if (!receipt) return res.status(404).json({ error: 'Receipt not found' });
      res.json(receipt);
    } catch (err) { next(err); }
  }
};

export default PaymentController;

