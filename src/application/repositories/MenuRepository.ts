import { MenuItem } from "../../domain/menu/MenuItem";

export interface MenuRepository {
  findAll(): Promise<MenuItem[]>;
  findByCode(code: string): Promise<MenuItem | null>;
  save(item: MenuItem): Promise<void>;
}