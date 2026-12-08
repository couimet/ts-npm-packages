import { createLogger } from '../index';

import type { LoggingContext } from '@couimet/logger-contract';
import { createMockLogger } from '@couimet/logger-contract-testing';
import type { LoggerEnricher } from '@couimet/logger-enricher-contract';

const CALLER_CONTEXT: LoggingContext = { fn: 'someFunction' };
const MESSAGE = 'some message';
const FIRST_ENRICHMENT = { first: '1' };
const SECOND_ENRICHMENT = { second: '2' };

describe('createLogger', () => {
  it('applies enrichments in array order per call', () => {
    const adapter = createMockLogger();
    const firstEnricher: LoggerEnricher = { enrich: jest.fn((context: LoggingContext) => ({ ...context, ...FIRST_ENRICHMENT })) };
    const secondEnricher: LoggerEnricher = { enrich: jest.fn((context: LoggingContext) => ({ ...context, ...SECOND_ENRICHMENT })) };
    const logger = createLogger({ adapter, enrichments: [firstEnricher, secondEnricher] });

    logger.info(CALLER_CONTEXT, MESSAGE);

    expect(firstEnricher.enrich).toHaveBeenCalledWith(CALLER_CONTEXT);
    expect(secondEnricher.enrich).toHaveBeenCalledWith({ ...CALLER_CONTEXT, ...FIRST_ENRICHMENT });
    expect(adapter.info).toHaveBeenCalledWith({ ...CALLER_CONTEXT, ...FIRST_ENRICHMENT, ...SECOND_ENRICHMENT }, MESSAGE);
  });

  it('passes the context through unchanged without enrichments', () => {
    const adapter = createMockLogger();
    const logger = createLogger({ adapter, enrichments: [] });

    logger.warn(CALLER_CONTEXT, MESSAGE);

    expect(adapter.warn).toHaveBeenCalledWith(CALLER_CONTEXT, MESSAGE);
  });

  it('delegates every log level through the composed instance', () => {
    const adapter = createMockLogger();
    const logger = createLogger({ adapter, enrichments: [] });

    logger.debug(CALLER_CONTEXT, MESSAGE);
    logger.info(CALLER_CONTEXT, MESSAGE);
    logger.warn(CALLER_CONTEXT, MESSAGE);
    logger.error(CALLER_CONTEXT, MESSAGE);

    expect(adapter.debug).toHaveBeenCalledWith(CALLER_CONTEXT, MESSAGE);
    expect(adapter.info).toHaveBeenCalledWith(CALLER_CONTEXT, MESSAGE);
    expect(adapter.warn).toHaveBeenCalledWith(CALLER_CONTEXT, MESSAGE);
    expect(adapter.error).toHaveBeenCalledWith(CALLER_CONTEXT, MESSAGE);
  });
});
