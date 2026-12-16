import { softDeleteExtension } from '../../src/index';

import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ACTIVE_LABEL = 'active';
const PRISMA_CONFIG_PATH = join(__dirname, 'prisma.config.ts');
const PRISMA_BIN = join(__dirname, '../../node_modules/.bin/prisma');
const MODEL = 'TestEntity';

describe('softDeleteExtension (integration)', () => {
  let tmpDir: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let prisma: any;

  beforeAll(async () => {
    tmpDir = mkdtempSync(join(tmpdir(), 'soft-delete-test-'));
    const dbPath = join(tmpDir, 'test.db');
    const prismaEnv = { ...process.env, DATABASE_URL: `file:${dbPath}` };
    execFileSync(PRISMA_BIN, ['db', 'push', '--config', PRISMA_CONFIG_PATH], {
      env: prismaEnv,
      stdio: 'pipe',
    });
    execFileSync(PRISMA_BIN, ['generate', '--config', PRISMA_CONFIG_PATH, '--no-hints'], { env: prismaEnv, stdio: 'pipe' });
    const generatedClientPath = join(__dirname, 'generated/index.js');
    const { PrismaClient } = await import(generatedClientPath);
    const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
    prisma = new PrismaClient({ adapter }).$extends(softDeleteExtension({ models: { [MODEL]: true } }));
  });

  afterAll(async () => {
    await prisma.$disconnect();
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it('filters out soft-deleted rows from findFirst', async () => {
    const row = await prisma.testEntity.create({ data: { label: 'deleted', is_not_deleted: null, deleted_at: new Date() } });
    const result = await prisma.testEntity.findFirst({ where: { id: row.id } });
    expect(result).toBeNull();
  });

  it('returns active rows from findFirst', async () => {
    const row = await prisma.testEntity.create({ data: { label: ACTIVE_LABEL, is_not_deleted: true } });
    const result = await prisma.testEntity.findFirst({ where: { id: row.id } });
    expect(result).not.toBeNull();
    expect(result.label).toBe(ACTIVE_LABEL);
  });

  it('filters out soft-deleted rows from findMany', async () => {
    const active = await prisma.testEntity.create({ data: { label: 'a', is_not_deleted: true } });
    await prisma.testEntity.create({ data: { label: 'd', is_not_deleted: null, deleted_at: new Date() } });
    const results = await prisma.testEntity.findMany();
    expect(results).toHaveLength(2);
    expect(results.some((r: { id: number }) => r.id === active.id)).toBe(true);
  });

  it('count ignores soft-deleted rows', async () => {
    const result = await prisma.testEntity.count();
    expect(result).toBe(2);
  });

  it('excludes soft-deleted rows from update', async () => {
    const row = await prisma.testEntity.create({ data: { label: 'target', is_not_deleted: null, deleted_at: new Date() } });
    await expect(prisma.testEntity.update({ where: { id: row.id }, data: { label: 'changed' } })).rejects.toThrow();
  });
});
