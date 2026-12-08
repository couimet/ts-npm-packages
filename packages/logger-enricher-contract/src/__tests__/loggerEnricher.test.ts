import type { LoggerEnricher } from '../index';

import type { LoggingContext } from '@couimet/logger-contract';

const CALLER_CONTEXT: LoggingContext = { fn: 'someFunction' };
const SERVICE_NAME = 'billing';

const createServiceEnricher = (): LoggerEnricher => ({
  enrich: (context) => ({ ...context, service: SERVICE_NAME }),
});

describe('LoggerEnricher', () => {
  it('adds keys to the logging context', () => {
    const enricher = createServiceEnricher();

    expect(enricher.enrich(CALLER_CONTEXT)).toStrictEqual({ fn: 'someFunction', service: SERVICE_NAME });
  });

  it('leaves the caller context unchanged', () => {
    const enricher = createServiceEnricher();
    const context: LoggingContext = { ...CALLER_CONTEXT };

    enricher.enrich(context);

    expect(context).toStrictEqual(CALLER_CONTEXT);
  });
});
