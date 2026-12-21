import { PGlite } from '@electric-sql/pglite';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const testsDirectory = path.dirname(fileURLToPath(import.meta.url));
const migrations = path.resolve(testsDirectory, '../migrations');
const entitlementMigration = '20261221040613_permanent_account_entitlements.sql';
const db = new PGlite();
try {
  await db.exec(await readFile(path.join(testsDirectory, 'bootstrap.sql'), 'utf8'));
  for (const name of (await readdir(migrations)).filter(n => n.endsWith('.sql') && n !== '20261016153220_enable_enquiry_schedule_extensions.sql').sort()) {
    if (name === entitlementMigration) {
      await db.exec(`insert into auth.users(id,email,email_confirmed_at) values
        ('00000000-0000-4000-8000-000000001001','owner@example.test',now()),
        ('00000000-0000-4000-8000-000000001002','internal@example.test',now()),
        ('00000000-0000-4000-8000-000000001003','unconfirmed@example.test',null);
        insert into public.staff_members(user_id,role) values ('00000000-0000-4000-8000-000000001001','owner');`);
    }
    await db.exec(await readFile(path.join(migrations,name),'utf8'));
  }
  await db.exec(`insert into auth.users(id,email,email_confirmed_at) values
    ('00000000-0000-4000-8000-000000001004','future-admin@example.test',now()),
    ('00000000-0000-4000-8000-000000001005','future-customer@example.test',now());
    insert into public.staff_members(user_id,role) values ('00000000-0000-4000-8000-000000001004','operator');`);
  // Repeat execution must not add the newly registered ordinary account.
  await db.exec(await readFile(path.join(migrations,entitlementMigration),'utf8'));
  await db.exec(await readFile(path.join(testsDirectory,'permanent-listings.sql'),'utf8'));
  console.log('Permanent account entitlement and lifecycle integration assertions passed.');
} catch (error) {
  console.error(error.message, error.detail ?? '', error.where ?? '');
  process.exitCode = 1;
} finally {
  await db.close();
}
