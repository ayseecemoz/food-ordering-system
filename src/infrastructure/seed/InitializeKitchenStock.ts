
import { KitchenStockRepository } from "../../application/repositories/KitchenStockRepository";
import { KitchenStockSeed } from "./KitchenStockSeed";

export async function initializeKitchenStock(
  repository: KitchenStockRepository
): Promise<void> {
  const stocks = KitchenStockSeed.create();

  for (const stock of stocks) {
    await repository.save(stock);
  }
}
