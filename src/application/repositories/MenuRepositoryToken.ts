import { InjectionToken } from '@angular/core';
import { MenuRepository } from './MenuRepository';

export const MENU_REPOSITORY =
  new InjectionToken<MenuRepository>('MenuRepository');