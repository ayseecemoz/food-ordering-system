
import { KitchenStock } from "../../../domain/stock/KitchenStock";
import { KitchenStockRepository } from "../../repositories/KitchenStockRepository";

export class GetKitchenStocks {
  constructor(
    private readonly stockRepository: KitchenStockRepository
  ) {}

  async execute(): Promise<KitchenStock[]> {
    return this.stockRepository.findAll();
  }
}
