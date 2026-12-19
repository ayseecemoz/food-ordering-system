import type { PrepBatch } from '../../../domain/prep/PrepBatch';
import type { PrepBatchRepository } from '../../repositories/PrepBatchRepository';

export class GetPrepBatches {
  constructor(private readonly batchRepository: PrepBatchRepository) {}

  /** Newest batches first. */
  async execute(): Promise<PrepBatch[]> {
    const batches = await this.batchRepository.findAll();

    return [...batches].sort((a, b) => b.number.localeCompare(a.number));
  }
}
