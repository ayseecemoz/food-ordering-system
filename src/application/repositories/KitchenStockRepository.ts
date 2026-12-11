import { Ingredient } from "../../domain/stock/Ingredients";
import { KitchenStock } from "../../domain/stock/KitchenStock";

export interface KitchenStockRepository {
  findAll(): Promise<KitchenStock[]>;
  findByIngredient(
    ingredient: Ingredient
  ): Promise<KitchenStock | null>;
  save(stock: KitchenStock): Promise<void>;
}