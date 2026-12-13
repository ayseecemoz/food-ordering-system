
import { Ingredient } from "../../domain/stock/Ingredients";
import { KitchenStock } from "../../domain/stock/KitchenStock";
import { Quantity } from "../../domain/value-objects/Quantity";

export class KitchenStockSeed {
  static create(): KitchenStock[] {
    const ingredients = [
      {
        code: "I001",
        name: "Beef",
        unit: "g" as const,
        reorderLevel: 1000,
        openingStock: 5000,
      },
      {
        code: "I002",
        name: "Cheese",
        unit: "g" as const,
        reorderLevel: 500,
        openingStock: 3000,
      },
      {
        code: "I003",
        name: "Bread",
        unit: "pcs" as const,
        reorderLevel: 10,
        openingStock: 50,
      },
      {
        code: "I004",
        name: "Milk",
        unit: "ml" as const,
        reorderLevel: 1000,
        openingStock: 5000,
      },
      {
        code: "I005",
        name: "Coffee",
        unit: "g" as const,
        reorderLevel: 250,
        openingStock: 1500,
      },
      {
        code: "I006",
        name: "Dough",
        unit: "g" as const,
        reorderLevel: 1000,
        openingStock: 4000,
      },
    ];

    return ingredients.map((item) => {
      const ingredient = new Ingredient(
        item.code,
        item.name,
        item.unit,
        Quantity.create(item.reorderLevel, item.unit)
      );

      return new KitchenStock(
        ingredient,
        Quantity.create(item.openingStock, item.unit)
      );
    });
  }
}
