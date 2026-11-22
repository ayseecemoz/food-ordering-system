
import { TrackedDocument } from "../TrackedDocument";
import { OrderLine } from "./OrderLine";
import { Money } from "../value-objects/Money";

export type OrderStatus =
  | "Cart"
  | "Placed"
  | "Preparing"
  | "OnTheWay"
  | "Delivered"
  | "Cancelled";

export class Order extends TrackedDocument<OrderStatus> {
  private lines: OrderLine[] = [];

  constructor(
    number: string,
    private readonly customerId: string
  ) {
    super(number, new Date(), "Cart");

    if (!customerId.trim()) {
      throw new Error("Customer ID is required");
    }
  }

  getCustomerId(): string {
    return this.customerId;
  }

  getLines(): OrderLine[] {
    return [...this.lines];
  }

  addItem(line: OrderLine): void {
    if (this.getStatus() !== "Cart") {
      throw new Error("Items can only be added to a cart");
    }

    const existing = this.lines.find(
      item => item.menuItem.code === line.menuItem.code
    );

    if (existing) {
      existing.increaseQuantity(line.getQuantity());
    } else {
      this.lines.push(line);
    }
  }

  removeItem(code: string): void {
    if (this.getStatus() !== "Cart") {
      throw new Error("Items can only be removed from a cart");
    }

    this.lines = this.lines.filter(
      line => line.menuItem.code !== code
    );
  }

  getSubtotal(): Money {
    const total = this.lines.reduce(
      (sum, line) => sum + line.getSubtotal().getAmount(),
      0
    );

    return Money.create(total);
  }

  place(): void {
    if (this.lines.length === 0) {
      throw new Error("Cannot place an empty order");
    }

    this.transitionTo("Placed", ["Placed"]);
  }

  startPreparing(): void {
    this.transitionTo("Preparing", ["Preparing"]);
  }

  sendOnTheWay(): void {
    this.transitionTo("OnTheWay", ["OnTheWay"]);
  }

  deliver(): void {
    this.transitionTo("Delivered", ["Delivered"]);
  }

  cancel(): void {
    this.transitionTo("Cancelled", ["Cancelled"]);
  }
}
