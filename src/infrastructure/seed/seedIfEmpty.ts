import type { Repository } from '../../application/repositories/Repository';

/**
 * Fills an empty repository with starting data. Returns false (and changes
 * nothing) when the repository already holds data, so a reload never
 * overwrites what the user has done.
 */
export async function seedIfEmpty<T, Id>(repository: Repository<T, Id>, entities: readonly T[]): Promise<boolean> {
  const existing = await repository.findAll();

  if (existing.length > 0) {
    return false;
  }

  for (const entity of entities) {
    await repository.save(entity);
  }

  return true;
}
