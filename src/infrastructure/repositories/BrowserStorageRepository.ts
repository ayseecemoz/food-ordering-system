import type { Repository } from '../../application/repositories/Repository';
import type { KeyValueStorage } from '../storage/KeyValueStorage';

/** Converts an entity to a JSON-safe snapshot and back. */
export interface EntityMapper<T, S> {
  toSnapshot(entity: T): S;
  fromSnapshot(snapshot: S): T;
}

interface StoredRecord<Id, S> {
  id: Id;
  data: S;
}

/**
 * Generic repository that persists snapshots as JSON in browser storage,
 * so data survives page reloads. Every read builds fresh domain objects.
 */
export class BrowserStorageRepository<T, Id, S> implements Repository<T, Id> {
  constructor(
    private readonly storage: KeyValueStorage,
    private readonly storageKey: string,
    private readonly mapper: EntityMapper<T, S>,
    private readonly idOf: (entity: T) => Id,
  ) {}

  async findAll(): Promise<T[]> {
    return this.readRecords().map((record) => this.mapper.fromSnapshot(record.data));
  }

  async findById(id: Id): Promise<T | null> {
    const record = this.readRecords().find((candidate) => candidate.id === id);

    return record ? this.mapper.fromSnapshot(record.data) : null;
  }

  async save(entity: T): Promise<void> {
    const id = this.idOf(entity);
    const records = this.readRecords();
    const record: StoredRecord<Id, S> = {
      id,
      data: this.mapper.toSnapshot(entity),
    };
    const index = records.findIndex((candidate) => candidate.id === id);

    if (index >= 0) {
      records[index] = record;
    } else {
      records.push(record);
    }

    this.writeRecords(records);
  }

  async delete(id: Id): Promise<void> {
    this.writeRecords(this.readRecords().filter((candidate) => candidate.id !== id));
  }

  private readRecords(): StoredRecord<Id, S>[] {
    const raw = this.storage.getItem(this.storageKey);

    if (!raw) {
      return [];
    }

    try {
      const parsed: unknown = JSON.parse(raw);

      return Array.isArray(parsed) ? (parsed as StoredRecord<Id, S>[]) : [];
    } catch {
      // Corrupted data is treated as empty so the app can start again.
      return [];
    }
  }

  private writeRecords(records: StoredRecord<Id, S>[]): void {
    this.storage.setItem(this.storageKey, JSON.stringify(records));
  }
}
