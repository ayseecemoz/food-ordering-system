import type { MenuRepository } from '../../application/repositories/MenuRepository';
import type { MenuItem } from '../../domain/menu/MenuItem';

import { InMemoryRepository } from './InMemoryRepository';

export class InMemoryMenuRepository extends InMemoryRepository<MenuItem, string> implements MenuRepository {
  constructor() {
    super((item) => item.code);
  }
}
