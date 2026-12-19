/**
 * Generic persistence contract shared by every aggregate.
 * `T` is the entity type and `Id` the type of its identifier.
 */
export interface Repository<T, Id> {
  findAll(): Promise<T[]>;
  findById(id: Id): Promise<T | null>;
  save(entity: T): Promise<void>;
  delete(id: Id): Promise<void>;
}
