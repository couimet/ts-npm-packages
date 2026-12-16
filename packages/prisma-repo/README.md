# @couimet/prisma-repo

[![npm version](https://img.shields.io/npm/v/@couimet/prisma-repo)](https://www.npmjs.com/package/@couimet/prisma-repo) [![npm downloads](https://img.shields.io/npm/dm/@couimet/prisma-repo)](https://www.npmjs.com/package/@couimet/prisma-repo) [![Coverage](https://codecov.io/gh/couimet/ts-npm-packages/branch/main/graph/badge.svg?flag=prisma-repo)](https://codecov.io/gh/couimet/ts-npm-packages?flags%5B0%5D=prisma-repo)

`@couimet/prisma-repo` is repository infrastructure for Prisma. It provides a base repository class, typed error mapping for common Prisma error codes, transaction enforcement, and typed error classes. Repository classes extend `BasePrismaRepository` and keep their error handling consistent across a codebase.

## Install

```bash
pnpm add @couimet/prisma-repo
```

The package declares `@prisma/client`, `@couimet/detailed-error`, `@couimet/logger-contract`, and `@couimet/prisma-extension-soft-delete` as peer dependencies. pnpm or npm installs them automatically.

## Usage

```typescript
import { Prisma, type PrismaClient } from '@prisma/client';
import { getLogger } from '@couimet/logger-contract';
import { BasePrismaRepository, PrismaRecordNotFoundError } from '@couimet/prisma-repo';

class QueueRepository extends BasePrismaRepository {
  constructor(prisma: PrismaClient) {
    super(prisma, Prisma.ModelName.ReviewQueue, getLogger());
  }

  async markReviewed(id: number, tx?: Prisma.TransactionClient) {
    return this.enforceTx(tx, (db) =>
      this.withPrismaErrorHandling(() => db.reviewQueue.update({ where: { id }, data: { status: 'reviewed' } }), 'QueueRepository.markReviewed'),
    );
  }
}
```

`enforceTx` gives the callback a transaction client when the caller provides none. `withPrismaErrorHandling` maps known Prisma codes to typed errors. Catch `PrismaRecordNotFoundError` when a missing record is an expected outcome.

## API reference

### BasePrismaRepository

Abstract base class for Prisma repositories.

```typescript
abstract class BasePrismaRepository {
  protected readonly softDelete: SoftDeleteConfig | undefined;
  constructor(prisma: PrismaClient, modelName: Prisma.ModelName, log: Logger, opts?: RepositoryOptions);
  protected client(tx?: Prisma.TransactionClient): Prisma.TransactionClient;
  protected enforceTx<T>(tx: Prisma.TransactionClient | undefined, fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T>;
  protected withPrismaErrorHandling<T>(operation: () => Promise<T>, functionName: string): Promise<T>;
  protected softDeleteRow(where: Record<string, unknown>, tx?: Prisma.TransactionClient): Promise<void>;
}
```

- The constructor stores the root `PrismaClient`, the Prisma model name, and the logger. `opts.softDelete` set to `true` creates a default `SoftDeleteConfig`. A `SoftDeleteConfig` instance sets custom columns. Omitted or undefined disables soft delete.
- `softDelete` holds the active `SoftDeleteConfig`, or `undefined` when soft delete is not configured.
- `client(tx)` returns `tx` when the caller provides it. Otherwise it returns the root Prisma client.
- `enforceTx(tx, fn)` passes `tx` to `fn` when the caller provides it. When `tx` is undefined, the method runs `fn` inside `prisma.$transaction` and passes the transaction client to `fn`.
- `withPrismaErrorHandling(operation, functionName)` runs `operation` and catches Prisma known request errors. P2025 throws `PrismaRecordNotFoundError`, P2002 throws `PrismaUniqueConstraintViolationError`, and P2005 throws `PrismaFieldTypeMismatchError`. Each mapped error records `tableName` from the model name and `functionName` in its details. The method logs a debug message for each mapping. An unknown Prisma code logs a warning and rethrows the original error. A non-Prisma error rethrows unchanged.
- `softDeleteRow(where, tx?)` soft-deletes an active row. It throws `SoftDeleteNotConfiguredError` when soft delete is not configured. It merges `where` with `softDelete.activeFilter`, calls `updateMany` on the model delegate with `softDelete.softDeleteMarker()` as the data, and logs a debug message. The method uses `tx` when provided, or the root client otherwise.

### PrismaErrorCodes

Enum of error codes for the Prisma error classes.

```typescript
enum PrismaErrorCodes {
  PRISMA_FIELD_TYPE_MISMATCH_P2005 = 'PRISMA_FIELD_TYPE_MISMATCH_P2005',
  PRISMA_RECORD_NOT_FOUND_P2025 = 'PRISMA_RECORD_NOT_FOUND_P2025',
  PRISMA_UNIQUE_CONSTRAINT_VIOLATION_P2002 = 'PRISMA_UNIQUE_CONSTRAINT_VIOLATION_P2002',
  SOFT_DELETE_NOT_CONFIGURED = 'SOFT_DELETE_NOT_CONFIGURED',
}
```

- Each Prisma code carries the matching `_P<NNNN>` suffix. `SOFT_DELETE_NOT_CONFIGURED` covers the repository-side configuration error.

### PrismaErrorOptions

Constructor options type for the Prisma error classes.

```typescript
type PrismaErrorOptions = Pick<ErrorOptions<string>, 'functionName' | 'details' | 'cause'> & {
  readonly tableName: string;
};
```

- `functionName`, `details`, and `cause` keep the types of `DetailedError` options.
- `tableName` is the Prisma model name where the error occurred. Each error class adds it to `details` under `tableName`.

### PrismaFieldTypeMismatchError

Thrown for Prisma code P2005 when a field value does not match the column type.

```typescript
class PrismaFieldTypeMismatchError extends DetailedError<PrismaErrorCodes.PRISMA_FIELD_TYPE_MISMATCH_P2005> {
  constructor(options: PrismaErrorOptions);
}
```

- The error code is `PrismaErrorCodes.PRISMA_FIELD_TYPE_MISMATCH_P2005`.
- The message is `Field type mismatch in table '<tableName>'`.
- `details` holds `tableName` and any custom details. The error forwards `functionName` and `cause`.

### PrismaRecordNotFoundError

Thrown for Prisma code P2025 when an update or delete matches zero rows.

```typescript
class PrismaRecordNotFoundError extends DetailedError<PrismaErrorCodes.PRISMA_RECORD_NOT_FOUND_P2025> {
  constructor(options: PrismaErrorOptions);
}
```

- The error code is `PrismaErrorCodes.PRISMA_RECORD_NOT_FOUND_P2025`.
- The message is `Record not found in table '<tableName>'`.
- `details` holds `tableName` and any custom details. The error forwards `functionName` and `cause`.

### PrismaUniqueConstraintViolationError

Thrown for Prisma code P2002 when a unique constraint is violated.

```typescript
class PrismaUniqueConstraintViolationError extends DetailedError<PrismaErrorCodes.PRISMA_UNIQUE_CONSTRAINT_VIOLATION_P2002> {
  constructor(options: PrismaErrorOptions);
}
```

- The error code is `PrismaErrorCodes.PRISMA_UNIQUE_CONSTRAINT_VIOLATION_P2002`.
- The message is `Unique constraint violation in table '<tableName>'`.
- `details` holds `tableName` and any custom details. The error forwards `functionName` and `cause`.

### RepositoryOptions

The options that `BasePrismaRepository` accepts.

```typescript
interface RepositoryOptions {
  readonly softDelete?: SoftDeleteConfig | true;
}
```

- `softDelete` set to `true` creates a default `SoftDeleteConfig`. A `SoftDeleteConfig` instance sets custom column names. Omitted or undefined leaves soft delete disabled.

### SoftDeleteNotConfiguredError

Thrown when `softDeleteRow` runs on a repository without soft delete configuration.

```typescript
class SoftDeleteNotConfiguredError extends DetailedError<PrismaErrorCodes.SOFT_DELETE_NOT_CONFIGURED> {
  constructor(options: PrismaErrorOptions);
}
```

- The error code is `PrismaErrorCodes.SOFT_DELETE_NOT_CONFIGURED`.
- The message is `deactivate() called on '<tableName>' but soft-delete is not configured`.
- `details` holds `tableName` and any custom details. The error forwards `functionName`. It does not forward `cause`.

## License

MIT
