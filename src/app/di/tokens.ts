import { InjectionToken } from '@angular/core';

import type { AppServices } from '../../application/AppServices';
import type { KeyValueStorage } from '../../infrastructure/storage/KeyValueStorage';

export const APP_SERVICES = new InjectionToken<AppServices>('AppServices');
export const APP_STORAGE = new InjectionToken<KeyValueStorage>('AppStorage');
