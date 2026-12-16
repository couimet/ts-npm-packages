# @couimet/prisma-extension-soft-delete

[![npm version](https://img.shields.io/npm/v/@couimet/prisma-extension-soft-delete)](https://www.npmjs.com/package/@couimet/prisma-extension-soft-delete) [![npm downloads](https://img.shields.io/npm/dm/@couimet/prisma-extension-soft-delete)](https://www.npmjs.com/package/@couimet/prisma-extension-soft-delete) [![Coverage](https://codecov.io/gh/couimet/ts-npm-packages/branch/main/graph/badge.svg?flag=prisma-extension-soft-delete)](https://codecov.io/gh/couimet/ts-npm-packages?flags%5B0%5D=prisma-extension-soft-delete)

`@couimet/prisma-extension-soft-delete` is a Prisma client extension for soft delete. It uses a reverse boolean column named `is_not_deleted`. Active rows have `is_not_deleted = true`, and soft-deleted rows have `is_not_deleted = null`. A `deleted_at` column records the deletion time as informational data.

The extension hooks into Prisma `$allOperations` for each configured model. It adds the active filter to the `WHERE` clause of read operations and update operations. Other models and other operations pass through unchanged. A `NULL` value in a unique constraint lets multiple soft-deleted rows share one natural key. The package has no runtime dependencies.

## Install

```bash
pnpm add @couimet/prisma-extension-soft-delete
```

The package declares no peer dependencies. It works with the Prisma client that your application already installs.

## Usage

```typescript
import type { PrismaClient } from '@prisma/client';
import { softDeleteExtension } from '@couimet/prisma-extension-soft-delete';

export function withSoftDelete(prisma: PrismaClient) {
  return prisma.$extends(softDeleteExtension({ models: { Comment: true } }));
}
```

The function accepts the `PrismaClient` that your application creates with its own driver adapter. The returned client filters `Comment` queries with the active filter. All other models keep their original behavior.

The extension filters these operations on a configured model: `findFirst`, `findFirstOrThrow`, `findMany`, `findUnique`, `findUniqueOrThrow`, `count`, `aggregate`, `groupBy`, `update`, and `updateMany`. Each of these operations receives `is_not_deleted: true` in its `WHERE` clause. An update that targets a soft-deleted row matches zero rows, and Prisma raises a record-not-found error.

## API reference

### ExtensionConfig

The input of `softDeleteExtension`.

```typescript
interface ExtensionConfig {
  readonly models: Record<string, ExtensionModelConfig | true>;
}
```

- `models` maps each Prisma model name to a column configuration object or to `true` for the default column names.

### ExtensionModelConfig

The column names for one soft-deletable model.

```typescript
interface ExtensionModelConfig {
  isNotDeletedColumn?: string;
  deletedAtColumn?: string;
}
```

- `isNotDeletedColumn` names the active flag column. The default is `is_not_deleted`.
- `deletedAtColumn` names the deletion timestamp column. The default is `deleted_at`.

### SoftDeleteConfig

Holds the column values that repository classes use for soft-deletable models.

```typescript
class SoftDeleteConfig {
  readonly activeFilter: Readonly<Record<string, boolean>>;
  readonly activeMarker: Readonly<Record<string, boolean>>;
  constructor(opts?: { isNotDeletedColumn?: string; deletedAtColumn?: string });
  softDeleteMarker(): Record<string, null | Date>;
}
```

- `activeFilter` is the frozen `WHERE` fragment `{ is_not_deleted: true }`, or the configured column name with the value `true`.
- `activeMarker` points to the same frozen object as `activeFilter`. Use it in `CREATE` data.
- `softDeleteMarker()` returns `{ is_not_deleted: null, deleted_at: <now> }`, or the configured column names, for an update that soft-deletes a row.
- The constructor accepts custom column names. The default values are `is_not_deleted` and `deleted_at`.

### softDeleteExtension

Builds the Prisma client extension for the configured models.

```typescript
const softDeleteExtension: (config: ExtensionConfig) => {
  readonly name: 'softDelete';
  readonly query: {
    readonly $allOperations: (params: { model?: string; operation: string; args: any; query: (args: any) => any }) => any;
  };
};
```

- `config.models` selects the models that the extension filters.
- The extension looks up the model name at runtime. A model that is not in `config.models` passes through unchanged.
- For a configured model, the listed operations merge the active filter into `args.where`. All other operations run without changes.

## License

MIT
