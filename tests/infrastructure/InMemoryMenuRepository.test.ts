
import { describe, it, expect } from "vitest";
import { InMemoryMenuRepository } from "../../src/infrastructure/repositories/InMemoryMenuRepository";
import { Dish } from "../../src/domain/menu/Dish";
import { Recipe } from "../../src/domain/menu/Recipe";
import { Money } from "../../src/domain/value-objects/Money";
import { Quantity } from "../../src/domain/value-objects/Quantity";

function createDish(
  code: string,
  name: string,
  price: number
): Dish {
  const recipe = new Recipe(
    new Map([
      ["flour", Quantity.create(100, "g")]
    ])
  );

  return new Dish(
    code,
    name,
    "Main Course",
    Money.create(price),
    recipe
  );
}

describe("InMemoryMenuRepository", () => {
  it("should save and find a menu item by code", async () => {
    const repository = new InMemoryMenuRepository();
    const dish = createDish("D001", "Pasta", 150);

    await repository.save(dish);

    const result = await repository.findByCode("D001");

    expect(result).toBe(dish);
  });

  it("should return all saved menu items", async () => {
    const repository = new InMemoryMenuRepository();

    const dish1 = createDish("D001", "Pasta", 150);
    const dish2 = createDish("D002", "Pizza", 200);

    await repository.save(dish1);
    await repository.save(dish2);

    const result = await repository.findAll();

    expect(result).toHaveLength(2);
    expect(result).toContain(dish1);
    expect(result).toContain(dish2);
  });

  it("should return null when item does not exist", async () => {
    const repository = new InMemoryMenuRepository();

    const result = await repository.findByCode("UNKNOWN");

    expect(result).toBeNull();
  });

  it("should update an existing item with the same code", async () => {
    const repository = new InMemoryMenuRepository();

    const original = createDish("D001", "Pasta", 150);
    const updated = createDish("D001", "Special Pasta", 180);

    await repository.save(original);
    await repository.save(updated);

    const result = await repository.findAll();

    expect(result).toHaveLength(1);
    expect(result[0]).toBe(updated);
  });
});
