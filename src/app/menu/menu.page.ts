import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, IonFooter, IonHeader, IonToolbar } from '@ionic/angular';

import type { MenuItemDetail } from '../../application/use-cases/menu/GetMenuItemDetail';
import type { MenuItem } from '../../domain/menu/MenuItem';
import { APP_SERVICES } from '../di/tokens';
import { describeError, formatMoney, formatQuantity } from '../shared/format';
import { NavComponent } from '../shared/nav/nav.component';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  imports: [IonHeader, IonToolbar, IonContent, IonFooter, FormsModule, NavComponent],
})
export class MenuPage implements OnInit {
  private readonly services = inject(APP_SERVICES);

  readonly items = signal<MenuItem[]>([]);
  readonly categories = signal<string[]>([]);
  readonly selectedCategory = signal('');
  readonly detail = signal<MenuItemDetail | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  query = '';

  readonly formatMoney = formatMoney;
  readonly formatQuantity = formatQuantity;

  async ngOnInit(): Promise<void> {
    try {
      const all = await this.services.getMenuItems.execute();

      this.categories.set([...new Set(all.map((item) => item.category))]);
      await this.refresh();
    } catch (error) {
      this.errorMessage.set(describeError(error));
    } finally {
      this.isLoading.set(false);
    }
  }

  async onQueryChange(value: string): Promise<void> {
    this.query = value;
    await this.refresh();
  }

  async chooseCategory(category: string): Promise<void> {
    this.selectedCategory.set(category);
    await this.refresh();
  }

  async open(code: string): Promise<void> {
    try {
      this.detail.set(await this.services.getMenuItemDetail.execute(code));
    } catch (error) {
      this.errorMessage.set(describeError(error));
    }
  }

  close(): void {
    this.detail.set(null);
  }

  private async refresh(): Promise<void> {
    const items = await this.services.getMenuItems.execute({
      query: this.query,
      category: this.selectedCategory(),
    });

    this.items.set(items);
  }
}
