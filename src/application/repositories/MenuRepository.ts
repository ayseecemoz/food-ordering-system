import type { MenuItem } from '../../domain/menu/MenuItem';

import type { Repository } from './Repository';

/** Menu items are identified by their menu code (e.g. "D001"). */
export type MenuRepository = Repository<MenuItem, string>;
