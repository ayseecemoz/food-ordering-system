
import { Money } from "../value-objects/Money";
import { Quantity } from "../value-objects/Quantity";

export abstract class MenuItem {
  constructor(
    public readonly code: string,
    public readonly name: string,
    public readonly category: string
  ) {}

  abstract price(): Money;

  abstract ingredientsNeeded(): Map<string, Quantity>;
}
