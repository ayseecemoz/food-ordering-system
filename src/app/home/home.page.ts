
import {
  Component,
  Inject,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonBadge,
  IonIcon,
} from '@ionic/angular';

import { MenuRepository } from '../../application/repositories/MenuRepository';
import { MENU_REPOSITORY } from '../../application/repositories/MenuRepositoryToken';
import { GetMenuItems } from '../../application/use-cases/menu/GetMenuItems';
import { MenuItem } from '../../domain/menu/MenuItem';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonBadge,
    IonIcon,
  ],
})
export class HomePage implements OnInit {
  menuItems: MenuItem[] = [];
  isLoading = true;
  errorMessage = '';

  private readonly getMenuItems: GetMenuItems;

  constructor(
    @Inject(MENU_REPOSITORY) menuRepository: MenuRepository,
    private readonly cdr: ChangeDetectorRef
  ) {
    this.getMenuItems = new GetMenuItems(menuRepository);
  }

  async ngOnInit(): Promise<void> {
    try {
      console.log('F1: Loading menu items...');

      this.menuItems = await this.getMenuItems.execute();

      console.log('F1: Loaded items:', this.menuItems);
    } catch (error) {
      console.error('F1 menu loading error:', error);
      this.errorMessage = 'Menu could not be loaded. Please try again.';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }
}
