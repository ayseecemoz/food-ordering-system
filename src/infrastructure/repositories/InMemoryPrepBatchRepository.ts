import type { PrepBatchRepository } from '../../application/repositories/PrepBatchRepository';
import type { PrepBatch, PrepBatchStatus } from '../../domain/prep/PrepBatch';

import { InMemoryRepository } from './InMemoryRepository';

export class InMemoryPrepBatchRepository extends InMemoryRepository<PrepBatch, string> implements PrepBatchRepository {
  constructor() {
    super((batch) => batch.number);
  }

  async findByStatus(status: PrepBatchStatus): Promise<PrepBatch[]> {
    const batches = await this.findAll();

    return batches.filter((batch) => batch.getStatus() === status);
  }
}
