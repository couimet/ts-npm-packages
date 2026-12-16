import { SoftDeleteConfig } from '../index';

describe('SoftDeleteConfig', () => {
  it('uses default column names', () => {
    const config = new SoftDeleteConfig();

    expect(config.activeFilter).toStrictEqual({ is_not_deleted: true });
    expect(config.activeMarker).toStrictEqual({ is_not_deleted: true });
    expect(config.activeMarker).toBe(config.activeFilter);
    expect(Object.isFrozen(config.activeFilter)).toBe(true);
    expect(config.softDeleteMarker()).toStrictEqual({
      is_not_deleted: null,
      deleted_at: expect.any(Date),
    });
  });

  it('accepts custom column names', () => {
    const config = new SoftDeleteConfig({ isNotDeletedColumn: 'active', deletedAtColumn: 'removed_at' });

    expect(config.activeFilter).toStrictEqual({ active: true });
    expect(config.activeMarker).toStrictEqual({ active: true });
    expect(config.softDeleteMarker()).toStrictEqual({
      active: null,
      removed_at: expect.any(Date),
    });
  });
});
