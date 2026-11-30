import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { pool } from '../db/index.js';

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

// 'r' = view, 'w' = view and change. Admin gets 'w' everywhere.
const PM = {
  teacher: { dashboard: 'r', teacherApp: 'w', students: 'r', teachers: 'r', classes: 'r', subjects: 'r', attendance: 'w', exams: 'w', assignments: 'w', parents: 'r', timetable: 'r', library: 'r', reports: 'r', lms: 'w' },
  student: { dashboard: 'r', studentApp: 'w', students: 'r', classes: 'r', subjects: 'r', exams: 'r', assignments: 'r', timetable: 'r', library: 'r', fees: 'r', attendance: 'r', lms: 'w' },
  parent:  { dashboard: 'r', familyPortal: 'w', parentApp: 'w', students: 'r', classes: 'r', subjects: 'r', exams: 'r', assignments: 'r', timetable: 'r', fees: 'r', attendance: 'r', lms: 'r' },
};
const KEYS = ['dashboard','students','teachers','classes','subjects','attendance','exams','assignments','fees','parents','timetable','library','reports','settings','lms','parentApp','familyPortal','studentApp','teacherApp'];
export const perm = (role, k) => (role === 'admin' ? 'w' : PM[role]?.[k] || '');
export const permissions = role => Object.fromEntries(KEYS.map(k => [k, perm(role, k)]).filter(([, v]) => v));

const hash = bcrypt.hashSync(process.env.DEMO_PASSWORD || 'school123', 8);
const USERS = [
  { username: 'admin',   role: 'admin',   name: 'Administrator', email: 'admin@school.com', phone: '+251 91 123 4567' },
  { username: 'teacher', role: 'teacher', name: 'Ms. Alemu',     teacherId: 'T01', email: 'alemu@school.com', phone: '+251 93 814 6792' },
  { username: 'student', role: 'student', name: 'Dejenie Abebe', studentId: 'S1034', email: 'student@school.com', phone: '+251 96 554 4881' },
  { username: 'parent',  role: 'parent',  name: 'Abebe',         parentId: 'P23', email: 'parent23@school.com', phone: '+251 99 848 2865' },
];

const TOKEN_VERSION = 2;

export async function login(req, res) {
  try {
    const { username, password } = req.body || {};
    if (!username) return res.status(400).json({ error: 'Username required.' });

    let user = null;

    // First, look up user in the real database `users` table
    const { rows: dbUsers } = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (dbUsers.length) {
      const u = dbUsers[0];
      if (bcrypt.compareSync(String(password || ''), u.password_hash)) {
        if (u.del_flg === 'Y') {
          return res.status(403).json({
            error: `User account "@${u.username}" has been deleted (del_flg: Y). Access is prohibited.`,
            accountDeleted: true
          });
        }
        if (u.is_active === false) {
          return res.status(403).json({
            error: `Account "@${u.username}" has been disabled. ${u.disabled_reason ? `Reason: ${u.disabled_reason}. ` : ''}Please contact the school administrator.`,
            accountDisabled: true
          });
        }
        let teacherId = u.teacher_id;
        if (!teacherId && u.role === 'teacher') {
          if (u.username === 'teacher') teacherId = 'T01';
          else {
            const { rows: tMatch } = await pool.query(
              'SELECT id FROM teachers WHERE LOWER(name) = LOWER($1) OR LOWER(email) = LOWER($2) LIMIT 1',
              [u.name || '', u.email || '']
            );
            if (tMatch.length) teacherId = tMatch[0].id;
          }
          if (teacherId) {
            pool.query('UPDATE users SET teacher_id = $1 WHERE id = $2', [teacherId, u.id]).catch(() => {});
          }
        }

        user = {
          id: u.id,
          username: u.username,
          role: u.role,
          name: u.name,
          isActive: u.is_active !== false,
          email: u.email || (u.role === 'admin' ? 'admin@school.com' : `${u.username}@school.com`),
          phone: u.phone || '',
          avatar: u.avatar || null,
          bio: u.bio || '',
          address: u.address || '',
          gender: u.gender || '',
          dob: u.dob || '',
          emergencyContact: u.emergency_contact || '',
          emergencyPhone: u.emergency_phone || '',
          teacherId: teacherId || (u.role === 'teacher' && u.username === 'teacher' ? 'T01' : null),
          studentId: u.student_id,
          parentId: u.parent_id,
          passwordStatus: u.password_status || 'Default',
          passwordResetBy: u.password_reset_by || null,
          passwordResetAt: u.password_reset_at || null,
          mustChangePassword: Boolean(u.must_change_password)
        };
      }
    }

    // Fall back to built-in demo USERS ONLY if user does not exist in database
    if (!user && !dbUsers.length) {
      const fallbackUser = USERS.find(u => u.username === username);
      if (fallbackUser && bcrypt.compareSync(String(password || ''), hash)) {
        user = { ...fallbackUser };
      }
    }

    if (!user) {
      return res.status(401).json({ error: 'Wrong username or password.' });
    }

    // If teacher, resolve subject
    if (user.role === 'teacher' && user.teacherId) {
      const { rows: tRows } = await pool.query('SELECT subject FROM teachers WHERE id = $1', [user.teacherId]);
      if (tRows.length) user.subject = tRows[0].subject;
    }

    // Audit log
    await auditLog(user.username, user.role, 'LOGIN', 'users', user.id || user.username, { ip: req.ip });

    res.json({
      token: jwt.sign({ ...user, v: TOKEN_VERSION }, SECRET, { expiresIn: '8h' }),
      user,
      permissions: permissions(user.role)
    });
  } catch (err) {
    console.error('Login request failed:', err);
    res.status(500).json({ error: 'Unable to sign in due to a server error.' });
  }
}

export function auth(req, res, next) {
  try {
    const decoded = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET);
    if (decoded.v !== TOKEN_VERSION) {
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Sign in required.' });
  }
}

export const allow = (key, need = 'r') => (req, res, next) => {
  const p = perm(req.user.role, key);
  if (!p || (need === 'w' && p !== 'w')) return res.status(403).json({ error: "Your role can't do that." });
  next();
};

// Returns array of student IDs the user may see, or null (= all).
export async function ownStudentIds(user) {
  if (user.role === 'student') return user.studentId ? [user.studentId] : [];
  if (user.role === 'parent') {
    const pid = user.parentId;
    if (!pid) return [];
    const { rows } = await pool.query(
      `SELECT DISTINCT student_id AS id FROM student_parents WHERE parent_id = $1
       UNION
       SELECT id FROM students WHERE guardian = $1`,
      [pid]
    );
    return rows.map(r => r.id);
  }
  return null;
}

// Returns array of class names the teacher owns, or null (= all).
export async function myClasses(user) {
  if (user.role === 'teacher') {
    let tid = user.teacherId;
    if (!tid) {
      if (user.username === 'teacher') tid = 'T01';
      else {
        const { rows: uRows } = await pool.query('SELECT teacher_id FROM users WHERE username = $1', [user.username]);
        tid = uRows[0]?.teacher_id;
      }
    }
    if (!tid) return ['7A', '8A', '8B'];
    const { rows } = await pool.query(
      `SELECT unnest(classes) AS cls FROM teachers WHERE id = $1
       UNION
       SELECT cls FROM teaching_assignments WHERE teacher_id = $1`,
      [tid]
    );
    const classes = rows.map(r => r.cls).filter(Boolean);
    return classes.length ? classes : ['7A', '8A', '8B'];
  }
  return null;
}

// Returns teacher's assigned subject
export async function mySubject(user) {
  if (user.role === 'teacher') {
    if (user.subject) return user.subject;
    let tid = user.teacherId || (user.username === 'teacher' ? 'T01' : null);
    if (!tid) return 'Mathematics';
    const { rows } = await pool.query('SELECT subject FROM teachers WHERE id = $1', [tid]);
    return rows[0]?.subject || 'Mathematics';
  }
  return null;
}

// Audit logger helper
export async function auditLog(actorUsername, actorRole, action, targetEntity, targetId, details = {}) {
  try {
    await pool.query(
      `INSERT INTO audit_log (actor_username, actor_role, action, target_entity, target_id, details)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [actorUsername || 'anonymous', actorRole || 'unknown', action, targetEntity, String(targetId || ''), JSON.stringify(details)]
    );
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
}

// ── FORGOT PASSWORD REQUEST (Public) ─────────────────────────────────────────
// Users submit request; only Administrator is authorized to perform password resets
export async function forgotPassword(req, res) {
  try {
    const { username, contactInfo, reason } = req.body || {};
    if (!username || !username.trim()) {
      return res.status(400).json({ error: 'Username or Student/Staff ID is required.' });
    }

    const cleanUsername = username.trim().toLowerCase();

    // Check if user exists in database or demo list
    const { rows } = await pool.query(
      'SELECT id, username, role, name, email, phone, del_flg FROM users WHERE LOWER(username) = $1 LIMIT 1',
      [cleanUsername]
    );

    let userInfo = rows[0];
    if (userInfo && userInfo.del_flg === 'Y') {
      return res.status(400).json({
        error: `Cannot request password reset for deleted user account "@${userInfo.username}".`
      });
    }
    if (!userInfo) {
      const demoUser = USERS.find(u => u.username.toLowerCase() === cleanUsername);
      if (demoUser) {
        userInfo = {
          id: `U_${demoUser.username}`,
          username: demoUser.username,
          role: demoUser.role,
          name: demoUser.name,
          email: demoUser.email,
          phone: demoUser.phone
        };
      }
    }

    if (!userInfo) {
      return res.status(404).json({
        error: `No user account found matching "${username}". Please verify your username with the school office.`
      });
    }

    // Insert into password_reset_requests
    await pool.query(
      `INSERT INTO password_reset_requests (username, role, name, contact_info, reason, status)
       VALUES ($1, $2, $3, $4, $5, 'Pending')`,
      [
        userInfo.username,
        userInfo.role,
        userInfo.name,
        contactInfo || userInfo.phone || userInfo.email || 'Not specified',
        reason || 'User reported forgotten password'
      ]
    );

    // Update user status flag in database if row exists
    await pool.query(
      `UPDATE users SET password_status = 'Reset Requested', updated_at = NOW() WHERE LOWER(username) = $1`,
      [cleanUsername]
    );

    // Audit log
    await auditLog(
      userInfo.username,
      userInfo.role,
      'FORGOT_PASSWORD_REQUEST',
      'password_reset_requests',
      userInfo.username,
      { contactInfo, reason }
    );

    res.json({
      success: true,
      message: 'Password reset request submitted successfully to the School Administrator. For security reasons, only the Administrator can reset user accounts.',
      adminNotice: 'Please contact the School Administration office (admin@school.com or +251 91 123 4567) to receive your new temporary credentials.'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
