/**
 * One-off: reset the `admin` account's password.
 *
 * Uses DATABASE_URL from the environment, so it works against whichever
 * database that points at (local or the live Azure server). It also clears
 * mustChangePassword and re-activates the account, so the admin can sign in
 * and go straight to the dashboard.
 *
 *   NEW_ADMIN_PASSWORD="admin@1234" node tools/reset-admin.mjs
 *
 * Defaults to "admin@1234" if NEW_ADMIN_PASSWORD is not set.
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const username = process.env.ADMIN_USERNAME || 'admin';
const newPassword = process.env.NEW_ADMIN_PASSWORD || 'admin@1234';

async function main() {
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 10);
  const passwordHash = await bcrypt.hash(newPassword, saltRounds);

  const result = await prisma.user.updateMany({
    where: { username },
    data: { passwordHash, mustChangePassword: false, isActive: true },
  });

  if (result.count === 0) {
    console.error(`No user found with username "${username}".`);
    process.exitCode = 1;
    return;
  }
  console.log(`OK: password for "${username}" reset. You can now log in with it.`);
}

main()
  .catch((err) => {
    console.error('Reset failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
