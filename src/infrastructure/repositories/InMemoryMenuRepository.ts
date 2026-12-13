
import { MenuItem } from "../../domain/menu/MenuItem";
import { MenuRepository } from "../../application/repositories/MenuRepository";

export class InMemoryMenuRepository implements MenuRepository {
  private items: MenuItem[] = [];

  async findAll(): Promise<MenuItem[]> {
    return [...this.items];
  }

  async findByCode(code: string): Promise<MenuItem | null> {
    return this.items.find((item) => item.code === code) ?? null;
  }

  async save(item: MenuItem): Promise<void> {
    const existingIndex = this.items.findIndex(
      (existing) => existing.code === item.code
    );

    if (existingIndex >= 0) {
      this.items[existingIndex] = item;
      return;
    }

    this.items.push(item);
  }
}
