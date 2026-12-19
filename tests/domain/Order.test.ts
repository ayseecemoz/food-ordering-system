import { describe, it, expect } from 'vitest';
import { Order } from '../../src/domain/order/Order';
import { OrderLine } from '../../src/domain/order/OrderLine';
import { Dish } from '../../src/domain/menu/Dish';
import { Recipe } from '../../src/domain/menu/Recipe';
import { Money } from '../../src/domain/value-objects/Money';
import { Quantity } from '../../src/domain/value-objects/Quantity';
import { FakeClock } from '../support/FakeClock';

describe('Order', () => {
  const createLine = (code = 'D001', price = 200, quantity = 1) => {
    const dish = new Dish(
      code,
      'Pizza',
      'Main Course',
      Money.create(price),
      new Recipe(new Map([['cheese', Quantity.create(50, 'g')]])),
    );

    return new OrderLine(dish, quantity);
  };

  it('should start as Cart', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());
    expect(order.getStatus()).toBe('Cart');
  });

  it('should reject an empty customer ID', () => {
    expect(() => new Order('ORD001', ' ', new FakeClock())).toThrow('Customer ID is required');
  });

  it('should add items and calculate subtotal', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());

    order.addItem(createLine('D001', 200, 2));
    order.addItem(createLine('D002', 100, 1));

    expect(order.getLines()).toHaveLength(2);
    expect(order.getSubtotal().getAmount()).toBe(500);
  });

  it('should combine items with the same code', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());

    order.addItem(createLine('D001', 200, 2));
    order.addItem(createLine('D001', 200, 3));

    expect(order.getLines()).toHaveLength(1);
    expect(order.getLines()[0]?.getQuantity()).toBe(5);
  });

  it('should remove an item', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());

    order.addItem(createLine());
    order.removeItem('D001');

    expect(order.getLines()).toHaveLength(0);
  });

  it('should not place an empty order', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());

    expect(() => order.place()).toThrow('Cannot place an empty order');
  });

  it('should follow the order lifecycle', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());
    order.addItem(createLine());

    order.place();
    expect(order.getStatus()).toBe('Placed');

    order.startPreparing();
    expect(order.getStatus()).toBe('Preparing');

    order.sendOnTheWay();
    expect(order.getStatus()).toBe('OnTheWay');

    order.deliver();
    expect(order.getStatus()).toBe('Delivered');
  });

  it('should record status history', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());
    order.addItem(createLine());

    order.place();
    order.startPreparing();

    expect(order.getStatusHistory().map((entry) => entry.status)).toEqual(['Cart', 'Placed', 'Preparing']);
  });

  it('should not allow adding items after placing an order', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());
    order.addItem(createLine());

    order.place();

    expect(() => order.addItem(createLine('D002'))).toThrow();
  });

  it('should cancel an order', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());

    order.cancel();

    expect(order.getStatus()).toBe('Cancelled');
  });

  it('should reject preparing an order directly from Cart', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());

    expect(() => order.startPreparing()).toThrow('Invalid transition from Cart to Preparing');

    expect(order.getStatus()).toBe('Cart');
  });

  it('should reject sending an order directly from Cart', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());

    expect(() => order.sendOnTheWay()).toThrow('Invalid transition from Cart to OnTheWay');

    expect(order.getStatus()).toBe('Cart');
  });

  it('should reject delivering an order directly from Cart', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());

    expect(() => order.deliver()).toThrow('Invalid transition from Cart to Delivered');

    expect(order.getStatus()).toBe('Cart');
  });

  it('should reject placing an order twice', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());
    order.addItem(createLine());

    order.place();

    expect(() => order.place()).toThrow('Invalid transition from Placed to Placed');

    expect(order.getStatus()).toBe('Placed');
  });

  it('should not change status history after an invalid transition', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());
    order.addItem(createLine());

    order.place();

    const historyBefore = order.getStatusHistory();
    const previousEventTimestamp = historyBefore[historyBefore.length - 1]!.date.getTime();

    expect(() => order.deliver()).toThrow();

    const historyAfter = order.getStatusHistory();

    expect(order.getStatus()).toBe('Placed');
    expect(historyAfter).toHaveLength(historyBefore.length);
    expect(historyAfter).toEqual(historyBefore);
    expect(historyAfter[historyAfter.length - 1]!.date.getTime()).toBe(previousEventTimestamp);
  });

  it('should record only the valid transition after an invalid transition', () => {
    const order = new Order('ORD002', 'C001', new FakeClock());
    order.addItem(createLine());

    order.place();

    const historyBefore = order.getStatusHistory();
    const historyLengthBefore = historyBefore.length;

    // Invalid transition
    expect(() => order.deliver()).toThrow();

    // Valid transition on the same order
    order.startPreparing();

    const historyAfter = order.getStatusHistory();

    expect(order.getStatus()).toBe('Preparing');
    expect(historyAfter).toHaveLength(historyLengthBefore + 1);
    expect(historyAfter[historyAfter.length - 1]!.status).toBe('Preparing');

    expect(historyAfter.filter((event) => event.status === 'Preparing')).toHaveLength(1);
  });

  it('should protect internal status history from external modifications', () => {
    const order = new Order('ORD001', 'C001', new FakeClock());

    const history = order.getStatusHistory();
    const originalTimestamp = history[0]!.date.getTime();

    history[0]!.status = 'Delivered';
    history[0]!.date.setTime(0);

    history.push({
      status: 'Cancelled',
      date: new Date(),
    });

    const actualHistory = order.getStatusHistory();

    expect(actualHistory).toHaveLength(1);
    expect(actualHistory[0]!.status).toBe('Cart');
    expect(actualHistory[0]!.date.getTime()).toBe(originalTimestamp);
  });
});
