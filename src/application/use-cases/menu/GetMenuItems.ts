import { MenuItem } from "../../../domain/menu/MenuItem";
import { MenuRepository } from "../../repositories/MenuRepository";

export class GetMenuItems {
  constructor(
    private readonly menuRepository: MenuRepository
  ) {}

  async execute(): Promise<MenuItem[]> {
    return this.menuRepository.findAll();
  }
}
