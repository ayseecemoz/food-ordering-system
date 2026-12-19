import type { MenuItem } from '../../../domain/menu/MenuItem';
import type { MenuRepository } from '../../repositories/MenuRepository';

export interface MenuFilter {
  /** Matches name, code or category, ignoring case and surrounding spaces. */
  query?: string;
  category?: string;
}

export class GetMenuItems {
  constructor(private readonly menuRepository: MenuRepository) {}

  async execute(filter: MenuFilter = {}): Promise<MenuItem[]> {
    const items = await this.menuRepository.findAll();
    const query = filter.query?.trim().toLowerCase() ?? '';

    return items.filter((item) => {
      if (filter.category && item.category !== filter.category) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [item.name, item.code, item.category].some((text) => text.toLowerCase().includes(query));
    });
  }
}
