import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { provideTestApp } from '../testing/provideTestApp';

import { MenuPage } from './menu.page';

describe('MenuPage', () => {
  it('lists the seeded menu and filters it with the search box', async () => {
    await TestBed.configureTestingModule({
      imports: [MenuPage],
      providers: await provideTestApp(),
    }).compileComponents();

    const fixture = TestBed.createComponent(MenuPage);

    await fixture.componentInstance.ngOnInit();
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelectorAll('[data-testid="menu-card"]').length).toBe(6);

    await fixture.componentInstance.onQueryChange('pizza');
    fixture.detectChanges();

    const cards = element.querySelectorAll('[data-testid="menu-card"]');

    expect(cards.length).toBe(1);
    expect(cards[0]?.textContent).toContain('Margherita Pizza');
    expect(cards[0]?.textContent).toContain('₺320.00');
  });

  it('opens the detail with ingredients', async () => {
    await TestBed.configureTestingModule({
      imports: [MenuPage],
      providers: await provideTestApp(),
    }).compileComponents();

    const fixture = TestBed.createComponent(MenuPage);

    await fixture.componentInstance.ngOnInit();
    await fixture.componentInstance.open('D001');
    fixture.detectChanges();

    const detail = fixture.nativeElement.querySelector('[data-testid="menu-detail"]');

    expect(detail?.textContent).toContain('Classic Burger');
    expect(detail?.textContent).toContain('Beef');
    expect(detail?.textContent).toContain('150 g');
  });
});
