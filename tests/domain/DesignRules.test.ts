import { describe, expect, it } from 'vitest';
import { Clock, SystemClock } from '../../src/domain/Clock';
import {
  DomainError,
  EntityNotFoundError,
  InsufficientStockError,
  InvalidStatusTransitionError,
  UnitMismatchError,
  ValidationError,
} from '../../src/domain/errors/DomainError';
import { Beverage } from '../../src/domain/menu/Beverage';
import { ComboMenu } from '../../src/domain/menu/ComboMenu';
import { Dish } from '../../src/domain/menu/Dish';
import { MenuItem } from '../../src/domain/menu/MenuItem';
import { Order } from '../../src/domain/order/Order';
import { OrderLine } from '../../src/domain/order/OrderLine';
import { CampaignPolicy } from '../../src/domain/policies/CampaignPolicy';
import { MemberCampaign } from '../../src/domain/policies/MemberCampaign';
import { NoCampaign } from '../../src/domain/policies/NoCampaign';
import { PercentOffAboveThreshold } from '../../src/domain/policies/PercentOffAboveThreshold';
import { PrepBatch } from '../../src/domain/prep/PrepBatch';
import { PrepRecipe } from '../../src/domain/prep/PrepRecipe';
import { Recipe } from '../../src/domain/menu/Recipe';
import { Ingredient } from '../../src/domain/stock/Ingredients';
import { KitchenStock } from '../../src/domain/stock/KitchenStock';
import { Money } from '../../src/domain/value-objects/Money';
import { Quantity } from '../../src/domain/value-objects/Quantity';
import { MenuSeed } from '../../src/infrastructure/seed/MenuSeed';
import { FakeClock } from '../support/FakeClock';

describe('Domain errors', () => {
  it('derive from DomainError and keep their own class name', () => {
    const errors = [
      new ValidationError('a'),
      new UnitMismatchError(),
      new InsufficientStockError('b'),
      new InvalidStatusTransitionError('c'),
      new EntityNotFoundError('d'),
    ];

    for (const error of errors) {
      expect(error).toBeInstanceOf(DomainError);
      expect(error).toBeInstanceOf(Error);
    }

    expect(errors.map((error) => error.name)).toEqual([
      'ValidationError',
      'UnitMismatchError',
      'InsufficientStockError',
      'InvalidStatusTransitionError',
      'EntityNotFoundError',
    ]);
  });

  it('are what the domain objects actually throw', () => {
    const clock = new FakeClock();
    const order = new Order('ORD-1', 'C1', clock);

    expect(() => Money.create(-1)).toThrow(ValidationError);
    expect(() => Quantity.create(1, 'g').add(Quantity.create(1, 'ml'))).toThrow(UnitMismatchError);
    expect(() => Quantity.create(1, 'g').subtract(Quantity.create(2, 'g'))).toThrow(InsufficientStockError);
    expect(() => order.place()).toThrow(ValidationError);
    expect(() => order.deliver()).toThrow(InvalidStatusTransitionError);
    expect(() => new Recipe(new Map())).toThrow(DomainError);
  });
});

describe('Clock', () => {
  it('stamps status history and stock records with the injected time', () => {
    const clock = new FakeClock('2026-01-01T08:00:00.000Z');
    const order = new Order('ORD-1', 'C1', clock);

    order.addItem(new OrderLine(MenuSeed.create()[0]!, 1));
    clock.advanceMinutes(90);
    order.place();

    expect(order.date.toISOString()).toBe('2026-01-01T08:00:00.000Z');
    expect(order.getStatusHistory().map((entry) => entry.date.toISOString())).toEqual([
      '2026-01-01T08:00:00.000Z',
      '2026-01-01T09:30:00.000Z',
    ]);

    const stock = new KitchenStock(
      new Ingredient('I1', 'Flour', 'g', Quantity.create(10, 'g')),
      Quantity.create(100, 'g'),
      clock,
    );

    stock.receipt(Quantity.create(5, 'g'));

    expect(stock.getHistory()[0]?.date.toISOString()).toBe('2026-01-01T09:30:00.000Z');
  });

  it('has a real implementation behind the same interface', () => {
    const clock: Clock = new SystemClock();
    const before = Date.now();

    expect(clock.now().getTime()).toBeGreaterThanOrEqual(before);
  });
});

describe('Polymorphism', () => {
  it('treats every MenuItem subclass through the same abstract type', () => {
    const items: MenuItem[] = MenuSeed.create();
    const kinds = new Set(items.map((item) => item.kind));

    expect(kinds).toEqual(new Set(['Dish', 'Beverage', 'Combo']));
    expect(items.find((i) => i instanceof Dish)).toBeDefined();
    expect(items.find((i) => i instanceof Beverage)).toBeDefined();
    expect(items.find((i) => i instanceof ComboMenu)).toBeDefined();

    for (const item of items) {
      expect(item.price().getAmount()).toBeGreaterThan(0);
      expect(item.ingredientsNeeded().size).toBeGreaterThan(0);
    }
  });

  it('lets an order use any CampaignPolicy implementation', () => {
    const policies: CampaignPolicy[] = [new NoCampaign(), new MemberCampaign(), new PercentOffAboveThreshold()];
    const subtotals = [Money.create(300), Money.create(300)];
    const discounts = policies.map((policy) => policy.calculateDiscount(subtotals, true).getAmount());

    expect(discounts).toEqual([0, 30, 60]);
    expect(new Set(policies.map((policy) => policy.name)).size).toBe(3);
  });

  it('does not give a threshold discount below the threshold', () => {
    const policy = new PercentOffAboveThreshold();

    expect(policy.calculateDiscount([Money.create(399.99)], false).getAmount()).toBe(0);
    expect(policy.calculateDiscount([Money.create(400)], false).getAmount()).toBe(40);
  });
});

describe('Composition and encapsulation', () => {
  it("returns copies so callers cannot change an order's lines from outside", () => {
    const order = new Order('ORD-1', 'C1', new FakeClock());

    order.addItem(new OrderLine(MenuSeed.create()[0]!, 1));
    order.getLines().pop();

    expect(order.getLines()).toHaveLength(1);
  });

  it('keeps stock history inside the stock', () => {
    const stock = new KitchenStock(
      new Ingredient('I1', 'Flour', 'g', Quantity.create(10, 'g')),
      Quantity.create(100, 'g'),
      new FakeClock(),
    );

    stock.receipt(Quantity.create(5, 'g'));
    stock.getHistory().length = 0;

    expect(stock.getHistory()).toHaveLength(1);
  });

  it('cancels only planned prep batches and scales requirements by batch count', () => {
    const recipe = new PrepRecipe(
      'I006',
      Quantity.create(1000, 'g'),
      new Recipe(new Map([['I007', Quantity.create(600, 'g')]])),
    );
    const batch = new PrepBatch('PB-1', recipe, 3, new FakeClock());

    expect(batch.getRequirements().get('I007')?.getAmount()).toBe(1800);
    expect(batch.getOutput().getAmount()).toBe(3000);

    batch.complete();

    expect(() => batch.cancel()).toThrow(InvalidStatusTransitionError);
    expect(() => new PrepBatch('PB-2', recipe, 0, new FakeClock())).toThrow(ValidationError);
  });
});
