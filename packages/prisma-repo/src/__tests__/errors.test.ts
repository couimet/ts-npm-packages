import {
  PrismaErrorCodes,
  PrismaFieldTypeMismatchError,
  PrismaRecordNotFoundError,
  PrismaUniqueConstraintViolationError,
  SoftDeleteNotConfiguredError,
} from '../index';

describe('PrismaErrorCodes', () => {
  it('defines every error code value', () => {
    expect(PrismaErrorCodes).toStrictEqual({
      PRISMA_FIELD_TYPE_MISMATCH_P2005: 'PRISMA_FIELD_TYPE_MISMATCH_P2005',
      PRISMA_RECORD_NOT_FOUND_P2025: 'PRISMA_RECORD_NOT_FOUND_P2025',
      PRISMA_UNIQUE_CONSTRAINT_VIOLATION_P2002: 'PRISMA_UNIQUE_CONSTRAINT_VIOLATION_P2002',
      SOFT_DELETE_NOT_CONFIGURED: 'SOFT_DELETE_NOT_CONFIGURED',
    });
  });
});

describe('PrismaFieldTypeMismatchError', () => {
  it('carries the error code, message, details, and cause', () => {
    const cause = new Error('root cause');
    const error = new PrismaFieldTypeMismatchError({
      tableName: 'TestRecord',
      functionName: 'TestRepository.save',
      details: { field: 'label' },
      cause,
    });

    expect(error).toBeInstanceOf(PrismaFieldTypeMismatchError);
    expect(error.name).toBe('PrismaFieldTypeMismatchError');
    expect(error.code).toBe(PrismaErrorCodes.PRISMA_FIELD_TYPE_MISMATCH_P2005);
    expect(error.message).toBe("Field type mismatch in table 'TestRecord'");
    expect(error.functionName).toBe('TestRepository.save');
    expect(error.details).toStrictEqual({ tableName: 'TestRecord', field: 'label' });
    expect(error.cause).toBe(cause);
  });

  it('works with only a table name', () => {
    const error = new PrismaFieldTypeMismatchError({ tableName: 'TestRecord' });

    expect(error.details).toStrictEqual({ tableName: 'TestRecord' });
    expect(error.cause).toBeUndefined();
  });
});

describe('PrismaRecordNotFoundError', () => {
  it('carries the error code, message, details, and cause', () => {
    const cause = new Error('root cause');
    const error = new PrismaRecordNotFoundError({
      tableName: 'TestRecord',
      functionName: 'TestRepository.find',
      details: { id: 1 },
      cause,
    });

    expect(error).toBeInstanceOf(PrismaRecordNotFoundError);
    expect(error.name).toBe('PrismaRecordNotFoundError');
    expect(error.code).toBe(PrismaErrorCodes.PRISMA_RECORD_NOT_FOUND_P2025);
    expect(error.message).toBe("Record not found in table 'TestRecord'");
    expect(error.functionName).toBe('TestRepository.find');
    expect(error.details).toStrictEqual({ tableName: 'TestRecord', id: 1 });
    expect(error.cause).toBe(cause);
  });

  it('works with only a table name', () => {
    const error = new PrismaRecordNotFoundError({ tableName: 'TestRecord' });

    expect(error.details).toStrictEqual({ tableName: 'TestRecord' });
    expect(error.cause).toBeUndefined();
  });
});

describe('PrismaUniqueConstraintViolationError', () => {
  it('carries the error code, message, details, and cause', () => {
    const cause = new Error('root cause');
    const error = new PrismaUniqueConstraintViolationError({
      tableName: 'TestRecord',
      functionName: 'TestRepository.create',
      details: { field: 'label' },
      cause,
    });

    expect(error).toBeInstanceOf(PrismaUniqueConstraintViolationError);
    expect(error.name).toBe('PrismaUniqueConstraintViolationError');
    expect(error.code).toBe(PrismaErrorCodes.PRISMA_UNIQUE_CONSTRAINT_VIOLATION_P2002);
    expect(error.message).toBe("Unique constraint violation in table 'TestRecord'");
    expect(error.functionName).toBe('TestRepository.create');
    expect(error.details).toStrictEqual({ tableName: 'TestRecord', field: 'label' });
    expect(error.cause).toBe(cause);
  });

  it('works with only a table name', () => {
    const error = new PrismaUniqueConstraintViolationError({ tableName: 'TestRecord' });

    expect(error.details).toStrictEqual({ tableName: 'TestRecord' });
    expect(error.cause).toBeUndefined();
  });
});

describe('SoftDeleteNotConfiguredError', () => {
  it('carries the error code, message, details, and function name', () => {
    const error = new SoftDeleteNotConfiguredError({
      tableName: 'TestRecord',
      functionName: 'softDeleteRow',
      details: { id: 1 },
      cause: new Error('not forwarded'),
    });

    expect(error).toBeInstanceOf(SoftDeleteNotConfiguredError);
    expect(error.name).toBe('SoftDeleteNotConfiguredError');
    expect(error.code).toBe(PrismaErrorCodes.SOFT_DELETE_NOT_CONFIGURED);
    expect(error.message).toBe("deactivate() called on 'TestRecord' but soft-delete is not configured");
    expect(error.functionName).toBe('softDeleteRow');
    expect(error.details).toStrictEqual({ tableName: 'TestRecord', id: 1 });
    expect(error.cause).toBeUndefined();
  });

  it('works with only a table name', () => {
    const error = new SoftDeleteNotConfiguredError({ tableName: 'TestRecord' });

    expect(error.details).toStrictEqual({ tableName: 'TestRecord' });
  });
});
