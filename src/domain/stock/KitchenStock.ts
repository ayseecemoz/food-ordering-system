
import { Ingredient } from "./Ingredients";
import { Quantity } from "../value-objects/Quantity";

export type StockRecordKind =
  | "Receipt"
  | "Usage"
  | "CountAdjustment";

export interface StockRecord {
  date: Date;
  kind: StockRecordKind;
  quantity: Quantity;
  resultingBalance: Quantity;
  reason?: string;
}

export class KitchenStock {
  private onHand: Quantity;
  private reserved: Quantity;
  private history: StockRecord[] = [];

  constructor(
    public readonly ingredient: Ingredient,
    openingStock: Quantity
  ) {
    if (openingStock.getUnit() !== ingredient.unit) {
      throw new Error("Unit mismatch");
    }

    this.onHand = openingStock;
    this.reserved = Quantity.create(0, ingredient.unit);
  }

  getOnHand(): Quantity {
    return this.onHand;
  }

  getReserved(): Quantity {
    return this.reserved;
  }

  getAvailable(): Quantity {
    return this.onHand.subtract(this.reserved);
  }

  getHistory(): StockRecord[] {
    return [...this.history];
  }

  private checkUnit(quantity: Quantity): void {
    if (quantity.getUnit() !== this.ingredient.unit) {
      throw new Error("Unit mismatch");
    }
  }

  receipt(quantity: Quantity): void {
    this.checkUnit(quantity);

    this.onHand = this.onHand.add(quantity);

    this.addRecord("Receipt", quantity);
  }

  usage(quantity: Quantity, reason: string): void {
    this.checkUnit(quantity);

    if (quantity.getAmount() > this.getAvailable().getAmount()) {
      throw new Error("Insufficient stock");
    }

    this.onHand = this.onHand.subtract(quantity);

    this.addRecord("Usage", quantity, reason);
  }

  reserve(quantity: Quantity): void {
    this.checkUnit(quantity);

    if (quantity.getAmount() > this.getAvailable().getAmount()) {
      throw new Error("Insufficient stock");
    }

    this.reserved = this.reserved.add(quantity);
  }

  releaseReservation(quantity: Quantity): void {
    this.checkUnit(quantity);

    this.reserved = this.reserved.subtract(quantity);
  }

  consumeReserved(quantity: Quantity): void {
    this.checkUnit(quantity);

    this.onHand = this.onHand.subtract(quantity);
    this.reserved = this.reserved.subtract(quantity);

    this.addRecord("Usage", quantity, "Cooking");
  }

  countAdjustment(
    countedQuantity: Quantity,
    reason: string
  ): void {
    this.checkUnit(countedQuantity);

    if (!reason.trim()) {
      throw new Error("Adjustment reason is required");
    }

    if (countedQuantity.getAmount() < this.reserved.getAmount()) {
      throw new Error("Counted stock cannot be below reserved stock");
    }

    const difference =
      countedQuantity.getAmount() - this.onHand.getAmount();

    this.onHand = countedQuantity;

    this.addRecord(
      "CountAdjustment",
      Quantity.create(
        Math.abs(difference),
        this.ingredient.unit
      ),
      reason
    );
  }

  private addRecord(
    kind: StockRecordKind,
    quantity: Quantity,
    reason?: string
  ): void {
    this.history.push({
      date: new Date(),
      kind,
      quantity,
      resultingBalance: this.onHand,
      ...(reason !== undefined ? { reason } : {})
    });
  }
}
