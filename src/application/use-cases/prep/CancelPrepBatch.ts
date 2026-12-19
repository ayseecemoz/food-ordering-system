import { EntityNotFoundError } from '../../../domain/errors/DomainError';
import type { PrepBatch } from '../../../domain/prep/PrepBatch';
import type { PrepBatchRepository } from '../../repositories/PrepBatchRepository';

export class CancelPrepBatch {
  constructor(private readonly batchRepository: PrepBatchRepository) {}

  async execute(batchNumber: string): Promise<PrepBatch> {
    const batch = await this.batchRepository.findById(batchNumber);

    if (!batch) {
      throw new EntityNotFoundError(`Prep batch ${batchNumber} does not exist`);
    }

    batch.cancel();
    await this.batchRepository.save(batch);

    return batch;
  }
}
