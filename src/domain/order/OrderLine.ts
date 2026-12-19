import { ValidationError } from '../errors/DomainError';
import type { MenuItem } from '../menu/MenuItem';
import { Money } from '../value-objects/Money';

export class OrderLine {
  private quantity: number;

  constructor(
    public readonly menuItem: MenuItem,
    quantity: number,
  ) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new ValidationError('Quantity must be a positive integer');
    }

    this.quantity = quantity;
  }

  getQuantity(): number {
    return this.quantity;
  }

  getMenuItem(): MenuItem {
    return this.menuItem;
  }

  getSubtotal(): Money {
    return Money.create(this.menuItem.price().getAmount() * this.quantity);
  }

  increaseQuantity(amount: number): void {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new ValidationError('Invalid quantity');
    }

    this.quantity += amount;
  }

  decreaseQuantity(amount: number): void {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new ValidationError('Invalid quantity');
    }

    if (amount > this.quantity) {
      throw new ValidationError('Insufficient order quantity');
    }

    this.quantity -= amount;
  }
}
