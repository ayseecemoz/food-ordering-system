import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { provideTestApp } from '../testing/provideTestApp';

import { OrdersPage } from './orders.page';

describe('OrdersPage', () => {
  it('quotes a cart, places the order and shows it in the list', async () => {
    await TestBed.configureTestingModule({
      imports: [OrdersPage],
      providers: await provideTestApp(),
    }).compileComponents();

    const fixture = TestBed.createComponent(OrdersPage);
    const page = fixture.componentInstance;

    await page.ngOnInit();
    page.customerId = 'C001';
    page.deliveryAddress = 'Atatürk Cd. 12';
    await page.change('D002', 2);
    page.campaignId = 'threshold';
    await page.updateQuote();
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('[data-testid="order-total"]')?.textContent).toContain('₺576.00');

    await page.place();
    fixture.detectChanges();

    expect(element.querySelector('[data-testid="order-success"]')?.textContent).toContain('ORD-0001');
    expect(element.querySelectorAll('[data-testid="order-card"]').length).toBe(1);
  });

  it('shows the domain error instead of crashing when the address is missing', async () => {
    await TestBed.configureTestingModule({
      imports: [OrdersPage],
      providers: await provideTestApp(),
    }).compileComponents();

    const fixture = TestBed.createComponent(OrdersPage);
    const page = fixture.componentInstance;

    await page.ngOnInit();
    page.customerId = 'C001';
    await page.change('D001', 1);
    await page.place();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="order-error"]')?.textContent).toContain(
      'Delivery address is required',
    );
  });
});
