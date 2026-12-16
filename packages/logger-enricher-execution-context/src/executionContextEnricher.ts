import { ExecutionContext } from '@couimet/execution-context';
import type { LoggingContext } from '@couimet/logger-contract';
import type { LoggerEnricher } from '@couimet/logger-enricher-contract';

const CORRELATION_ID_KEY = 'correlation_id';
const REQUEST_ID_KEY = 'request_id';

export const executionContextEnricher: LoggerEnricher = {
  enrich(context: LoggingContext): LoggingContext {
    if (!ExecutionContext.isActive()) {
      return context;
    }

    return {
      ...ExecutionContext.getAttributes(),
      ...context,
      [CORRELATION_ID_KEY]: ExecutionContext.correlationId.toString(),
      [REQUEST_ID_KEY]: ExecutionContext.requestId.toString(),
    };
  },
};
