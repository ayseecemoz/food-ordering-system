import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, IonFooter, IonHeader, IonToolbar } from '@ionic/angular';

import type { PrepRecipeOption } from '../../application/use-cases/prep/GetPrepRecipes';
import type { PrepBatchPreview } from '../../application/use-cases/prep/PreviewPrepBatch';
import type { PrepBatch } from '../../domain/prep/PrepBatch';
import { APP_SERVICES } from '../di/tokens';
import { describeError, formatDateTime, formatQuantity, toWholeNumber } from '../shared/format';
import { NavComponent } from '../shared/nav/nav.component';

@Component({
  selector: 'app-prep',
  templateUrl: './prep.page.html',
  imports: [IonHeader, IonToolbar, IonContent, IonFooter, FormsModule, NavComponent],
})
export class PrepPage implements OnInit {
  private readonly services = inject(APP_SERVICES);

  readonly options = signal<PrepRecipeOption[]>([]);
  readonly batches = signal<PrepBatch[]>([]);
  readonly preview = signal<PrepBatchPreview | null>(null);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly isLoading = signal(true);

  outputCode = '';
  batchCount: number | null = 1;

  readonly formatQuantity = formatQuantity;
  readonly formatDateTime = formatDateTime;

  async ngOnInit(): Promise<void> {
    try {
      const options = await this.services.getPrepRecipes.execute();

      this.options.set(options);
      this.outputCode = options[0]?.recipe.outputIngredientCode ?? '';
      await this.loadBatches();
      await this.updatePreview();
    } catch (error) {
      this.errorMessage.set(describeError(error));
    } finally {
      this.isLoading.set(false);
    }
  }

  async updatePreview(): Promise<void> {
    this.errorMessage.set('');

    const count = toWholeNumber(this.batchCount);

    if (!this.outputCode || count <= 0) {
      this.preview.set(null);

      return;
    }

    try {
      this.preview.set(await this.services.previewPrepBatch.execute(this.outputCode, count));
    } catch (error) {
      this.preview.set(null);
      this.errorMessage.set(describeError(error));
    }
  }

  async create(): Promise<void> {
    this.errorMessage.set('');
    this.successMessage.set('');

    try {
      const batch = await this.services.createPrepBatch.execute({
        outputIngredientCode: this.outputCode,
        batchCount: toWholeNumber(this.batchCount),
      });

      this.successMessage.set(`Batch ${batch.number} planned.`);
      await this.loadBatches();
    } catch (error) {
      this.errorMessage.set(describeError(error));
    }
  }

  async complete(batch: PrepBatch): Promise<void> {
    await this.run(
      () => this.services.completePrepBatch.execute(batch.number),
      `Batch ${batch.number} completed. Stock updated.`,
    );
  }

  async cancel(batch: PrepBatch): Promise<void> {
    await this.run(() => this.services.cancelPrepBatch.execute(batch.number), `Batch ${batch.number} cancelled.`);
  }

  outputName(batch: PrepBatch): string {
    const option = this.options().find(
      (candidate) => candidate.recipe.outputIngredientCode === batch.getOutputIngredientCode(),
    );

    return option?.outputName ?? batch.getOutputIngredientCode();
  }

  private async run(action: () => Promise<unknown>, success: string): Promise<void> {
    this.errorMessage.set('');
    this.successMessage.set('');

    try {
      await action();
      this.successMessage.set(success);
      await this.loadBatches();
      await this.updatePreview();
    } catch (error) {
      this.errorMessage.set(describeError(error));
    }
  }

  private async loadBatches(): Promise<void> {
    this.batches.set(await this.services.getPrepBatches.execute());
  }
}
