import { type ExtensionConfig, softDeleteExtension } from '../index';

const FILTERED_OPERATIONS = [
  'findFirst',
  'findFirstOrThrow',
  'findMany',
  'findUnique',
  'findUniqueOrThrow',
  'count',
  'aggregate',
  'groupBy',
  'update',
  'updateMany',
];

interface QueryParams {
  model?: string;
  operation: string;
  args: { where?: Record<string, unknown>; data?: Record<string, unknown> };
  query: (args: { where?: Record<string, unknown>; data?: Record<string, unknown> }) => unknown;
}

function runAllOperations(config: ExtensionConfig, params: Omit<QueryParams, 'query'>) {
  const query = jest.fn((args: QueryParams['args']) => ({ args }));
  const extension = softDeleteExtension(config);
  const result = extension.query.$allOperations({ ...params, query });
  return { query, result, extension };
}

describe('softDeleteExtension', () => {
  it('returns a named Prisma extension', () => {
    const extension = softDeleteExtension({ models: {} });

    expect(extension.name).toBe('softDelete');
    expect(extension.query).toHaveProperty('$allOperations');
  });

  it.each(FILTERED_OPERATIONS)('adds the active filter to %s for a configured model', (operation) => {
    const args = { where: { label: 'sample' } };
    const { query, result } = runAllOperations({ models: { TestEntity: true } }, { model: 'TestEntity', operation, args });

    expect(query).toHaveBeenCalledWith({ where: { label: 'sample', is_not_deleted: true } });
    expect(result).toStrictEqual({ args: { where: { label: 'sample', is_not_deleted: true } } });
  });

  it('forces the active filter value when the caller supplies the same key', () => {
    const args = { where: { is_not_deleted: false, label: 'sample' } };
    const { query } = runAllOperations({ models: { TestEntity: true } }, { model: 'TestEntity', operation: 'findMany', args });

    expect(query).toHaveBeenCalledWith({ where: { is_not_deleted: true, label: 'sample' } });
  });

  it('adds the active filter when the caller supplies no where clause', () => {
    const args = { data: { label: 'sample' } };
    const { query } = runAllOperations({ models: { TestEntity: true } }, { model: 'TestEntity', operation: 'updateMany', args });

    expect(query).toHaveBeenCalledWith({ data: { label: 'sample' }, where: { is_not_deleted: true } });
  });

  it.each(['create', 'delete', 'upsert'])('passes %s through without a where filter', (operation) => {
    const args = { where: { id: 1 }, data: { label: 'sample' } };
    const { query } = runAllOperations({ models: { TestEntity: true } }, { model: 'TestEntity', operation, args });

    expect(query).toHaveBeenCalledWith(args);
    expect(args).toStrictEqual({ where: { id: 1 }, data: { label: 'sample' } });
  });

  it('passes through a model that is not configured', () => {
    const args = { where: { label: 'sample' } };
    const { query } = runAllOperations({ models: { TestEntity: true } }, { model: 'OtherModel', operation: 'findMany', args });

    expect(query).toHaveBeenCalledWith(args);
    expect(args).toStrictEqual({ where: { label: 'sample' } });
  });

  it('passes through a query with no model name', () => {
    const args = { where: { label: 'sample' } };
    const { query } = runAllOperations({ models: { TestEntity: true } }, { operation: 'findMany', args });

    expect(query).toHaveBeenCalledWith(args);
    expect(args).toStrictEqual({ where: { label: 'sample' } });
  });

  it('uses custom column names for a configured model', () => {
    const args = { where: { label: 'sample' } };
    const { query } = runAllOperations(
      { models: { Comment: { isNotDeletedColumn: 'active', deletedAtColumn: 'removed_at' } } },
      { model: 'Comment', operation: 'findMany', args },
    );

    expect(query).toHaveBeenCalledWith({ where: { label: 'sample', active: true } });
  });
});
