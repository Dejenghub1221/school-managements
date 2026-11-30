import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import Dashboard from '../pages/Dashboard.jsx';
import EntityPage from '../pages/EntityPage.jsx';
import Attendance from '../pages/Attendance.jsx';
import Exams from '../pages/Exams.jsx';
import Fees from '../pages/Fees.jsx';
import Timetable from '../pages/Timetable.jsx';
import Reports from '../pages/Reports.jsx';
import Settings from '../pages/Settings.jsx';
import Profile from '../pages/Profile.jsx';
import Lms from '../pages/Lms.jsx';
import ParentApp from '../pages/ParentApp.jsx';
import StudentApp from '../pages/StudentApp.jsx';
import TeacherApp from '../pages/TeacherApp.jsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/teacher-app" element={<ProtectedRoute k="teacherApp"><TeacherApp /></ProtectedRoute>} />
      <Route path="/student-app" element={<ProtectedRoute k="studentApp"><StudentApp /></ProtectedRoute>} />
      <Route path="/family-portal" element={<ProtectedRoute k="familyPortal"><ParentApp /></ProtectedRoute>} />
      <Route path="/parent-app" element={<ProtectedRoute k="familyPortal"><ParentApp /></ProtectedRoute>} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/lms/*" element={<ProtectedRoute k="lms"><Lms /></ProtectedRoute>} />
      <Route path="/students" element={<ProtectedRoute k="students"><EntityPage k="students" /></ProtectedRoute>} />
      <Route path="/teachers" element={<ProtectedRoute k="teachers"><EntityPage k="teachers" /></ProtectedRoute>} />
      <Route path="/classes" element={<ProtectedRoute k="classes"><EntityPage k="classes" /></ProtectedRoute>} />
      <Route path="/subjects" element={<ProtectedRoute k="subjects"><EntityPage k="subjects" /></ProtectedRoute>} />
      <Route path="/attendance" element={<ProtectedRoute k="attendance"><Attendance /></ProtectedRoute>} />
      <Route path="/exams" element={<ProtectedRoute k="exams"><Exams /></ProtectedRoute>} />
      <Route path="/assignments" element={<ProtectedRoute k="assignments"><EntityPage k="assignments" /></ProtectedRoute>} />
      <Route path="/fees" element={<ProtectedRoute k="fees"><Fees /></ProtectedRoute>} />
      <Route path="/parents" element={<ProtectedRoute k="parents"><EntityPage k="parents" /></ProtectedRoute>} />
      <Route path="/timetable" element={<ProtectedRoute k="timetable"><Timetable /></ProtectedRoute>} />
      <Route path="/library" element={<ProtectedRoute k="library"><EntityPage k="library" /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute k="reports"><Reports /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute k="settings"><Settings /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;

