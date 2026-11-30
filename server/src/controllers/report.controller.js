import { ReportService } from '../services/report.service.js';

export const ReportController = {
  async getStudentReport(req, res, next) {
    try {
      const report = await ReportService.getStudentReportCard(req.params.studentId);
      res.json(report);
    } catch (err) { next(err); }
  }
};

export default ReportController;

