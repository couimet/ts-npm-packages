import {
  BasePrismaRepository,
  PrismaErrorCodes,
  PrismaFieldTypeMismatchError,
  PrismaRecordNotFoundError,
  PrismaUniqueConstraintViolationError,
  type RepositoryOptions,
  SoftDeleteNotConfiguredError,
} from '../index';

import type { Logger } from '@couimet/logger-contract';
import { createMockLogger } from '@couimet/logger-contract-testing';
import { SoftDeleteConfig } from '@couimet/prisma-extension-soft-delete';
import { Prisma, type PrismaClient } from '@prisma/client';

const MODEL_NAME = Prisma.ModelName.TestRecord;

interface PrismaMock {
  $transaction: jest.Mock;
  testRecord: { updateMany: jest.Mock };
}

function createPrismaMock(): PrismaMock {
  return {
    $transaction: jest.fn(),
    testRecord: { updateMany: jest.fn() },
  };
}

function asPrismaClient(mock: PrismaMock): PrismaClient {
  return mock as unknown as PrismaClient;
}

function createKnownRequestError(code: string): InstanceType<typeof Prisma.PrismaClientKnownRequestError> {
  return new Prisma.PrismaClientKnownRequestError('failure', { code, clientVersion: '7.10.1' });
}

class TestRepository extends BasePrismaRepository {
  constructor(prisma: PrismaClient, log: Logger, opts?: RepositoryOptions) {
    super(prisma, MODEL_NAME, log, opts);
  }

  get softDeleteConfig() {
    return this.softDelete;
  }

  callClient(tx?: Prisma.TransactionClient): Prisma.TransactionClient {
    return this.client(tx);
  }

  callEnforceTx<T>(tx: Prisma.TransactionClient | undefined, fn: (transaction: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    return this.enforceTx(tx, fn);
  }

  callWithPrismaErrorHandling<T>(operation: () => Promise<T>, functionName: string): Promise<T> {
    return this.withPrismaErrorHandling(operation, functionName);
  }

  callSoftDeleteRow(where: Record<string, unknown>, tx?: Prisma.TransactionClient): Promise<void> {
    return this.softDeleteRow(where, tx);
  }
}

function createRepository(opts?: RepositoryOptions) {
  const prisma = createPrismaMock();
  const log = createMockLogger();
  const repository = new TestRepository(asPrismaClient(prisma), log, opts);

  return { prisma, log, repository };
}

describe('BasePrismaRepository', () => {
  describe('constructor', () => {
    it('leaves soft delete disabled when the option is omitted', () => {
      const { repository } = createRepository();

      expect(repository.softDeleteConfig).toBeUndefined();
    });

    it('leaves soft delete disabled when the option is undefined', () => {
      const { repository } = createRepository({ softDelete: undefined });

      expect(repository.softDeleteConfig).toBeUndefined();
    });

    it('creates a default SoftDeleteConfig when softDelete is true', () => {
      const { repository } = createRepository({ softDelete: true });

      expect(repository.softDeleteConfig).toBeInstanceOf(SoftDeleteConfig);
      expect(repository.softDeleteConfig?.activeFilter).toStrictEqual({ is_not_deleted: true });
    });

    it('uses a provided SoftDeleteConfig instance', () => {
      const config = new SoftDeleteConfig({ isNotDeletedColumn: 'active', deletedAtColumn: 'removed_at' });
      const { repository } = createRepository({ softDelete: config });

      expect(repository.softDeleteConfig).toBe(config);
      expect(repository.softDeleteConfig?.activeFilter).toStrictEqual({ active: true });
    });
  });

  describe('client', () => {
    it('returns the provided transaction client', () => {
      const { repository } = createRepository();
      const tx = { marker: 'tx' } as unknown as Prisma.TransactionClient;

      expect(repository.callClient(tx)).toBe(tx);
    });

    it('returns the root client when no transaction is provided', () => {
      const { prisma, repository } = createRepository();

      expect(repository.callClient()).toBe(prisma);
    });
  });

  describe('enforceTx', () => {
    it('passes an existing transaction to the callback', async () => {
      const { prisma, repository } = createRepository();
      const tx = { marker: 'tx' } as unknown as Prisma.TransactionClient;
      const fn = jest.fn(() => Promise.resolve('result'));

      await expect(repository.callEnforceTx(tx, fn)).resolves.toBe('result');
      expect(fn).toHaveBeenCalledWith(tx);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('opens a transaction when no transaction is provided', async () => {
      const { prisma, repository } = createRepository();
      const tx = { marker: 'transaction' } as unknown as Prisma.TransactionClient;
      prisma.$transaction.mockImplementation((callback: (transaction: Prisma.TransactionClient) => Promise<unknown>) => callback(tx));
      const fn = jest.fn(() => Promise.resolve('result'));

      await expect(repository.callEnforceTx(undefined, fn)).resolves.toBe('result');
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(fn).toHaveBeenCalledWith(tx);
    });
  });

  describe('withPrismaErrorHandling', () => {
    it('returns the operation result on success', async () => {
      const { log, repository } = createRepository();

      await expect(repository.callWithPrismaErrorHandling(() => Promise.resolve('value'), 'TestRepository.success')).resolves.toBe('value');
      expect(log.debug).not.toHaveBeenCalled();
      expect(log.warn).not.toHaveBeenCalled();
    });

    it.each([
      {
        prismaCode: 'P2025',
        ErrorClass: PrismaRecordNotFoundError,
        errorCode: PrismaErrorCodes.PRISMA_RECORD_NOT_FOUND_P2025,
        message: "Record not found in table 'TestRecord'",
        logMessage: 'Prisma record not found, throwing typed error',
      },
      {
        prismaCode: 'P2002',
        ErrorClass: PrismaUniqueConstraintViolationError,
        errorCode: PrismaErrorCodes.PRISMA_UNIQUE_CONSTRAINT_VIOLATION_P2002,
        message: "Unique constraint violation in table 'TestRecord'",
        logMessage: 'Unique constraint violation, throwing typed error',
      },
      {
        prismaCode: 'P2005',
        ErrorClass: PrismaFieldTypeMismatchError,
        errorCode: PrismaErrorCodes.PRISMA_FIELD_TYPE_MISMATCH_P2005,
        message: "Field type mismatch in table 'TestRecord'",
        logMessage: 'Prisma field type mismatch, throwing typed error',
      },
    ])('maps $prismaCode to a typed error', async ({ prismaCode, ErrorClass, errorCode, message, logMessage }) => {
      const { log, repository } = createRepository();
      const cause = createKnownRequestError(prismaCode);

      let caught: unknown;
      try {
        await repository.callWithPrismaErrorHandling(() => Promise.reject(cause), 'TestRepository.failing');
      } catch (error) {
        caught = error;
      }

      expect(caught).toBeInstanceOf(ErrorClass);
      expect(caught).toMatchObject({
        code: errorCode,
        message,
        functionName: 'TestRepository.failing',
        details: { tableName: 'TestRecord' },
      });
      expect((caught as Error).cause).toBe(cause);
      expect(log.debug).toHaveBeenCalledWith({ fn: 'TestRepository.failing', modelName: 'TestRecord', prismaCode }, logMessage);
      expect(log.warn).not.toHaveBeenCalled();
    });

    it('logs a warning and rethrows an unrecognized Prisma error code', async () => {
      const { log, repository } = createRepository();
      const cause = createKnownRequestError('P9999');

      await expect(repository.callWithPrismaErrorHandling(() => Promise.reject(cause), 'TestRepository.unknown')).rejects.toBe(cause);
      expect(log.warn).toHaveBeenCalledWith(
        { fn: 'TestRepository.unknown', modelName: 'TestRecord', prismaCode: 'P9999', error: cause },
        'Unrecognized Prisma error code, rethrowing original',
      );
      expect(log.debug).not.toHaveBeenCalled();
    });

    it('rethrows a non-Prisma error unchanged', async () => {
      const { log, repository } = createRepository();
      const cause = new Error('boom');

      await expect(repository.callWithPrismaErrorHandling(() => Promise.reject(cause), 'TestRepository.other')).rejects.toBe(cause);
      expect(log.debug).not.toHaveBeenCalled();
      expect(log.warn).not.toHaveBeenCalled();
    });
  });

  describe('softDeleteRow', () => {
    it('throws SoftDeleteNotConfiguredError when soft delete is disabled', async () => {
      const { repository } = createRepository();

      let caught: unknown;
      try {
        await repository.callSoftDeleteRow({ id: 1 });
      } catch (error) {
        caught = error;
      }

      expect(caught).toBeInstanceOf(SoftDeleteNotConfiguredError);
      expect(caught).toMatchObject({
        code: PrismaErrorCodes.SOFT_DELETE_NOT_CONFIGURED,
        functionName: 'softDeleteRow',
        details: { tableName: 'TestRecord' },
      });
    });

    it('updates the row through the root client with the default marker', async () => {
      const { prisma, log, repository } = createRepository({ softDelete: true });
      prisma.testRecord.updateMany.mockResolvedValue({ count: 1 });

      await repository.callSoftDeleteRow({ id: 1 });

      expect(prisma.testRecord.updateMany).toHaveBeenCalledWith({
        where: { id: 1, is_not_deleted: true },
        data: { is_not_deleted: null, deleted_at: expect.any(Date) },
      });
      expect(log.debug).toHaveBeenCalledWith({ fn: 'BasePrismaRepository.softDeleteRow', modelName: 'TestRecord' }, 'Deactivated row');
    });

    it('uses the provided transaction client and custom column names', async () => {
      const { prisma, log, repository } = createRepository({
        softDelete: new SoftDeleteConfig({ isNotDeletedColumn: 'active', deletedAtColumn: 'removed_at' }),
      });
      const tx = { testRecord: { updateMany: jest.fn() } } as unknown as Prisma.TransactionClient;
      const updateMany = (tx as unknown as { testRecord: { updateMany: jest.Mock } }).testRecord.updateMany;
      updateMany.mockResolvedValue({ count: 1 });

      await repository.callSoftDeleteRow({ id: 2 }, tx);

      expect(updateMany).toHaveBeenCalledWith({
        where: { id: 2, active: true },
        data: { active: null, removed_at: expect.any(Date) },
      });
      expect(prisma.testRecord.updateMany).not.toHaveBeenCalled();
      expect(log.debug).toHaveBeenCalledWith({ fn: 'BasePrismaRepository.softDeleteRow', modelName: 'TestRecord' }, 'Deactivated row');
    });
  });
});
