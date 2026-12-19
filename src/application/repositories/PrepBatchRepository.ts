import type { PrepBatch, PrepBatchStatus } from '../../domain/prep/PrepBatch';

import type { Repository } from './Repository';

/** Prep batches are identified by their batch number (e.g. "PB-0001"). */
export interface PrepBatchRepository extends Repository<PrepBatch, string> {
  findByStatus(status: PrepBatchStatus): Promise<PrepBatch[]>;
}
