# ts-npm-packages

[![CodeRabbit Pull Request Reviews](https://img.shields.io/coderabbit/prs/github/couimet/ts-npm-packages?label=CodeRabbit+Reviews)](https://coderabbit.ai) [![CI](https://github.com/couimet/ts-npm-packages/actions/workflows/ci.yml/badge.svg)](https://github.com/couimet/ts-npm-packages/actions/workflows/ci.yml) [![codecov](https://codecov.io/gh/couimet/ts-npm-packages/branch/main/graph/badge.svg)](https://codecov.io/gh/couimet/ts-npm-packages) [![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Jest](https://img.shields.io/badge/Jest-C21325?logo=jest&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-5FA04E?logo=nodedotjs&logoColor=white) ![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white) ![Turborepo](https://img.shields.io/badge/Turborepo-FF1E56?logo=turborepo&logoColor=white)

A monorepo for a curated family of small TypeScript packages published under the [`@couimet`](https://www.npmjs.com/~couimet) scope on npm.

## Available packages

### Dependency graph

<!-- BEGIN dependency-graph -->

```mermaid
graph LR
    detailed-error-testing -.-> detailed-error
    detailed-result -.-> detailed-error
    detailed-result-testing -.-> detailed-error
    detailed-result-testing -.-> detailed-error-testing
    detailed-result-testing -.-> detailed-result
    dynamic-testing -.-> detailed-error
    eslint-config --> eslint-plugin-barrel-imports
    execution-context -.-> detailed-error
    execution-context-http-express -.-> execution-context
    execution-context-http-express -.-> execution-context-http
    execution-context-http-express ==> express-test-support
    execution-context-http-express -.-> express-tools
    execution-context-testing --> dynamic-testing
    execution-context-testing -.-> execution-context
    express-tools -.-> detailed-error
    express-tools ==> express-test-support
    express-tools -.-> logger-contract
    express-tools-testing ==> express-test-support
    express-tools-testing -.-> express-tools
    express-tools-testing -.-> logger-contract
    logger-composer -.-> logger-contract
    logger-composer -.-> logger-enricher-contract
    logger-contract-adapters --> logger-contract
    logger-contract-testing -.-> logger-contract
    logger-enricher-contract -.-> logger-contract
    logger-enricher-execution-context -.-> execution-context
    logger-enricher-execution-context -.-> logger-contract
    logger-enricher-execution-context -.-> logger-enricher-contract
    prisma-repo -.-> detailed-error
    prisma-repo -.-> logger-contract
    prisma-repo -.-> prisma-extension-soft-delete
```

- Solid arrows (`-->`) mark a `dependencies` edge and dotted arrows (`-.->`) mark a `peerDependencies` edge.
- Thick arrows (`==>`) mark a `devDependencies` edge onto a private workspace package, which is never published.
- Other `devDependencies` are omitted.
- `markdownlint-config` is not shown because it declares no internal edge that the graph draws.

<!-- END dependency-graph -->

### Libraries

| Package                                                                                                                                                                              | Purpose                                                                                                        | Testing companion                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`@couimet/detailed-error`](packages/detailed-error/README.md) [npm](https://www.npmjs.com/package/@couimet/detailed-error)                                                          | Structured error base class with typed error codes and shared error codes.                                     | [`detailed-error-testing`](packages/detailed-error-testing/README.md) [npm](https://www.npmjs.com/package/@couimet/detailed-error-testing)          |
| [`@couimet/detailed-result`](packages/detailed-result/README.md) [npm](https://www.npmjs.com/package/@couimet/detailed-result)                                                       | Functional Result type for explicit error handling paired with `@couimet/detailed-error`.                      | [`detailed-result-testing`](packages/detailed-result-testing/README.md) [npm](https://www.npmjs.com/package/@couimet/detailed-result-testing)       |
| [`@couimet/eslint-config`](packages/eslint-config/README.md) [npm](https://www.npmjs.com/package/@couimet/eslint-config)                                                             | Shared ESLint (flat config) and Prettier configuration.                                                        | —                                                                                                                                                   |
| [`@couimet/eslint-plugin-barrel-imports`](packages/eslint-plugin-barrel-imports/README.md) [npm](https://www.npmjs.com/package/@couimet/eslint-plugin-barrel-imports)                | ESLint plugin with rules enforcing barrel import hygiene.                                                      | —                                                                                                                                                   |
| [`@couimet/execution-context`](packages/execution-context/README.md) [npm](https://www.npmjs.com/package/@couimet/execution-context)                                                 | Execution context propagating correlation id, request id, and attributes across async boundaries.              | [`execution-context-testing`](packages/execution-context-testing/README.md) [npm](https://www.npmjs.com/package/@couimet/execution-context-testing) |
| [`@couimet/execution-context-http`](packages/execution-context-http/README.md) [npm](https://www.npmjs.com/package/@couimet/execution-context-http)                                  | Framework-free HTTP transport constants (x-correlation-id, x-request-id) for execution contexts.               | —                                                                                                                                                   |
| [`@couimet/execution-context-http-express`](packages/execution-context-http-express/README.md) [npm](https://www.npmjs.com/package/@couimet/execution-context-http-express)          | Express middleware that primes an execution-context scope from the inbound correlation and request id headers. | —                                                                                                                                                   |
| [`@couimet/express-tools`](packages/express-tools/README.md) [npm](https://www.npmjs.com/package/@couimet/express-tools)                                                             | Pre-configured Express app factory with helmet, request logging, and ordered middleware registration.          | [`express-tools-testing`](packages/express-tools-testing/README.md) [npm](https://www.npmjs.com/package/@couimet/express-tools-testing)             |
| [`@couimet/logger-composer`](packages/logger-composer/README.md) [npm](https://www.npmjs.com/package/@couimet/logger-composer)                                                       | Composes a base logger with an ordered list of logger enrichers.                                               | —                                                                                                                                                   |
| [`@couimet/logger-contract`](packages/logger-contract/README.md) [npm](https://www.npmjs.com/package/@couimet/logger-contract)                                                       | Logger interface contract — libraries depend on this without committing to any logging framework.              | [`logger-contract-testing`](packages/logger-contract-testing/README.md) [npm](https://www.npmjs.com/package/@couimet/logger-contract-testing)       |
| [`@couimet/logger-contract-adapters`](packages/logger-contract-adapters/README.md) [npm](https://www.npmjs.com/package/@couimet/logger-contract-adapters)                            | Logger adapters that bridge `@couimet/logger-contract` with popular logging libraries.                         | —                                                                                                                                                   |
| [`@couimet/logger-enricher-contract`](packages/logger-enricher-contract/README.md) [npm](https://www.npmjs.com/package/@couimet/logger-enricher-contract)                            | Logger enrichment contract — a `LoggerEnricher` adds keys to the logging context.                              | —                                                                                                                                                   |
| [`@couimet/logger-enricher-execution-context`](packages/logger-enricher-execution-context/README.md) [npm](https://www.npmjs.com/package/@couimet/logger-enricher-execution-context) | Logger enricher that copies execution-context attributes and ids into each log record.                         | —                                                                                                                                                   |
| [`@couimet/markdownlint-config`](packages/markdownlint-config/README.md) [npm](https://www.npmjs.com/package/@couimet/markdownlint-config)                                           | Shared markdownlint configuration with aligned table-padding enforcement.                                      | —                                                                                                                                                   |
| [`@couimet/prisma-extension-soft-delete`](packages/prisma-extension-soft-delete/README.md) [npm](https://www.npmjs.com/package/@couimet/prisma-extension-soft-delete)                | Prisma client extension that filters soft-deleted rows with the reverse boolean is_not_deleted column naming.  | —                                                                                                                                                   |
| [`@couimet/prisma-repo`](packages/prisma-repo/README.md) [npm](https://www.npmjs.com/package/@couimet/prisma-repo)                                                                   | Base Prisma repository with typed error mapping, transaction enforcement, and soft-delete support.             | —                                                                                                                                                   |

### Testing utilities

| Package                                                                                                                                                      | Purpose                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| [`@couimet/detailed-error-testing`](packages/detailed-error-testing/README.md) [npm](https://www.npmjs.com/package/@couimet/detailed-error-testing)          | Custom Jest matchers for testing code that throws or returns `DetailedError` instances.             |
| [`@couimet/detailed-result-testing`](packages/detailed-result-testing/README.md) [npm](https://www.npmjs.com/package/@couimet/detailed-result-testing)       | Custom Jest matchers for testing code that returns `DetailedResult`.                                |
| [`@couimet/dynamic-testing`](packages/dynamic-testing/README.md) [npm](https://www.npmjs.com/package/@couimet/dynamic-testing)                               | Dynamic testing utilities with seeded randomness for TypeScript tests.                              |
| [`@couimet/execution-context-testing`](packages/execution-context-testing/README.md) [npm](https://www.npmjs.com/package/@couimet/execution-context-testing) | Test helpers that open an execution-context scope and spy on attribute additions.                   |
| [`@couimet/express-tools-testing`](packages/express-tools-testing/README.md) [npm](https://www.npmjs.com/package/@couimet/express-tools-testing)             | Test helper that starts an `@couimet/express-tools` app on an ephemeral port for route-level tests. |
| [`@couimet/logger-contract-testing`](packages/logger-contract-testing/README.md) [npm](https://www.npmjs.com/package/@couimet/logger-contract-testing)       | Zero-setup mock-logger factories for tests written against `@couimet/logger-contract`.              |

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the full Changesets workflow, pre-release publishing, and the package scaffolding script.
