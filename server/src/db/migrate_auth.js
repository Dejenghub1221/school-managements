import { pool } from './index.js';

export async function migrateAuthSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student', 'parent')),
      name TEXT NOT NULL,
      teacher_id TEXT REFERENCES public.teachers(id) ON DELETE SET NULL,
      student_id TEXT REFERENCES public.students(id) ON DELETE SET NULL,
      parent_id TEXT REFERENCES public.parents(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  console.log('✅ Authentication schema verified in database.');
}
