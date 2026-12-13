
import { MenuRepository } from "../../application/repositories/MenuRepository";
import { MenuSeed } from "./MenuSeed";

export async function initializeMenu(
  repository: MenuRepository
): Promise<void> {
  const items = MenuSeed.create();

  for (const item of items) {
    await repository.save(item);
  }
}
