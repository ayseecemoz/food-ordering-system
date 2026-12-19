import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { IonContent, IonFooter, IonHeader, IonToolbar } from '@ionic/angular';

import type { DashboardSummary } from '../../application/use-cases/dashboard/GetDashboardSummary';
import type { OrderStatus } from '../../domain/order/Order';
import { DEMO_VIDEO_URL } from '../../environments/demo';
import { resetAppData } from '../di/composeApp';
import { APP_SERVICES, APP_STORAGE } from '../di/tokens';
import { describeError, formatMoney, formatQuantity } from '../shared/format';
import { NavComponent } from '../shared/nav/nav.component';

const STATUS_ORDER: OrderStatus[] = ['Placed', 'Preparing', 'OnTheWay', 'Delivered', 'Cancelled'];

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  imports: [IonHeader, IonToolbar, IonContent, IonFooter, NavComponent],
})
export class DashboardPage implements OnInit {
  private readonly services = inject(APP_SERVICES);
  private readonly storage = inject(APP_STORAGE);

  readonly summary = signal<DashboardSummary | null>(null);
  readonly errorMessage = signal('');

  readonly statuses = STATUS_ORDER;
  readonly demoVideoUrl = DEMO_VIDEO_URL;

  readonly formatMoney = formatMoney;
  readonly formatQuantity = formatQuantity;

  async ngOnInit(): Promise<void> {
    await this.load();
  }

  async resetDemoData(): Promise<void> {
    try {
      await resetAppData(this.storage, this.services);
      await this.load();
    } catch (error) {
      this.errorMessage.set(describeError(error));
    }
  }

  private async load(): Promise<void> {
    try {
      this.summary.set(await this.services.getDashboardSummary.execute());
    } catch (error) {
      this.errorMessage.set(describeError(error));
    }
  }
}
