import { Ingredient } from "../../domain/stock/Ingredients";
import { KitchenStock } from "../../domain/stock/KitchenStock";
import { KitchenStockRepository } from "../../application/repositories/KitchenStockRepository";

export class InMemoryKitchenStockRepository
  implements KitchenStockRepository
{
  private stocks: KitchenStock[] = [];

  async findAll(): Promise<KitchenStock[]> {
    return [...this.stocks];
  }

  async findByIngredient(
    ingredient: Ingredient
  ): Promise<KitchenStock | null> {
    return (
      this.stocks.find(
        (stock) => stock.ingredient.code === ingredient.code
      ) ?? null
    );
  }

  async save(stock: KitchenStock): Promise<void> {
    const existingIndex = this.stocks.findIndex(
      (existing) => existing.ingredient.code === stock.ingredient.code
    );

    if (existingIndex >= 0) {
      this.stocks[existingIndex] = stock;
      return;
    }

    this.stocks.push(stock);
  }
}