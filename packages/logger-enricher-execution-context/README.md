# @couimet/logger-enricher-execution-context

[![npm version](https://img.shields.io/npm/v/@couimet/logger-enricher-execution-context)](https://www.npmjs.com/package/@couimet/logger-enricher-execution-context) [![npm downloads](https://img.shields.io/npm/dm/@couimet/logger-enricher-execution-context)](https://www.npmjs.com/package/@couimet/logger-enricher-execution-context) [![Coverage](https://codecov.io/gh/couimet/ts-npm-packages/branch/main/graph/badge.svg?flag=logger-enricher-execution-context)](https://codecov.io/gh/couimet/ts-npm-packages?flags%5B0%5D=logger-enricher-execution-context)

`@couimet/logger-enricher-execution-context` exports a logger enricher that copies the active execution context into each log line. The enricher adds the stored attributes, the `correlation_id`, and the `request_id` to the logging context. Outside an active execution-context scope, the enricher returns the caller context unchanged.

## Install

```bash
pnpm add @couimet/logger-enricher-execution-context @couimet/logger-composer @couimet/execution-context @couimet/logger-contract @couimet/logger-enricher-contract
```

The package declares `@couimet/execution-context`, `@couimet/logger-contract`, and `@couimet/logger-enricher-contract` as peer dependencies. pnpm or npm installs them automatically.

## Usage

Compose the enricher into a logger:

```typescript
import { ExecutionContext } from '@couimet/execution-context';
import { executionContextEnricher } from '@couimet/logger-enricher-execution-context';
import { createLogger } from '@couimet/logger-composer';
import { getLogger } from '@couimet/logger-contract';

const logger = createLogger({ adapter: getLogger(), enrichments: [executionContextEnricher] });

ExecutionContext.run({ correlationId: 'corr-123', requestId: 'req-456', attributes: { tenant: 'acme' } }, () => {
  logger.info({ fn: 'chargeCustomer' }, 'charge started');
});
// The context also carries correlation_id, request_id, and tenant.
```

## API reference

### executionContextEnricher

A ready-made `LoggerEnricher` for an active execution context.

```typescript
const executionContextEnricher: LoggerEnricher;
```

- Inside an active scope, `enrich(context)` returns the stored attributes, then the caller context, then the `correlation_id` and `request_id`. The ids win over caller values, and the caller context wins over the stored attributes.
- Outside an active scope, `enrich(context)` returns `context` unchanged.
- The stored attributes are a shallow copy. A later change to the live bag does not alter an enrichment result that already exists.

## License

MIT
