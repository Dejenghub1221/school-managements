import 'dotenv/config';
import { app } from './app.js';
import { pool } from './db/index.js';
import { env } from './config/env.js';
import { migrateAuthSchema } from './db/migrate_auth.js';
import { migrateProfileSchema } from './db/migrate_profile.js';
import { migrateLmsSchema } from './db/migrate_lms.js';
import { migrateUserSecuritySchema } from './db/migrate_user_security.js';
import { migrateFeeApprovalSchema } from './db/migrate_fee_approval.js';
import { migrateRegistrationPaymentSchema } from './db/migrate_registration_payment.js';

const PORT = env.PORT || 4000;

export async function startServer() {
  try {
    await pool.query('SELECT 1');
    console.log('✅  Database connected.');

    // Run schema migrations
    await migrateAuthSchema();
    await migrateProfileSchema();
    await migrateLmsSchema();
    await migrateUserSecuritySchema();
    await migrateFeeApprovalSchema();
    await migrateRegistrationPaymentSchema();

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀  App on http://localhost:${PORT}`);
    });

    process.on('SIGTERM', () => server.close());
    process.on('SIGINT', () => server.close());

    return server;
  } catch (err) {
    console.error('❌  Database connection failed:', err.message);
    process.exit(1);
  }
}

// Start when executed directly
startServer();

export default app;

