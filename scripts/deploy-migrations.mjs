import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';

const BASELINE_MIGRATION = '20260718000000_baseline';

const expectedColumns = {
  Admin: ['id', 'email', 'passwordHash', 'createdAt', 'updatedAt'],
  Brand: ['id', 'name', 'slug', 'logoUrl', 'createdAt', 'updatedAt'],
  Category: ['id', 'name', 'slug', 'description', 'createdAt', 'updatedAt'],
  ContactMessage: ['id', 'firstName', 'lastName', 'phone', 'email', 'message', 'isRead', 'createdAt', 'updatedAt'],
  FAQ: ['id', 'questionFr', 'answerFr', 'questionAr', 'answerAr', 'order', 'isActive', 'createdAt', 'updatedAt'],
  Order: ['id', 'customerName', 'customerPhone', 'customerAddress', 'city', 'totalAmount', 'status', 'paymentMethod', 'paymentStatus', 'notes', 'createdAt', 'updatedAt'],
  OrderItem: ['id', 'orderId', 'productId', 'quantity', 'priceAtOrder', 'createdAt', 'updatedAt'],
  Product: ['id', 'name', 'slug', 'description', 'price', 'images', 'stock', 'skinConcern', 'isActive', 'categoryId', 'brandId', 'createdAt', 'updatedAt'],
  ProductVideo: ['id', 'videoUrl', 'productId', 'order', 'isActive', 'createdAt', 'updatedAt'],
  Testimonial: ['id', 'name', 'photoOrVideoUrl', 'quote', 'order', 'isActive', 'createdAt', 'updatedAt'],
};

const expectedConstraints = [
  'Admin_pkey',
  'Brand_pkey',
  'Category_pkey',
  'ContactMessage_pkey',
  'FAQ_pkey',
  'OrderItem_orderId_fkey',
  'OrderItem_pkey',
  'OrderItem_productId_fkey',
  'Order_pkey',
  'ProductVideo_pkey',
  'ProductVideo_productId_fkey',
  'Product_brandId_fkey',
  'Product_categoryId_fkey',
  'Product_pkey',
  'Testimonial_pkey',
];

const expectedIndexes = [
  'Admin_email_key',
  'Admin_pkey',
  'Brand_pkey',
  'Brand_slug_key',
  'Category_pkey',
  'Category_slug_key',
  'ContactMessage_pkey',
  'FAQ_pkey',
  'OrderItem_pkey',
  'Order_pkey',
  'ProductVideo_pkey',
  'Product_pkey',
  'Product_slug_key',
  'Testimonial_pkey',
];

const expectedEnums = {
  OrderStatus: ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
  PaymentMethod: ['COD'],
  PaymentStatus: ['UNPAID', 'PAID'],
};

function sorted(values) {
  return [...values].sort((left, right) => left.localeCompare(right));
}

function assertSame(label, actual, expected) {
  const actualJson = JSON.stringify(sorted(actual));
  const expectedJson = JSON.stringify(sorted(expected));
  if (actualJson !== expectedJson) {
    throw new Error(`Legacy database ${label} does not match the checked-in baseline. Refusing to mark it as applied.`);
  }
}

function runPrisma(args) {
  const prismaCli = fileURLToPath(new URL('../node_modules/prisma/build/index.js', import.meta.url));
  const result = spawnSync(process.execPath, [prismaCli, ...args], {
    env: process.env,
    stdio: 'inherit',
  });

  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

async function inspectDatabase() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for migration deployment.');

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const migrationTable = await pool.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = '_prisma_migrations'
      ) AS present
    `);
    if (migrationTable.rows[0]?.present) return false;

    const columnResult = await pool.query(`
      SELECT table_name, column_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
      ORDER BY table_name, ordinal_position
    `);
    if (columnResult.rows.length === 0) return false;

    const actualColumns = new Map();
    for (const row of columnResult.rows) {
      const columns = actualColumns.get(row.table_name) ?? [];
      columns.push(row.column_name);
      actualColumns.set(row.table_name, columns);
    }

    assertSame('tables', actualColumns.keys(), Object.keys(expectedColumns));
    for (const [table, columns] of Object.entries(expectedColumns)) {
      assertSame(`columns for ${table}`, actualColumns.get(table) ?? [], columns);
    }

    const constraintResult = await pool.query(`
      SELECT c.conname AS name
      FROM pg_constraint c
      JOIN pg_class relation ON relation.oid = c.conrelid
      JOIN pg_namespace namespace ON namespace.oid = relation.relnamespace
      WHERE namespace.nspname = 'public' AND c.contype IN ('p', 'u', 'f')
    `);
    assertSame('constraints', constraintResult.rows.map((row) => row.name), expectedConstraints);

    const indexResult = await pool.query(`
      SELECT indexname AS name FROM pg_indexes WHERE schemaname = 'public'
    `);
    assertSame('indexes', indexResult.rows.map((row) => row.name), expectedIndexes);

    const enumResult = await pool.query(`
      SELECT type.typname AS name, enum.enumlabel AS value
      FROM pg_type type
      JOIN pg_enum enum ON enum.enumtypid = type.oid
      JOIN pg_namespace namespace ON namespace.oid = type.typnamespace
      WHERE namespace.nspname = 'public'
      ORDER BY type.typname, enum.enumsortorder
    `);
    const actualEnums = new Map();
    for (const row of enumResult.rows) {
      const values = actualEnums.get(row.name) ?? [];
      values.push(row.value);
      actualEnums.set(row.name, values);
    }
    assertSame('enums', actualEnums.keys(), Object.keys(expectedEnums));
    for (const [name, values] of Object.entries(expectedEnums)) {
      assertSame(`values for enum ${name}`, actualEnums.get(name) ?? [], values);
    }

    return true;
  } finally {
    await pool.end();
  }
}

const shouldBaseline = await inspectDatabase();
if (shouldBaseline) {
  console.log(`Verified legacy schema. Recording ${BASELINE_MIGRATION} as applied without changing existing data.`);
  runPrisma(['migrate', 'resolve', '--applied', BASELINE_MIGRATION]);
}

runPrisma(['migrate', 'deploy']);
