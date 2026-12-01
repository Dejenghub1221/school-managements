const PM = {
  teacher: { dashboard: 'r', teacherApp: 'w', students: 'r', teachers: 'r', classes: 'r', subjects: 'r', attendance: 'w', exams: 'w', assignments: 'w', parents: 'r', timetable: 'r', library: 'r', reports: 'r', lms: 'w' },
  student: { dashboard: 'r', studentApp: 'w', students: 'r', classes: 'r', subjects: 'r', exams: 'r', assignments: 'r', timetable: 'r', library: 'r', fees: 'r', attendance: 'r', lms: 'w' },
  parent:  { dashboard: 'r', familyPortal: 'w', parentApp: 'w', students: 'r', classes: 'r', subjects: 'r', exams: 'r', assignments: 'r', timetable: 'r', fees: 'r', attendance: 'r', lms: 'r' },
};

export const perm = (role, k) => (role === 'admin' ? 'w' : PM[role]?.[k] || '');

export const allow = (key, need = 'r') => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Sign in required.' });
  const p = perm(req.user.role, key);
  if (!p || (need === 'w' && p !== 'w')) {
    return res.status(403).json({ error: "Your role can't do that." });
  }
  next();
};

export const requireRole = (roles = []) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Sign in required.' });
  const allowed = Array.isArray(roles) ? roles : [roles];
  if (!allowed.includes(req.user.role)) {
    return res.status(403).json({ error: 'Access denied for this role.' });
  }
  next();
};

export default { allow, requireRole, perm };

