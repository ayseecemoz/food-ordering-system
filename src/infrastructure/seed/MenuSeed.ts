
import { MenuItem } from "../../domain/menu/MenuItem";
import { Dish } from "../../domain/menu/Dish";
import { Beverage } from "../../domain/menu/Beverage";
import { Recipe } from "../../domain/menu/Recipe";
import { Money } from "../../domain/value-objects/Money";
import { Quantity } from "../../domain/value-objects/Quantity";

export class MenuSeed {
  static create(): MenuItem[] {
    const burger = new Dish(
      "D001",
      "Classic Burger",
      "Main Course",
      Money.create(280),
      new Recipe(
        new Map([
          ["bread", Quantity.create(1, "pcs")],
          ["beef", Quantity.create(150, "g")],
        ])
      )
    );

    const pizza = new Dish(
      "D002",
      "Margherita Pizza",
      "Main Course",
      Money.create(320),
      new Recipe(
        new Map([
          ["dough", Quantity.create(200, "g")],
          ["cheese", Quantity.create(100, "g")],
        ])
      )
    );

    const latte = new Beverage(
      "B001",
      "Latte",
      "Beverage",
      Money.create(120),
      new Recipe(
        new Map([
          ["coffee", Quantity.create(18, "g")],
          ["milk", Quantity.create(200, "ml")],
        ])
      ),
      "M"
    );

    return [burger, pizza, latte];
  }
}
