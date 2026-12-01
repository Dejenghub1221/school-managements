import express from 'express';
import { auth } from '../API/auth.js';
import { setupCrud } from './crud.js';
import authRoutes from './auth.routes.js';
import studentsRouter from './students.js';
import paymentsRouter from './payments.js';
import statsRouter from './stats.js';
import attendanceRouter from './attendance.js';
import resultsRouter from './results.js';
import timetableRouter from './timetable.js';
import reportsRouter from './reports.js';
import settingsRouter from './settings.js';
import classesListRouter from './classesList.js';
import featuresRouter from './features.js';
import profileRouter from './profile.js';
import lmsRouter from './lms.js';
import parentAppRouter from './parentApp.js';
import studentAppRouter from './studentApp.js';
import teacherAppRouter from './teacherApp.js';

export function createApiRouter() {
  const router = express.Router();

  // Public Auth & Health routes
  router.use('/', authRoutes);

  // Protected feature routes
  router.use('/students', auth, studentsRouter);
  router.use('/payments', auth, paymentsRouter);
  router.use('/attendance', auth, attendanceRouter);
  router.use('/results', auth, resultsRouter);
  router.use('/timetable', auth, timetableRouter);
  router.use('/reports', auth, reportsRouter);
  router.use('/settings', settingsRouter);
  router.use('/classes-list', auth, classesListRouter);
  router.use('/profile', auth, profileRouter);
  router.use('/lms', auth, lmsRouter);
  router.use('/parent-app', auth, parentAppRouter);
  router.use('/student-app', auth, studentAppRouter);
  router.use('/teacher-app', auth, teacherAppRouter);

  // Mount stats and features under base router
  router.use('/', auth, statsRouter);
  router.use('/', auth, featuresRouter);

  return router;
}

export function setupRoutes(app) {
  // Setup generic dynamic CRUD routes
  setupCrud(app);

  const apiRouter = createApiRouter();

  // Mount under both /api and /api/v1 for complete backwards & forwards compatibility
  app.use('/api', apiRouter);
  app.use('/api/v1', apiRouter);
}

export default setupRoutes;

