import { describe, expect, it } from 'vitest';
import {
  EntityNotFoundError,
  InsufficientStockError,
  InvalidStatusTransitionError,
  ValidationError,
} from '../../src/domain/errors/DomainError';
import { ADDRESS, createTestApp, orderRequest } from '../support/createTestApp';

describe('Delivery orders (F3)', () => {
  it('places an order and reserves every ingredient', async () => {
    const { app } = await createTestApp();

    const order = await app.placeOrder.execute(orderRequest([{ menuItemCode: 'D001', quantity: 2 }]));

    expect(order.getStatus()).toBe('Placed');
    expect(order.getSubtotal().getAmount()).toBe(560);

    const beef = await app.repositories.stock.findById('I001');
    const bread = await app.repositories.stock.findById('I003');

    expect(beef?.getReserved().getAmount()).toBe(300);
    expect(bread?.getReserved().getAmount()).toBe(2);
    // Reserved stock is still on the shelf, but no longer available.
    expect(beef?.getOnHand().getAmount()).toBe(5000);
    expect(beef?.getAvailable().getAmount()).toBe(4700);
  });

  it('combines ingredient needs of different lines before reserving', async () => {
    const { app } = await createTestApp();

    await app.placeOrder.execute(
      orderRequest([
        { menuItemCode: 'D001', quantity: 1 },
        { menuItemCode: 'D003', quantity: 1 },
      ]),
    );

    const beef = await app.repositories.stock.findById('I001');

    expect(beef?.getReserved().getAmount()).toBe(300);
  });

  it('rejects an order when stock is short and reserves nothing', async () => {
    const { app } = await createTestApp();

    // 5000 g beef / 150 g = 33 burgers at most.
    await expect(
      app.placeOrder.execute(
        orderRequest([
          { menuItemCode: 'D002', quantity: 2 },
          { menuItemCode: 'D001', quantity: 40 },
        ]),
      ),
    ).rejects.toBeInstanceOf(InsufficientStockError);

    const stocks = await app.repositories.stock.findAll();

    expect(stocks.every((stock) => stock.getReserved().isZero())).toBe(true);
    expect(await app.repositories.orders.findAll()).toHaveLength(0);
  });

  it('requires a delivery address and at least one line', async () => {
    const { app } = await createTestApp();

    await expect(
      app.placeOrder.execute(
        orderRequest([{ menuItemCode: 'D001', quantity: 1 }], {
          deliveryAddress: '  ',
        }),
      ),
    ).rejects.toThrow('Delivery address is required');

    await expect(app.placeOrder.execute(orderRequest([]))).rejects.toBeInstanceOf(ValidationError);
  });

  it('rejects unknown menu items', async () => {
    const { app } = await createTestApp();

    await expect(app.placeOrder.execute(orderRequest([{ menuItemCode: 'X999', quantity: 1 }]))).rejects.toBeInstanceOf(
      EntityNotFoundError,
    );
  });

  it('applies the chosen campaign when the order is placed', async () => {
    const { app } = await createTestApp();

    const member = await app.placeOrder.execute(
      orderRequest([{ menuItemCode: 'D002', quantity: 1 }], {
        isMember: true,
        campaignId: 'member',
      }),
    );
    const large = await app.placeOrder.execute(
      orderRequest([{ menuItemCode: 'D002', quantity: 2 }], {
        campaignId: 'threshold',
      }),
    );

    expect(member.getDiscount().getAmount()).toBe(16); // 5% of 320
    expect(member.getTotal().getAmount()).toBe(304);
    expect(large.getDiscount().getAmount()).toBe(64); // 10% of 640
    expect(large.getTotal().getAmount()).toBe(576);
    expect(large.getCampaignName()).toContain('10%');
  });

  it('quotes a price and stock check without changing anything', async () => {
    const { app } = await createTestApp();

    const quote = await app.quoteOrder.execute(
      orderRequest([{ menuItemCode: 'D001', quantity: 2 }], {
        deliveryAddress: '',
      }),
    );

    expect(quote.total.getAmount()).toBe(560);
    expect(quote.canPlace).toBe(true);
    expect(await app.repositories.orders.findAll()).toHaveLength(0);
    expect((await app.repositories.stock.findById('I001'))?.getReserved().isZero()).toBe(true);
  });

  it('flags insufficient ingredients in a quote', async () => {
    const { app } = await createTestApp();

    const quote = await app.quoteOrder.execute(orderRequest([{ menuItemCode: 'D001', quantity: 40 }]));

    expect(quote.canPlace).toBe(false);
    expect(quote.ingredientChecks.some((line) => !line.sufficient)).toBe(true);
  });

  it('consumes the reservation when cooking starts and finishes the lifecycle', async () => {
    const { app, clock } = await createTestApp();
    const order = await app.placeOrder.execute(orderRequest([{ menuItemCode: 'D001', quantity: 2 }]));

    clock.advanceMinutes(5);
    await app.advanceOrder.execute(order.number);

    const beef = await app.repositories.stock.findById('I001');

    expect(beef?.getReserved().isZero()).toBe(true);
    expect(beef?.getOnHand().getAmount()).toBe(4700);
    expect(beef?.getHistory().at(-1)?.kind).toBe('Usage');

    await app.advanceOrder.execute(order.number);
    const delivered = await app.advanceOrder.execute(order.number);

    expect(delivered.getStatus()).toBe('Delivered');
    expect(delivered.getStatusHistory().map((entry) => entry.status)).toEqual([
      'Cart',
      'Placed',
      'Preparing',
      'OnTheWay',
      'Delivered',
    ]);
    await expect(app.advanceOrder.execute(order.number)).rejects.toBeInstanceOf(InvalidStatusTransitionError);
  });

  it('releases the reservation when a placed order is cancelled', async () => {
    const { app } = await createTestApp();
    const order = await app.placeOrder.execute(orderRequest([{ menuItemCode: 'D001', quantity: 3 }]));

    const cancelled = await app.cancelOrder.execute(order.number);
    const beef = await app.repositories.stock.findById('I001');

    expect(cancelled.getStatus()).toBe('Cancelled');
    expect(beef?.getReserved().isZero()).toBe(true);
    expect(beef?.getAvailable().getAmount()).toBe(5000);
  });

  it('does not allow cancelling once cooking has started', async () => {
    const { app } = await createTestApp();
    const order = await app.placeOrder.execute(orderRequest([{ menuItemCode: 'D001', quantity: 1 }]));

    await app.advanceOrder.execute(order.number);

    await expect(app.cancelOrder.execute(order.number)).rejects.toBeInstanceOf(InvalidStatusTransitionError);
    // The consumed stock is not given back.
    expect((await app.repositories.stock.findById('I001'))?.getOnHand().getAmount()).toBe(4850);
  });

  it('scales beverage price and ingredients by size', async () => {
    const { app } = await createTestApp();

    const large = await app.placeOrder.execute(orderRequest([{ menuItemCode: 'B002', quantity: 1 }]));

    expect(large.getSubtotal().getAmount()).toBe(150); // 120 * 1.25
    expect((await app.repositories.stock.findById('I004'))?.getReserved().getAmount()).toBe(250); // 200 ml * 1.25
  });

  it('numbers orders in sequence and lists the newest first', async () => {
    const { app } = await createTestApp();
    const first = await app.placeOrder.execute(orderRequest([{ menuItemCode: 'B001', quantity: 1 }]));
    const second = await app.placeOrder.execute(orderRequest([{ menuItemCode: 'B001', quantity: 1 }]));

    expect(first.number).toBe('ORD-0001');
    expect(second.number).toBe('ORD-0002');
    expect((await app.getOrders.execute()).map((order) => order.number)).toEqual(['ORD-0002', 'ORD-0001']);
    expect(await app.getOrders.execute('Cancelled')).toHaveLength(0);
    expect(ADDRESS).toBeTruthy();
  });
});
