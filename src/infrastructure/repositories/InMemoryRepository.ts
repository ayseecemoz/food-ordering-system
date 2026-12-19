import type { Repository } from '../../application/repositories/Repository';

/**
 * Generic repository that keeps entities in a Map. Used by unit tests and as
 * the base of the specific in-memory repositories.
 */
export class InMemoryRepository<T, Id> implements Repository<T, Id> {
  private readonly entities = new Map<Id, T>();

  constructor(private readonly idOf: (entity: T) => Id) {}

  async findAll(): Promise<T[]> {
    return [...this.entities.values()];
  }

  async findById(id: Id): Promise<T | null> {
    return this.entities.get(id) ?? null;
  }

  async save(entity: T): Promise<void> {
    this.entities.set(this.idOf(entity), entity);
  }

  async delete(id: Id): Promise<void> {
    this.entities.delete(id);
  }
}
