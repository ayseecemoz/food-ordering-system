
import { Quantity } from "../value-objects/Quantity";

export class Ingredient {
  constructor(
    public readonly code: string,
    public readonly name: string,
    public readonly unit: "g" | "ml" | "pcs",
    public readonly reorderLevel: Quantity,
    public readonly prepared: boolean = false
  ) {
    if (reorderLevel.getUnit() !== unit) {
      throw new Error("Unit mismatch");
    }
  }
}
