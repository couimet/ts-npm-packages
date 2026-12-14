# @couimet/logger-enricher-contract

[![npm version](https://img.shields.io/npm/v/@couimet/logger-enricher-contract)](https://www.npmjs.com/package/@couimet/logger-enricher-contract) [![npm downloads](https://img.shields.io/npm/dm/@couimet/logger-enricher-contract)](https://www.npmjs.com/package/@couimet/logger-enricher-contract) [![Coverage](https://codecov.io/gh/couimet/ts-npm-packages/branch/main/graph/badge.svg?flag=logger-enricher-contract)](https://codecov.io/gh/couimet/ts-npm-packages?flags%5B0%5D=logger-enricher-contract)

`@couimet/logger-enricher-contract` defines the `LoggerEnricher` contract. An enricher receives a logging context and returns the context to write, with extra keys when it adds them. An enricher must not mutate the input, and it may return the input unchanged when it adds nothing. A logger composer runs an ordered list of enrichers before it writes each log line. The package carries no runtime code, so a consumer pays only the type import.

## Install

```bash
pnpm add @couimet/logger-enricher-contract
```

The package declares `@couimet/logger-contract` as a peer dependency. pnpm or npm installs the peer automatically.

## Usage

Implement the contract in the module that owns the extra data:

```typescript
import type { LoggerEnricher } from '@couimet/logger-enricher-contract';
import type { LoggingContext } from '@couimet/logger-contract';

export const serviceEnricher: LoggerEnricher = {
  enrich(context: LoggingContext): LoggingContext {
    return { ...context, service: 'billing' };
  },
};
```

Pass the enricher to [`@couimet/logger-composer`](https://github.com/couimet/ts-npm-packages/tree/main/packages/logger-composer) `createLogger` through its `enrichments` array. The composer applies the enrichers in array order. Each enricher sees the output of the one before it.

## API reference

### LoggerEnricher

The contract for one enrichment step.

```typescript
interface LoggerEnricher {
  enrich(context: LoggingContext): LoggingContext;
}
```

- `enrich(context)` receives the context of one log call and returns the context to write. It must not mutate the input, and it may return the input unchanged when it adds no keys.

## License

MIT
