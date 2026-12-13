
import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withComponentInputBinding,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

import { MENU_REPOSITORY } from './application/repositories/MenuRepositoryToken';
import { KITCHEN_STOCK_REPOSITORY } from './application/repositories/KitchenStockRepositoryToken';

import { InMemoryMenuRepository } from './infrastructure/repositories/InMemoryMenuRepository';
import { InMemoryKitchenStockRepository } from './infrastructure/repositories/InMemoryKitchenStockRepository';

import { initializeMenu } from './infrastructure/seed/InitializeMenu';
import { initializeKitchenStock } from './infrastructure/seed/InitializeKitchenStock';

async function startApplication(): Promise<void> {
  const menuRepository = new InMemoryMenuRepository();
  const stockRepository = new InMemoryKitchenStockRepository();

  await initializeMenu(menuRepository);
  await initializeKitchenStock(stockRepository);

  await bootstrapApplication(AppComponent, {
    providers: [
      { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
      provideIonicAngular(),
      provideRouter(
        routes,
        withPreloading(PreloadAllModules),
        withComponentInputBinding()
      ),
      { provide: MENU_REPOSITORY, useValue: menuRepository },
      { provide: KITCHEN_STOCK_REPOSITORY, useValue: stockRepository },
    ],
  });
}

startApplication().catch((error: unknown) => {
  console.error('Application startup failed:', error);
});
