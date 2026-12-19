import { bootstrapApplication } from '@angular/platform-browser';
import {
  PreloadAllModules,
  RouteReuseStrategy,
  provideRouter,
  withComponentInputBinding,
  withPreloading,
} from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { buildAppServices, pickStorage, seedAppData } from './app/di/composeApp';
import { APP_SERVICES, APP_STORAGE } from './app/di/tokens';
import { SystemClock } from './domain/Clock';

async function startApplication(): Promise<void> {
  const clock = new SystemClock();
  const storage = pickStorage();
  const services = buildAppServices(storage, clock);

  // Only fills repositories that are empty, so saved data is never overwritten.
  await seedAppData(services, clock);

  await bootstrapApplication(AppComponent, {
    providers: [
      { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
      provideIonicAngular(),
      provideRouter(routes, withPreloading(PreloadAllModules), withComponentInputBinding()),
      { provide: APP_SERVICES, useValue: services },
      { provide: APP_STORAGE, useValue: storage },
    ],
  });
}

startApplication().catch((error: unknown) => {
  console.error('Application startup failed:', error);
});
