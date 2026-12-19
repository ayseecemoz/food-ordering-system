import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { provideTestApp } from '../testing/provideTestApp';

import { StockPage } from './stock.page';

describe('StockPage', () => {
  it('records a count adjustment and shows it in the history', async () => {
    await TestBed.configureTestingModule({
      imports: [StockPage],
      providers: await provideTestApp(),
    }).compileComponents();

    const fixture = TestBed.createComponent(StockPage);
    const page = fixture.componentInstance;

    await page.ngOnInit();
    page.select(page.stocks().find((s) => s.ingredient.code === 'I003')!);
    page.setAction('count');
    page.amount = 44;
    page.reason = 'Monthly count';
    await page.submit();
    fixture.detectChanges();

    const history = fixture.nativeElement.querySelector('[data-testid="stock-history"]');

    expect(history?.textContent).toContain('CountAdjustment');
    expect(history?.textContent).toContain('-6 pcs');
  });

  it('shows the reason error when the reason is missing', async () => {
    await TestBed.configureTestingModule({
      imports: [StockPage],
      providers: await provideTestApp(),
    }).compileComponents();

    const fixture = TestBed.createComponent(StockPage);
    const page = fixture.componentInstance;

    await page.ngOnInit();
    page.select(page.stocks()[0]!);
    page.setAction('usage');
    page.amount = 10;
    await page.submit();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="stock-error"]')?.textContent).toContain(
      'Usage reason is required',
    );
  });
});
