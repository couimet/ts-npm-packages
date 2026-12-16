# @couimet/logger-composer

[![npm version](https://img.shields.io/npm/v/@couimet/logger-composer)](https://www.npmjs.com/package/@couimet/logger-composer) [![npm downloads](https://img.shields.io/npm/dm/@couimet/logger-composer)](https://www.npmjs.com/package/@couimet/logger-composer) [![Coverage](https://codecov.io/gh/couimet/ts-npm-packages/branch/main/graph/badge.svg?flag=logger-composer)](https://codecov.io/gh/couimet/ts-npm-packages?flags%5B0%5D=logger-composer)

`@couimet/logger-composer` builds a `Logger` from a base adapter and an ordered list of logger enrichers. Each log call runs the enrichers in array order, and then it delegates the enriched context to the adapter. A consumer configures the adapter and the enrichers once, and the rest of the code calls the composed logger.

## Install

```bash
pnpm add @couimet/logger-composer @couimet/logger-contract @couimet/logger-enricher-contract
```

The package declares `@couimet/logger-contract` and `@couimet/logger-enricher-contract` as peer dependencies. pnpm or npm installs them automatically.

## Usage

```typescript
import { createLogger } from '@couimet/logger-composer';
import { getLogger } from '@couimet/logger-contract';
import type { LoggerEnricher } from '@couimet/logger-enricher-contract';

const serviceEnricher: LoggerEnricher = {
  enrich: (context) => ({ ...context, service: 'billing' }),
};

const logger = createLogger({ adapter: getLogger(), enrichments: [serviceEnricher] });

logger.info({ fn: 'chargeCustomer' }, 'charge started');
```

The `adapter` writes the log line. The `enrichments` array holds zero or more `LoggerEnricher` objects. The composer adds no log levels of its own, so it forwards `debug`, `info`, `warn`, and `error` to the adapter.

## API reference

### createLogger

Builds a `Logger` that enriches each call before it delegates to the adapter.

```typescript
function createLogger(params: CreateLoggerParams): Logger;
```

- `params.adapter` is the base logger that writes each line.
- `params.enrichments` is the ordered list of enrichers. Each enricher receives the context that the enricher before it returned.
- The returned logger applies the enrichers on every call, at every level.

### CreateLoggerParams

The input of `createLogger`.

```typescript
interface CreateLoggerParams {
  readonly adapter: Logger;
  readonly enrichments: readonly LoggerEnricher[];
}
```

- `adapter` is the `Logger` from `@couimet/logger-contract`.
- `enrichments` holds the enrichers in application order. An empty array passes every context through unchanged.

## License

MIT
